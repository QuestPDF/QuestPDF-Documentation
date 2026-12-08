import { indentOf, isBlank, type Row } from "./codeChanges";

/* Which lines of a step's code fold away, by the code's structure, not by line counts. The program is read as a tree
   of statements: a statement is its first line, the more indented lines below it, and same-indent lines that begin
   with a bracket (Allman braces, closing parens). A statement with a change opens and its parts are walked the same
   way; an untouched one folds to its first line, so every method, record and slot stays in view at its place. */

/* lines `from`..`to` hide behind `pill` at the end of line `head`; `tail` is what follows the pill, as `}));` */
export type Fold = { head: number; from: number; to: number; pill: string; tail: string };

type Part = { start: number; end: number; children: Part[]; changed: boolean };

/* an untouched block with this many lines or fewer stays open inside a changed one: folded, it hides less than it costs */
const smallBlock = 3;

function parts(rows: Row[], from: number, to: number, top: boolean): Part[] {
  const result: Part[] = [];
  const belongs = (text: string, base: number) => indentOf(text) > base || indentOf(text) === base && /^\s*[{})\]]/.test(text);

  for (let i = from; i < to;) {
    if (isBlank(rows[i].text)) {
      i++;
      continue;
    }

    const start = i;
    const base = indentOf(rows[i].text);

    for (i++; i < to; i++) {
      if (!isBlank(rows[i].text) && !belongs(rows[i].text, base))
        break;

      /* blank lines belong to the statement only when it goes on after them */
      if (isBlank(rows[i].text)) {
        let next = i;
        while (next < to && isBlank(rows[next].text))
          next++;
        if (next === to || !belongs(rows[next].text, base))
          break;
      }
    }

    /* the using lines are one part */
    if (top && rows[start].text.startsWith("using "))
      while (i < to && rows[i].text.startsWith("using "))
        i++;

    result.push({
      start,
      end: i,
      children: parts(rows, start + 1, i, false),
      changed: rows.slice(start, i).some(row => row.kind !== "same" && !isBlank(row.text))
    });
  }

  return result;
}

/* how a part folds: its first brace block behind the line above it ("{ … }"); a statement opening a parenthesis on
   its first line (a record, `var invoice = …(`) behind "…" and what follows the matching ")"; with `force`, the using
   lines and plain chains behind "…" after their first line */
function foldOf(rows: Row[], part: Part, force: boolean): Fold | null {
  const last = part.end - 1;

  for (let open = part.start + 1; open <= last; open++) {
    if (rows[open].text.trim() !== "{")
      continue;

    const close = rows.findIndex((row, i) => i > open && i <= last && indentOf(row.text) === indentOf(rows[open].text) && row.text.trim().startsWith("}"));

    if (close < 0 || !force && close - open - 1 <= smallBlock)
      return null;

    return { head: open - 1, from: open, to: close, pill: "{ … }", tail: rows[close].text.trim().slice(1) };
  }

  if (last === part.start)
    return null;

  if (rows[part.start].text.trimEnd().endsWith("(")) {
    let depth = 0;

    for (let i = part.start; i <= last; i++)
      for (const [at, char] of [...rows[i].text].entries()) {
        depth += char === "(" ? 1 : char === ")" ? -1 : 0;

        if (depth === 0 && char === ")")
          return { head: part.start, from: part.start + 1, to: last, pill: "…", tail: rows[i].text.slice(at) };
      }
  }

  return force ? { head: part.start, from: part.start + 1, to: last, pill: "…", tail: "" } : null;
}

export function outlineFolds(rows: Row[]): Fold[] {
  const folds: Fold[] = [];

  const walk = (part: Part, force: boolean) => {
    if (part.changed) {
      part.children.forEach(child => walk(child, false));
      return;
    }

    const fold = foldOf(rows, part, force);

    if (fold)
      folds.push(fold);
  };

  /* at the top every untouched part folds, however short: the file's outline, one line per method or record */
  parts(rows, 0, rows.length, true).forEach(part => walk(part, true));
  return folds;
}
