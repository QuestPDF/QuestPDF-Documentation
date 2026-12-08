import { codeToHtml } from "shiki";
import { indentOf, isBlank, type Row } from "./codeChanges";
import { outlineFolds, type Fold } from "./codeFolds";

/* The tutorial's code as HTML for CodePane.vue: Shiki's lines, with a step's comments, folds and change marks. */

/* a comment over the first shown line that contains `at`; with `at` alone, only the empty line a comment brings.
   An empty string in `above` is an empty line between two comments; `wide` lets a comment run past `commentWidth` */
export type Comment = { at: string; above?: string[]; wide?: boolean };

/* what a step adds to its code: its comments, and `focus`, snippets of the few lines that need the reader's eye */
export interface Annotations {
  title: string;
  comments?: Comment[];
  focus?: string[];
}

/* the characters the code pane shows without scrolling at 1280 wide, indentation included */
const commentWidth = 67;

const emptyLine = '<span class="line"></span>';

/* a line of a listing: a line of code (`row`), a comment (`note`) or an empty line added around one; `folded` holds
   the hidden lines of the fold a line opens */
type Line = { html: string; row?: Row; note?: boolean; folded?: string };

/* Shiki's lines */
async function highlight(code: string, lang: string) {
  const html = await codeToHtml(code, { lang, themes: { light: "light-plus", dark: "dark-plus" }, defaultColor: false });
  return html.match(/<code>([\s\S]*)<\/code>/)![1].split("\n");
}

/* removed lines are coloured within the old program and the others within the new one: old and new lines in one text
   are not valid C#, and the grammar would lose its place for the rest of the file */
async function highlightRows(rows: Row[]) {
  const older = rows.filter(row => row.kind !== "added");
  const newer = rows.filter(row => row.kind !== "removed");
  const paint = (side: Row[]) => highlight(side.map(row => row.text).join("\n"), "csharp");
  const [oldHtml, newHtml] = [await paint(older), await paint(newer)];

  return rows.map(row => row.kind === "removed" ? oldHtml[older.indexOf(row)] : newHtml[newer.indexOf(row)]);
}

function fail(step: Annotations, problem: string): never {
  throw new Error(`Getting started, "${step.title}": ${problem}`);
}

/* the lines `focus` names, each looked up after the one before it */
function focusRows(step: Annotations, rows: Row[]) {
  const focus = new Set<Row>();
  let after = 0;

  for (const snippet of step.focus ?? []) {
    const line = rows.findIndex((row, i) => i >= after && row.kind !== "removed" && row.text.includes(snippet));

    if (line < 0)
      fail(step, `no line with ${JSON.stringify(snippet)} to focus`);

    focus.add(rows[line]);
    after = line + 1;
  }

  return focus;
}

/* each comment's line: among the shown lines after the previous comment's, a new one first, else an untouched one */
function placeComments(step: Annotations, rows: Row[], isHidden: (line: number) => boolean) {
  let after = 0;

  return (step.comments ?? []).map(comment => {
    const fits = (row: Row, i: number) => i >= after && !isHidden(i) && row.kind !== "removed" && row.text.includes(comment.at);
    const line = [rows.findIndex((row, i) => fits(row, i) && row.kind !== "same"), rows.findIndex(fits)].find(index => index >= 0);

    if (line === undefined)
      fail(step, `no shown line with ${JSON.stringify(comment.at)} for its comment`);

    after = line + 1;
    return { comment, line };
  });
}

async function commentLines(step: Annotations, comment: Comment, indent: number) {
  if (!comment.above)
    return [];

  const lines = comment.above.map(text => text && `${" ".repeat(indent)}// ${text}`);
  const long = !comment.wide && lines.find(line => line.length > commentWidth);

  if (long)
    fail(step, `a comment line over ${commentWidth} characters: ${long.trim()}`);

  return highlight(lines.join("\n"), "csharp");
}

/* A fold's two halves, linked by its number (CodePane.vue opens it): the pill, and the hidden lines, each with the
   line break before it, so a closed fold leaves no empty row. */
const pillHtml = (fold: number, text: string, label: string) =>
  `<button type="button" class="fold-toggle" data-fold="${fold}" aria-expanded="false" aria-label="${label}">${text}</button>`;

const hiddenHtml = (fold: number, lines: string[]) =>
  `<span class="fold-lines" data-fold="${fold}" hidden>${lines.map(line => "\n" + line).join("")}</span>`;

/* the pill goes at the end of the line before the fold, with what follows the fold (`}));`) after it */
function foldedLine(row: Row, html: string[], fold: Fold, index: number): Line {
  const hidden = html.slice(fold.from, fold.to + 1);
  const pill = pillHtml(index, fold.pill, `Show ${hidden.length} folded lines`);
  const tail = fold.tail ? `<span class="fold-tail">${fold.tail.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>` : "";

  return { html: html[fold.from - 1].replace(/<\/span>$/, `${pill}${tail}</span>`), row, folded: hiddenHtml(index, hidden) };
}

