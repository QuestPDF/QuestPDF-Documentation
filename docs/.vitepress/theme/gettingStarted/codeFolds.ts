import { indentOf, isBlank, type Row } from "./codeChanges";

/* Which lines of a step's code fold away, by the code's structure, not by line counts. The program is read as
   statements: a statement is its first line, the more indented lines below it, and same-indent lines that begin with
   a bracket (Allman braces, closing parens). A statement with a change stays open and the statements inside it are
   read the same way; an untouched one folds to its first line, so every method, record and slot stays in view at its
   place. */

/* lines `from`..`to` hide behind `pill` at the end of the line before them; `tail` is what follows the pill, as `}));` */
export type Fold = { from: number; to: number; pill: string; tail: string };

/* an untouched block with this many lines or fewer stays open inside a changed one: folded, it hides less than it costs */
const smallBlock = 3;

/* how the untouched statement in lines `start`..`last` folds: its first brace block behind the line above it
   ("{ … }"); a statement opening a parenthesis on its first line (a record, `var invoice = …(`) behind "…" and what
   follows the matching ")"; with `force`, the using lines and plain chains behind "…" after their first line */
function foldOf(rows: Row[], start: number, last: number, force: boolean): Fold | null {
  const open = rows.findIndex((row, i) => i > start && i <= last && row.text.trim() === "{");

  if (open >= 0) {
    const close = rows.findIndex((row, i) => i > open && i <= last && indentOf(row.text) === indentOf(rows[open].text) && row.text.trim().startsWith("}"));

    if (close < 0 || !force && close - open - 1 <= smallBlock)
      return null;

    return { from: open, to: close, pill: "{ … }", tail: rows[close].text.trim().slice(1) };
  }

  if (last === start)
    return null;

  if (rows[start].text.trimEnd().endsWith("(")) {
    let depth = 0;

    for (let i = start; i <= last; i++)
      for (const [at, char] of [...rows[i].text].entries()) {
        depth += char === "(" ? 1 : char === ")" ? -1 : 0;

        if (depth === 0 && char === ")")
          return { from: start + 1, to: last, pill: "…", tail: rows[i].text.slice(at) };
      }
  }

  return force ? { from: start + 1, to: last, pill: "…", tail: "" } : null;
}

/* the folds among the statements in lines `from`..`to - 1`; `top` is the file's own level */
function statementFolds(rows: Row[], from: number, to: number, top: boolean): Fold[] {
  const belongs = (text: string, base: number) => indentOf(text) > base || indentOf(text) === base && /^\s*[{})\]]/.test(text);
  const folds: Fold[] = [];

  for (let start = from; start < to;) {
    if (isBlank(rows[start].text)) {
      start++;
      continue;
    }

    const base = indentOf(rows[start].text);
    let end = start + 1;

    /* blank lines belong to the statement only when it goes on after them */
    for (let i = end; i < to && (isBlank(rows[i].text) || belongs(rows[i].text, base)); i++)
      if (!isBlank(rows[i].text))
        end = i + 1;

    /* the using lines are one statement */
    if (top && rows[start].text.startsWith("using "))
      while (end < to && rows[end].text.startsWith("using "))
        end++;

    /* at the top every untouched statement folds, however short: the file's outline, one line per method or record */
    if (rows.slice(start, end).some(row => row.kind !== "same" && !isBlank(row.text))) {
      folds.push(...statementFolds(rows, start + 1, end, false));
    } else {
      const fold = foldOf(rows, start, end - 1, top);

      if (fold)
        folds.push(fold);
    }

    start = end;
  }

  return folds;
}

export const outlineFolds = (rows: Row[]) => statementFolds(rows, 0, rows.length, true);
