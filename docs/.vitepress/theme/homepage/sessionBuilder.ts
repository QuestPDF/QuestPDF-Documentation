import { codeToTokens, stringifyTokenStyle } from "shiki";

/* Turns the quick start's requests (quickStartRounds.ts) into the lines the window shows, folded and highlighted at build
   time, so neither the edits nor a highlighter ship to the browser. */

export interface Edit {
  /* the line the edit starts at, matched by text; where that line is not the only one like it, the lines above it come
     first */
  after: string;
  /* how many lines from that one on are replaced (marked red, kept above the new lines); 0 inserts below it */
  remove?: number;
  add: string[];
}

export interface Round {
  prompt: string;
  /* the method the request works on: the window shows it and folds every other one */
  unfold: string;
  /* from the top of the file down */
  edits: Edit[];
}

interface DiffLine {
  text: string;
  kind: "normal" | "removed" | "added";
  /* which of the request's edits removes or adds the line */
  edit?: number;
}

export interface Token {
  content: string;
  /* both themes' colours, as --shiki-light and --shiki-dark (VitePress's code styles pick one) */
  style: string;
}

export interface SessionLine extends Omit<DiffLine, "text"> {
  tokens: Token[];
  /* how many characters it has */
  length: number;
  /* how many lines are folded under it; 0 when it is not a folded method */
  folded: number;
}

export interface SessionRound {
  prompt: string;
  /* the unfolded method and the other methods' first lines, with the lines the request replaces above the new ones */
  lines: SessionLine[];
  /* the row of the unfolded method's first line, and of the last line of each edit */
  methodRow: number;
  editRows: number[];
  /* where the window is narrower than the first edit's new lines, the code moves sideways: how many characters those
     lines need, and the most it may move, so that the start of the change stays in view */
  width: number;
  maxShift: number;
}

export interface QuickStartSession {
  rounds: SessionRound[];
  /* the code after the last request, for the window while the session does not play */
  finished: Pick<SessionRound, "lines">;
  /* the most lines there are to show at once: the window needs no room for more */
  lines: number;
  /* how many digits the longest file's line numbers take */
  digits: number;
}

function fail(problem: string): never {
  throw new Error(`[session] ${problem}`);
}

/* the code with a request's edits marked in it */
export function diffOf(code: string[], edits: Edit[]) {
  const diff: DiffLine[] = code.map(text => ({ text, kind: "normal" }));
  let done = 0;

  for (const [edit, { after, remove = 0, add }] of edits.entries()) {
    const wanted = after.split("\n");
    const matches = [...diff.keys()].filter(row => wanted.every((text, i) => diff[row + i]?.kind === "normal" && diff[row + i].text === text));
    const at = matches[0] + wanted.length - 1;

    if (matches.length !== 1)
      fail(`${matches.length} places with "${after.trim()}" in the code for a request to edit, not one`);

    if (at < done)
      fail(`the edit at "${after.trim()}" is above the one before it`);

    for (const line of diff.slice(at, at + remove))
      Object.assign(line, { kind: "removed", edit });

    const under = at + Math.max(remove, 1);
    diff.splice(under, 0, ...add.map(text => ({ text, kind: "added" as const, edit })));
    done = under + add.length;
  }

  return diff;
}

/* the code once the edits are taken in */
export const accept = (diff: DiffLine[]) => diff.filter(line => line.kind !== "removed").map(line => line.text);

/* folds every method but one, as an IDE does: a folded method is its first line alone */
function fold(diff: DiffLine[], unfold: string) {
  const shown: { line: DiffLine; folded: number }[] = [];
  let folding = false;

  for (const line of diff) {
    if (!folding) {
      shown.push({ line, folded: 0 });
      folding = line.text.startsWith("void ") && line.text !== unfold;
      continue;
    }

    if (line.kind !== "normal")
      fail(`a request edits "${line.text.trim()}", outside "${unfold}"`);

    shown.at(-1)!.folded++;
    folding = line.text !== "}";
  }

  return shown;
}

/* how far sideways the code may move for an edit: up to its new lines' indent, or to the first character that one line
   replacing another changes */
function maxShiftOf({ after, remove, add }: Edit) {
  const replaced = after.split("\n").at(-1)!;
  const written = add.filter(text => text.trim());
  let start = Math.min(...written.map(text => text.length - text.trimStart().length));

  if (remove === 1 && written.length === 1)
    while (start < replaced.length && replaced[start] === written[0][start])
      start++;

  return start;
}

async function highlight(code: string[]) {
  const { tokens } = await codeToTokens(code.join("\n"), {
    lang: "csharp",
    themes: { light: "light-plus", dark: "dark-plus" },
    defaultColor: false
  });

  return tokens.map(line => line.map(({ content, htmlStyle }) => ({ content, style: stringifyTokenStyle(htmlStyle ?? {}) })));
}

async function buildLines(diff: DiffLine[], shown: ReturnType<typeof fold>): Promise<SessionLine[]> {
  /* a diff is not valid code (two lambdas opened where one closes), so the replaced lines are highlighted in the code
     before the request and all others in the code after it */
  const [before, after] = [diff.filter(line => line.kind !== "added"), diff.filter(line => line.kind !== "removed")];
  const [old, current] = await Promise.all([before, after].map(lines => highlight(lines.map(line => line.text))));

  return shown.map(({ line, folded }) => ({
    kind: line.kind,
    edit: line.edit,
    tokens: line.kind === "removed" ? old[before.indexOf(line)] : current[after.indexOf(line)],
    length: line.text.length,
    folded
  }));
}

async function buildRound({ prompt, unfold, edits }: Round, diff: DiffLine[]): Promise<SessionRound> {
  const shown = fold(diff, unfold);
  const lines = await buildLines(diff, shown);

  return {
    prompt,
    lines,
    methodRow: shown.findIndex(({ line }) => line.text === unfold),
    editRows: edits.map((_, edit) => lines.findLastIndex(line => line.edit === edit)),
    width: Math.max(...edits[0].add.map(text => text.length)) + 1,
    maxShift: maxShiftOf(edits[0])
  };
}

export async function buildSession(code: string[], requests: Round[], opening: string): Promise<QuickStartSession> {
  const rounds: SessionRound[] = [];
  let longest = code.length;

  for (const request of requests) {
    const diff = diffOf(code, request.edits);
    rounds.push(await buildRound(request, diff));
    code = accept(diff);
    longest = Math.max(longest, code.length);
  }

  if (!code.includes(opening))
    fail(`no "${opening}" in the code to open the finished document at`);

  const diff = diffOf(code, []);
  const finished = { lines: await buildLines(diff, fold(diff, opening)) };

  return {
    rounds,
    finished,
    lines: Math.max(...[...rounds, finished].map(({ lines }) => lines.length)),
    digits: String(longest).length
  };
}