/* The class that marks each line's change: "removed" and "added" on the red and green lines, "changed" on new code
   shown alone. "changed" draws a grey block: it runs from a changed line on to the next one over blank lines,
   comments and at most one untouched line, never over a fold. A comment takes the colour of the line it describes. */
function changeClasses(lines: Line[]) {
  const classes = lines.map(({ row }) => !row || row.kind === "same" || row.kind === "changed" && isBlank(row.text) ? "" : row.kind);
  let previous = -1;

  lines.forEach((line, i) => {
    if (classes[i] !== "changed")
      return;

    const between = lines.slice(previous + 1, i);
    const untouched = between.filter(each => each.row && !isBlank(each.row.text));

    if (previous >= 0 && untouched.length <= 1 && !between.some(each => each.folded))
      classes.fill("changed", previous + 1, i);

    previous = i;
  });

  lines.forEach((line, i) => {
    if (line.note)
      classes[i] = classes[lines.findIndex((each, j) => j > i && each.row)];
  });

  return classes;
}

function toHtml(lines: Line[], focus: Set<Row>) {
  const changes = changeClasses(lines);

  return lines.map((line, i) => {
    const classes = [changes[i], line.row && focus.has(line.row) && "focus"].filter(Boolean).join(" ");
    const html = classes ? line.html.replace('<span class="line', `<span class="line ${classes}`) : line.html;
    return (i ? "\n" : "") + html + (line.folded ?? "");
  }).join("");
}

/* The step as the page opens it: its changes in view with their comments, the rest folded behind pills when `fold`.
   The listing gets empty lines the program does not have, so that it reads as blocks: over a comment, unless the line
   before is empty already or opens the block (it is indented less); and between a red block and its green block when
   either has more than one line (a single line swapped for another stays a pair). */
export async function outlineHtml(step: Annotations, rows: Row[], fold: boolean) {
  const html = await highlightRows(rows);
  const folds = fold ? outlineFolds(rows) : [];
  const notes = new Map<number, string[]>();
  const gaps = new Set<number>();

  for (const { comment, line } of placeComments(step, rows, line => folds.some(fold => fold.from <= line && line <= fold.to))) {
    notes.set(line, await commentLines(step, comment, indentOf(rows[line].text)));

    /* the comment opens the green block, right above its line; the empty line goes above the red block it replaces */
    let top = line;
    while (top > 0 && rows[top - 1].kind === "removed")
      top--;

    const before = rows[top - 1]?.text ?? "";

    if (!isBlank(before) && indentOf(before) >= indentOf(rows[line].text))
      gaps.add(top);
  }

  rows.forEach((row, i) => {
    if (row.kind === "added" && rows[i - 1]?.kind === "removed" && (rows[i - 2]?.kind === "removed" || rows[i + 1]?.kind === "added"))
      gaps.add(i);
  });

  const lines: Line[] = [];

  for (let i = 0; i < rows.length; i++) {
    if (gaps.has(i))
      lines.push({ html: emptyLine });

    for (const note of notes.get(i) ?? [])
      lines.push({ html: note, note: true });

    const index = folds.findIndex(fold => fold.from === i + 1);

    if (index < 0) {
      lines.push({ html: html[i], row: rows[i] });
      continue;
    }

    lines.push(foldedLine(rows[i], html, folds[index], index));
    i = folds[index].to;
  }

  return toHtml(lines, focusRows(step, rows));
}

/* The whole program after the step, with the same marks: no comments, no folds, no old code. */
export async function wholeHtml(step: Annotations, rows: Row[]) {
  const kept = rows.filter(row => row.kind !== "removed");
  const html = await highlightRows(kept);

  return toHtml(kept.map((row, i) => ({ html: html[i], row })), focusRows(step, kept));
}

export const shellHtml = async (script: string) => (await highlight(script, "shellscript")).join("\n");

/* invoice.json with its products folded after the first three */
export async function invoiceJsonHtml(json: string) {
  const html = await highlight(json, "json");
  const rows = json.split("\n");
  const isProduct = (row: string) => row.trim().startsWith('{ "name"');
  const lastShown = rows.findIndex(isProduct) + 2;
  const last = rows.findLastIndex(isProduct);
  const hidden = html.slice(lastShown + 1, last + 1);

  /* the pill on a line of its own under the last shown product (the product lines run past a narrow pane's edge); the
     line goes, line break included, when the products open */
  const indent = " ".repeat(indentOf(rows[lastShown]));
  const pill = pillHtml(0, `… ${hidden.length} more products`, `Show ${hidden.length} more products`);
  const pillLine = `<span class="fold-only">\n<span class="line"><span>${indent}</span>${pill}</span></span>`;

  return [...html.slice(0, lastShown), html[lastShown] + pillLine + hiddenHtml(0, hidden), ...html.slice(last + 1)].join("\n");
}
