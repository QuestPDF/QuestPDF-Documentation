import { codeToHtml } from "shiki";
import { indentOf, isBlank, type LineKind, type Row } from "./codeChanges";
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

const themes = { light: "light-plus", dark: "dark-plus" };
const emptyLine = '<span class="line"></span>';

/* a line of a listing: a line of code (`row`), a comment (`note`) or an empty line added around one; `folded` holds
   the hidden lines of the fold a line opens */
type Line = { html: string; row?: Row; note?: boolean; folded?: string };

/* Shiki's lines; `kinds` gives the red and green lines their class */
async function highlight(code: string, lang: string, kinds: LineKind[] = []) {
  const html = await codeToHtml(code, {
    lang,
    themes,
    defaultColor: false,
    transformers: [{
      line(node, line) {
        const kind = kinds[line - 1];

        if (kind === "added" || kind === "removed")
          this.addClassToHast(node, kind);
      }
    }]
  });

  return html.match(/<code>([\s\S]*)<\/code>/)![1].split("\n");
}

/* removed lines are coloured within the old program and the others within the new one: old and new lines in one text
   are not valid C#, and the grammar would lose its place for the rest of the file */
async function highlightRows(rows: Row[]) {
  const older = rows.filter(row => row.kind !== "added");
  const newer = rows.filter(row => row.kind !== "removed");
  const paint = (side: Row[]) => highlight(side.map(row => row.text).join("\n"), "csharp", side.map(row => row.kind));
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

  return (await highlight(lines.join("\n"), "csharp")).map(html => html.replace('<span class="line">', '<span class="line note">'));
}

/* the pill goes at the end of the fold's first line; the folded lines follow, hidden, each with the line break before
   it, so a closed fold leaves no empty row */
function foldedLine(row: Row, html: string[], fold: Fold, index: number): Line {
  const hidden = html.slice(fold.from, fold.to + 1);
  const pill = `<button type="button" class="fold-toggle" data-fold="${index}" aria-expanded="false" aria-label="Show ${hidden.length} folded lines">${fold.pill}</button>`;
  const tail = fold.tail ? `<span class="fold-tail">${fold.tail.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>` : "";

  return {
    html: html[fold.head].replace(/<\/span>$/, `${pill}${tail}</span>`),
    row,
    folded: `<span class="fold-lines" data-fold="${index}" hidden>${hidden.map(line => "\n" + line).join("")}</span>`
  };
}

/* The class each line gets on top of its own: "changed" draws the grey block of new code, from a changed line on to
   the next one over blank lines, comments and at most one untouched line, never over a fold or a red or green line.
   A comment right above new code belongs to it and takes its colour, also over the red lines that code replaces. */
function blockClasses(lines: Line[]) {
  const isChanged = (line: Line) => line.row?.kind === "changed" && !isBlank(line.row.text);
  const classes = lines.map(line => isChanged(line) ? "changed" : "");
  let previous = -1;

  lines.forEach((line, i) => {
    if (!isChanged(line))
      return;

    const between = lines.slice(previous + 1, i);
    const code = between.flatMap(each => each.row && !isBlank(each.row.text) ? [each.row] : []);

    if (previous >= 0 && code.length <= 1 && code.every(row => row.kind === "same") && !between.some(each => each.folded))
      classes.fill("changed", previous + 1, i);

    previous = i;
  });

  lines.forEach((line, i) => {
    const below = line.note ? lines.findIndex((each, j) => j > i && each.row && each.row.kind !== "removed") : -1;
    const code = lines[below]?.row;

    if (!code)
      return;

    if (classes[below])
      classes[i] = "changed";
    else if (code.kind === "added" && !isBlank(code.text))
      classes[i] = "added";
  });

  return classes;
}

function toHtml(lines: Line[], focus: Set<Row>) {
  const blocks = blockClasses(lines);

  return lines.map((line, i) => {
    const classes = [blocks[i], line.row && focus.has(line.row) && "focus"].filter(Boolean).join(" ");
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

    const index = folds.findIndex(fold => fold.head === i);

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
  const pill = `<span class="fold-only">\n<span class="line"><span>${indent}</span><button type="button" class="fold-toggle" data-fold="0" aria-expanded="false" aria-label="Show ${hidden.length} more products">… ${hidden.length} more products</button></span></span>`;
  const folded = `<span class="fold-lines" data-fold="0" hidden>${hidden.map(line => "\n" + line).join("")}</span>`;

  return [...html.slice(0, lastShown), html[lastShown] + pill + folded, ...html.slice(last + 1)].join("\n");
}
