import { defineLoader } from "vitepress";
import { readFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { createHash } from "node:crypto";
import { codeToHtml } from "shiki";

/* The Getting started tutorial: one Program.cs per step in ./steps, each the video tutorial's saved state
   (QuestPDF/CodeAnimationPlayer, snapshots/invoice) byte for byte, so change the video's code first. Their rendered
   pages are in public/getting-started/steps. */

export type LineKind = "same" | "added" | "removed" | "changed"; // "changed": new code shown without its diff

/* a program as a code block shows it */
export interface Listing {
  title: string;
  code: string;          // the whole program after the step, for Copy
  outlineHtml: string;   // the step's changes open, the rest folded behind { … } pills, with the step's comments
  wholeHtml: string;     // the whole program, marked as outlineHtml, without comments (Expand)
  firstChange: number;   // 1-based line of the first new line in wholeHtml, to scroll the expanded code to
}

export interface Step extends Listing {
  pages: string[];       // rendered page images
  focusPage: number;     // the page the preview opens on: the first changed one, or -1 to keep the page in view
  marks: (Mark | null)[]; // per page, the part the step changed (marks.json); none when the page did not change
  file?: CodeFile;       // a file the step reads, shown as a point of its own before it
}

/* what to point at on a page, in fractions of its width and height: a box to frame, or numbered rings for a step
   that introduces several parts at once */
export interface Mark {
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  badges?: { label: string; x: number; y: number }[];
}

export interface CodeFile {
  name: string;
  code: string;
  html: string;
}

/* the setup commands */
export interface Command {
  title: string;
  code: string;          // the commands alone, for Copy
  html: string;          // the commands with their comment lines
}

declare const data: { steps: Step[]; setup: Command; license: Listing };
export { data };

/* one entry per file in ./steps; `samePage`: the code changes, the page does not (the previous step's pages are reused) */
const meta: { title: string; pages: number; samePage?: boolean }[] = [
  { title: "Hello, QuestPDF!", pages: 1 },
  { title: "Position and style the text", pages: 1 },
  { title: "Divide the page into header, content and footer", pages: 1 },
  { title: "Place elements side by side", pages: 1 },
  { title: "Mix fixed and flexible widths", pages: 1 },
  { title: "Add the logo", pages: 1 },
  { title: "Show the invoice number and dates", pages: 1 },
  { title: "Add space around the content", pages: 1 },
  { title: "Show page numbers in the footer", pages: 1 },
  { title: "Extract the header to a method", pages: 1, samePage: true },
  { title: "Give every section its own method", pages: 1, samePage: true },
  { title: "Define the table columns and header", pages: 1 },
  { title: "Fill the table with rows", pages: 1 },
  { title: "Load the invoice from JSON", pages: 1, samePage: true },
  { title: "Use the real data", pages: 3 },
  { title: "Show details on the first page only", pages: 3 },
  { title: "Add a grand total", pages: 3 },
  { title: "Add the seller and customer addresses", pages: 3 },
  { title: "Conditionally show the comments card", pages: 3 },
  { title: "Order of the chain matters", pages: 3 },
  { title: "Place the payment box at the bottom", pages: 3 },
  { title: "Generate the file", pages: 3, samePage: true }
];

/* The steps' explanations, as comments in their code, in place of a description. They exist only in the folded view:
   Copy and the whole file stay the program itself, and a comment never carries into the next step.
   `at` is a snippet of the line a comment is about, looked up among the shown lines after the previous comment (new
   lines first); `above` goes over that line at its indentation, `beside` at its end, a label where the line stays short.

   Style: plain, friendly sentences that teach how an element behaves in general ("a Row divides the horizontal space
   among its children") or how to use it ("use weights to make the items smaller or bigger"), not this step's numbers
   ("one third") or edge cases. Keep gotchas that prevent real errors (C# rules, .NET versions, culture). Never what
   the step did ("now", "too"). One or two lines; a line that would run past the pane fails the build.

   Empty lines: where comments split code into blocks of meaning, an empty line between the blocks. A comment `above`
   brings its own: over it, unless the line before is empty already or opens the block (`page.Content()`, `{`). An
   entry with `at` alone starts a block that has no comment, with the same empty line. The line lives as long as its
   comment: this step's folded view only, never Copy, the whole file or a later step. */
/* `wide` lets a comment run past `commentWidth` */
type Comment = { at: string; above?: string[]; beside?: string; wide?: boolean };

/* the characters the code pane shows without scrolling at 1280 wide, indentation included (67 at 1280×800, 73 at
   1280×720) */
const commentWidth = 67;

const comments: Record<string, Comment[]> = {
  "Hello, QuestPDF!": [
    { at: "Document", above: ["Page(…) describes properties of many pages:", "size, margins, background, watermark, header, footer and more.", "Page content can continue on as many pages as it needs"] },
    { at: "page.Margin(", above: ["Use points to describe lengths (1 inch = 72 points),", "or other human-readable units (like centimetres)"] },
    { at: ".GeneratePdf(", above: ["Relative to the working directory"] }
  ],
  "Position and style the text": [
    { at: '.Text("Hello, QuestPDF!")' },
    { at: ".FontSize(32)", above: ["Text(…) returns a style descriptor:", "use it to modify the text's look and feel"] }
  ],
  "Divide the page into header, content and footer": [
    { at: "page.Header()", above: ["The header repeats at the top of every page"] },
    { at: "page.Content()", above: ["The content fills the space in between", "and flows onto new pages when needed"] },
    { at: "page.Footer()", above: ["The footer repeats at the bottom of every page"] }
  ],
  "Place elements side by side": [
    { at: "page.Header().Row(row =>", above: ["A Row divides the horizontal space among its children"] },
    { at: "row.RelativeItem().Background", above: ["RelativeItems divide the space proportionally among themselves"], wide: true },
    { at: "row.RelativeItem(2)", above: ["Use weights to make the items smaller or bigger"] }
  ],
  "Mix fixed and flexible widths": [
    { at: "row.RelativeItem(2)", above: ["All Row items take the height of the tallest one"] },
    { at: "row.ConstantItem(150)", above: ["A ConstantItem has a fixed width;", "RelativeItems share the space that is left"] }
  ],
  "Add the logo": [
    { at: "row.AutoItem()", above: ["An AutoItem is as wide as its content", "", "By default, an Image keeps its proportions", "", "Use any JPEG, PNG, BMP or WebP file;", "the path is relative to the working directory"] }
  ],
  "Show the invoice number and dates": [
    { at: "row.RelativeItem().Column(column =>", above: ["A Column stacks its children vertically"] },
    { at: ".Text(text =>", above: ["Use spans to style each part of the text"] }
  ],
  "Add space around the content": [
    { at: "page.Content()", above: ["Padding(…) adds space around everything after it;", "the background comes later, so the grey stays inside;", "swap the two calls and the grey covers the padding"] }
  ],
  "Show page numbers in the footer": [
    { at: "page.Footer()", above: ["Page numbers are special spans: QuestPDF fills in", "their values when each page is rendered"] }
  ],
  "Extract the header to a method": [
    { at: "page.Header().Element(ComposeHeader)", above: ["Use Element(…) to extract content to a separate method", "and keep your code organized"] },
    { at: "void ComposeHeader(", above: ["A method receives a container and fills it with content"] }
  ],
  "Give every section its own method": [
    { at: "void ComposeContent(", above: ["Divide your document into logical sections,", "one method each: the layout stays easy to read and change"] }
  ],
  "Define the table columns and header": [
    { at: "table.ColumnsDefinition(", above: ["Every table requires a list of columns and their widths"] },
    { at: "table.Header(header =>", above: ["If the table spans multiple pages,", "its header and footer are repeated on every page"] },
    { at: "static IContainer CellStyle(", above: ["Use a method to reuse a style across cells;", "it returns the container, so the chain continues"] }
  ],
  "Fill the table with rows": [
    { at: "var product = Placeholders.Label();", above: ["Use the Placeholders class to prototype with random", "labels, sentences, paragraphs, numbers, images, etc."] },
    { at: "table.Cell().Element(CellStyle).Text(i);", above: ["There is no row element: cells are placed one by one", "and start a new row when all columns are filled"] }
  ],
  "Load the invoice from JSON": [
    { at: "var invoice", above: ["QuestPDF works with any C# objects: here they come from", "a JSON file, in your application likely from a database"] },
    { at: "record Invoice(", above: ["Each record mirrors one object in invoice.json"] }
  ],
  "Use the real data": [
    { at: "foreach (var (index, product)", above: ["Index() pairs each item with its position (.NET 9+)"] }
  ],
  "Show details on the first page only": [
    { at: ".ShowOnce()", above: ["ShowOnce() hides content after the first page;", "it is declared before PaddingTop(…) here,", "so the padding disappears on later pages too"] },
    { at: "row.AutoItem().ShowOnce()", above: ["Hidden elements take no space: the header gets shorter", "and the content gets more room on later pages"] }
  ],
  "Add the seller and customer addresses": [
    { at: "row.Spacing(50);", above: ["Use Spacing(…) to add equal gaps between items"] },
    { at: "row.RelativeItem().Element(c =>", above: ["Use a lambda in Element(…) to call a method", "that needs extra arguments"] },
    { at: "column.Item().Height(30);", above: ["An empty item with a height works as a spacer"] },
    { at: "static void ComposeAddress(", above: ["Add parameters to pass data in and make a method reusable"] },
    { at: ".PaddingBottom(3)", above: ["Order matters: the first padding adds space below", "the line, the second between the line and the text"] }
  ],
  "Conditionally show the comments card": [
    { at: "column.Item()", above: ["ShowIf(…) takes a condition: when it is false,", "the content is skipped and takes no space"] }
  ],
  "Place the payment box at the bottom": [
    { at: "column.Item()", above: ["ExtendVertical() fills the rest of the page,", "so AlignBottom() can push the box to the bottom"] },
    { at: ".Hyperlink(", above: ["Everything after Hyperlink(…) is clickable"] }
  ]
};

const themes = { light: "light-plus", dark: "dark-plus" };

/* line diff by longest common subsequence */
function diffLines(before: string[], after: string[]): { kind: LineKind; text: string }[] {
  const n = before.length, m = after.length;
  const table = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));

  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      table[i][j] = before[i].trimEnd() === after[j].trimEnd() ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);

  const result: { kind: LineKind; text: string }[] = [];
  let i = 0, j = 0;

  while (i < n || j < m) {
    if (i < n && j < m && before[i].trimEnd() === after[j].trimEnd()) {
      result.push({ kind: "same", text: after[j] });
      i++; j++;
    } else if (i < n && (j >= m || table[i + 1][j] >= table[i][j + 1])) {
      result.push({ kind: "removed", text: before[i++] });
    } else {
      result.push({ kind: "added", text: after[j++] });
    }
  }

  return result;
}

const isBlank = (text: string) => text.trim() === "";

async function highlight(text: string, kinds: LineKind[]) {
  const html = await codeToHtml(text, {
    lang: "csharp",
    themes,
    defaultColor: false,
    transformers: [{
      line(node, line) {
        const kind = kinds[line - 1];

        if (kind && kind !== "same")
          this.addClassToHast(node, kind);
      }
    }]
  });

  return html.match(/<code>([\s\S]*)<\/code>/)![1];
}

/* The step's diff folded by its structure, not by line counts. The file (removed lines included) is read as a tree of
   statements: a statement is its first line, the more indented lines below it, and same-indent lines that begin with
   a bracket (Allman braces, closing parens). A statement with a change opens and its parts are walked the same way;
   an untouched one folds to its first line, so every method, record and slot stays in view at its place; one removed
   whole folds too, in red. Every line stays in the HTML: a pill opens its fold in place. */
type Row = { kind: LineKind; text: string };
type Fold = { head: number; from: number; to: number; pill: string; tail: string };
type Part = { start: number; end: number; children: Part[]; changed: boolean; removed: boolean };

/* an untouched block with this many lines or fewer stays open inside a changed one: folded, it hides less than it costs */
const smallBlock = 3;
const indentOf = (text: string) => text.match(/^ */)![0].length;

function parts(rows: Row[], from: number, to: number, top: boolean): Part[] {
  const result: Part[] = [];
  const belongs = (text: string, base: number) => indentOf(text) > base || indentOf(text) === base && /^\s*[{}\)\]]/.test(text);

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

    const own = rows.slice(start, i).filter(row => !isBlank(row.text));
    result.push({
      start,
      end: i,
      children: parts(rows, start + 1, i, false),
      changed: own.some(row => row.kind !== "same"),
      removed: own.every(row => row.kind === "removed")
    });
  }

  return result;
}

/* how a part folds: its first brace block behind its head line ("{ … }" and the "}" line's own tail, as `}));`); a
   statement opening a parenthesis on its first line (a record, `var invoice = …(`) behind "…" and the tail after the
   matching ")"; the using lines and plain chains behind "…" after their first line */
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

function outlineFolds(rows: Row[]) {
  const folds: Fold[] = [];

  const walk = (part: Part) => {
    for (const child of part.children) {
      if (!child.changed) {
        const fold = foldOf(rows, child, false);
        if (fold)
          folds.push(fold);
      } else if (child.removed) {
        const fold = child.end - child.start > smallBlock ? foldOf(rows, child, true) : null;
        if (fold)
          folds.push(fold);
      } else {
        walk(child);
      }
    }
  };

  /* at the top every untouched part folds, however short: the file's outline, one line per method or record */
  for (const part of parts(rows, 0, rows.length, true)) {
    if (part.changed && !part.removed) {
      walk(part);
      continue;
    }

    const fold = foldOf(rows, part, true);
    if (fold)
      folds.push(fold);
  }

  return folds;
}

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* How a step marks its changes:
   - red and green only where the old code next to the new tells the story: `story` is every change of the step
     (true), or the changes with a line containing one of the snippets;
   - any other change shows the new code alone, on a grey block (`.changed`), the full width of the code, over the
     blank lines, comments and at most one untouched line between its changed lines;
   - `focus`: the few lines that need the reader's eye, in light blue (`.focus`), looked up among the lines after the
     previous one. Sparingly: a line inside a bigger change, never one the grey block already singles out. */
type Marking = { story?: true | string[]; focus?: string[] };

const marking: Record<string, Marking> = {
  "Mix fixed and flexible widths": { focus: ["row.ConstantItem(150)"] },
  "Extract the header to a method": { focus: ["page.Header().Element(ComposeHeader)"] },
  "Use the real data": { story: true },
  "Conditionally show the comments card": { focus: [".ShowIf("] },
  "Place the payment box at the bottom": { focus: [".ExtendVertical()", ".AlignBottom()"] }
};

/* a change outside the story loses its removed lines, and its added lines become "changed".
   A told change reads as two blocks: the old code whole, then the new code whole. Changes with only a bracket or a
   blank line between them are one change, and that line shows in both blocks: `foreach (…)`, `{` and the body stay
   together on each side */
const isBridge = (text: string) => /^[\s{}()\[\];]*$/.test(text);

function markChanges(title: string, diff: Row[]): Row[] {
  const story = marking[title]?.story;
  const result: Row[] = [];

  for (let start = 0; start < diff.length;) {
    if (diff[start].kind === "same") {
      result.push(diff[start++]);
      continue;
    }

    let end = start;
    while (end < diff.length && diff[end].kind !== "same")
      end++;

    const told = story === true || !!story?.some(snippet => diff.slice(start, end).some(row => row.text.includes(snippet)));

    if (!told) {
      for (const row of diff.slice(start, end))
        if (row.kind === "added")
          result.push({ kind: "changed", text: row.text });

      start = end;
      continue;
    }

    /* on over the bridges: at most two bracket or blank lines, with a change right after them */
    for (;;) {
      let next = end;
      while (next < diff.length && diff[next].kind === "same" && isBridge(diff[next].text))
        next++;

      if (next === end || next - end > 2 || next === diff.length || diff[next].kind === "same")
        break;

      end = next;
      while (end < diff.length && diff[end].kind !== "same")
        end++;
    }

    const group = diff.slice(start, end);
    result.push(...group.filter(row => row.kind !== "added").map(row => ({ kind: "removed" as LineKind, text: row.text })));
    result.push(...group.filter(row => row.kind !== "removed").map(row => ({ kind: "added" as LineKind, text: row.text })));
    start = end;
  }

  return result;
}

function focusLines(title: string, rows: Row[]) {
  const lines = new Set<number>();
  let after = 0;

  for (const snippet of marking[title]?.focus ?? []) {
    const line = rows.findIndex((row, i) => i >= after && row.kind !== "removed" && row.text.includes(snippet));

    if (line < 0)
      throw new Error(`steps.data.ts: "${title}" has no line with ${JSON.stringify(snippet)} to focus`);

    lines.add(line);
    after = line + 1;
  }

  return lines;
}

/* each comment's line: among the shown lines from `after` on, a new one first, else any line left (removed ones never) */
function placeComments(title: string, rows: Row[], shown: boolean[], list: Comment[]) {
  let after = 0;

  return list.map(comment => {
    const fits = (kinds: LineKind[]) => rows.findIndex((row, i) => i >= after && shown[i] && kinds.includes(row.kind) && row.text.includes(comment.at));
    const line = [fits(["added", "changed"]), fits(["same"])].find(index => index >= 0);

    if (line === undefined)
      throw new Error(`steps.data.ts: "${title}" shows no line with ${JSON.stringify(comment.at)} for its comment`);

    after = line + 1;
    return { line, comment };
  });
}

/* `comments: false` is the whole file as it is after the step: no comments, no removed lines, the same marks */
async function outlineHtml(title: string, source: Row[], { fold: foldParts, comments: withComments = true }: { fold: boolean; comments?: boolean }) {
  const marked = markChanges(title, source);
  const diff = withComments ? marked : marked.filter(row => row.kind !== "removed");
  /* removed lines are coloured within the old file and the others within the new one: old and new lines in one text
     are not valid C#, and the grammar lost its place for the rest of the file */
  const paint = async (rows: Row[]) => (await highlight(rows.map(row => row.text).join("\n"), rows.map(row => row.kind === "changed" ? "same" : row.kind))).split("\n");
  const [older, newer] = [await paint(diff.filter(row => row.kind !== "added")), await paint(diff.filter(row => row.kind !== "removed"))];
  let [oldAt, newAt] = [0, 0];
  const lines = diff.map(row => {
    const [fromOld, fromNew] = [row.kind !== "added" ? older[oldAt++] : "", row.kind !== "removed" ? newer[newAt++] : ""];
    return row.kind === "removed" ? fromOld : fromNew;
  });
  const folds = foldParts ? outlineFolds(diff) : [];
  const shown = diff.map((_, i) => !folds.some(fold => fold.from <= i && i <= fold.to));
  const placed = withComments ? placeComments(title, diff, shown, comments[title] ?? []) : [];
  const focus = focusLines(title, diff);

  /* the comments highlighted as C#, all at once: one line each, `above` lines at their line's indentation. Every line
     starts lower-case: "// a row divides its width…". A first word that is a name from the code (AutoItem,
     Document.Create) or an acronym (IDE) keeps its case; "(1) Repeats" becomes "(1) repeats" */
  const lowerFirst = (text: string) => text.replace(/^(\(\d+\) )?([A-Z][a-z]*)(?=[\s,:;]|$)/, (_, number = "", word: string) => number + word.toLowerCase());
  const sources = placed.flatMap(({ line, comment }) => [
    ...(comment.above ?? []).filter(text => text).map(text => `${" ".repeat(indentOf(diff[line].text))}// ${lowerFirst(text)}`),
    ...(comment.beside ? [`// ${lowerFirst(comment.beside)}`] : [])
  ]);
  const long = placed.some(({ comment }) => comment.wide) ? undefined : sources.find(line => line.length > commentWidth);

  if (long)
    throw new Error(`steps.data.ts: "${title}" has a comment line over ${commentWidth} characters: ${long.trim()}`);

  const highlighted = sources.length ? (await highlight(sources.join("\n"), [])).split("\n") : [];
  let next = 0;
  const above = new Map<number, string[]>();
  const beside = new Map<number, string>();
  const spaced = new Set<number>();

  for (const { line, comment } of placed) {
    /* the comment opens the green block, right above its line; the block's empty line goes above the red block that
       line replaces, unless the line before is empty or opens the block (it is indented less) */
    let top = line;
    while (top > 0 && diff[top - 1].kind === "removed")
      top--;

    const before = diff[top - 1]?.text ?? "";

    if ((comment.above || !comment.beside) && !isBlank(before) && indentOf(before) >= indentOf(diff[line].text))
      spaced.add(top);

    /* an empty string in `above` is an empty line between two comments of one block */
    for (const text of comment.above ?? [])
      above.set(line, [...above.get(line) ?? [], text ? highlighted[next++].replace('<span class="line">', '<span class="line note">') : '<span class="line note"></span>']);

    /* a label goes inside the line, after two spaces: the line's own tokens, then the comment's */
    if (comment.beside)
      beside.set(line, highlighted[next++].replace(/^<span class="line">|<\/span>$/g, ""));
  }

  /* an empty line between a red block and its green block, when either has more than one line of code: a single line
     swapped for another stays a pair */
  diff.forEach((row, i) => {
    if (row.kind !== "added" || diff[i - 1]?.kind !== "removed")
      return;

    const run = (kind: LineKind, from: number, step: number) => {
      let count = 0;
      for (let k = from; diff[k]?.kind === kind; k += step)
        count++;
      return count;
    };

    if (run("removed", i - 1, -1) > 1 || run("added", i, 1) > 1)
      spaced.add(i);
  });

  /* labels on neighbouring lines start in one column, two spaces after the longest of those lines */
  const column = new Map<number, number>();

  for (const i of [...beside.keys()].sort((a, b) => a - b)) {
    if (column.has(i))
      continue;

    let last = i;
    while (beside.has(last + 1))
      last++;

    const width = Math.max(...diff.slice(i, last + 1).map(row => row.text.length)) + 2;
    for (let k = i; k <= last; k++)
      column.set(k, width);
  }

  /* the shown lines in order: a comment and a block's empty line (`gap`) have no `row`; a fold's hidden lines ride on
     its head line as `folded` */
  const out: { html: string; row?: number; gap?: boolean; folded?: string }[] = [];

  for (let i = 0; i < lines.length; i++) {
    if (spaced.has(i))
      out.push({ html: '<span class="line"></span>', gap: true });

    above.get(i)?.forEach(html => out.push({ html }));
    const line = beside.has(i) ? lines[i].replace(/<\/span>$/, `<span>${" ".repeat(column.get(i)! - diff[i].text.length)}</span>${beside.get(i)}</span>`) : lines[i];
    const index = folds.findIndex(fold => fold.head === i);

    if (index < 0) {
      out.push({ html: line, row: i });
      continue;
    }

    /* the pill goes at the end of the head line; the folded lines follow, hidden, each with the line break before it,
       so a closed fold leaves no empty row */
    const fold = folds[index];
    const hidden = fold.to - fold.from + 1;
    const pill = `<button type="button" class="fold-toggle" data-fold="${index}" aria-expanded="false" aria-label="Show ${hidden} folded lines">${fold.pill}</button>`;
    const tail = fold.tail ? `<span class="fold-tail">${escapeHtml(fold.tail)}</span>` : "";
    out.push({
      html: line.replace(/<\/span>$/, `${pill}${tail}</span>`),
      row: i,
      folded: `<span class="fold-lines" data-fold="${index}" hidden>${lines.slice(fold.from, fold.to + 1).map(each => "\n" + each).join("")}</span>`
    });
    i = fold.to;
  }

  /* the grey blocks: a changed line, and on to the next one over blank lines, comments and at most one untouched
     line, never over a fold or a red or green line. A block's blank first and last lines stay out */
  const isChanged = (entry: typeof out[number]) => entry.row !== undefined && diff[entry.row].kind === "changed" && !isBlank(diff[entry.row].text);
  const grey = out.map(isChanged);
  let previous = -1;

  out.forEach((entry, i) => {
    if (!isChanged(entry))
      return;

    const between = out.slice(previous + 1, i);
    const untouched = between.filter(each => each.row !== undefined && !isBlank(diff[each.row].text));

    if (previous >= 0 && untouched.length <= 1 && untouched.every(each => diff[each.row!].kind === "same") && !between.some(each => each.folded))
      grey.fill(true, previous + 1, i);

    previous = i;
  });

  /* a comment over new code belongs to it: the comment lines right above a grey block or a green line take its colour,
     also over the red lines that green line replaces */
  const green = out.map(() => false);

  out.forEach((entry, i) => {
    const below = entry.row === undefined && !entry.gap ? out.findIndex((each, j) => j > i && each.row !== undefined && diff[each.row].kind !== "removed") : -1;

    if (below < 0)
      return;

    const row = diff[out[below].row!];
    grey[i] ||= grey[below];
    green[i] = !grey[below] && row.kind === "added" && !isBlank(row.text);
  });

  /* as with the grey blocks, a green run's blank first and last lines stay out */
  const isGreen = (i: number) => i >= 0 && i < out.length && (green[i] || out[i].row !== undefined && diff[out[i].row!].kind === "added" && !isBlank(diff[out[i].row!].text));

  out.forEach((entry, i) => {
    if (entry.gap)
      green[i] = !grey[i] && isGreen(i - 1) && isGreen(i + 1);

    if (entry.row !== undefined && diff[entry.row].kind === "added" && isBlank(diff[entry.row].text) && (!isGreen(i - 1) || !isGreen(i + 1)))
      entry.html = entry.html.replace('<span class="line added', '<span class="line');
  });

  return out.map((entry, i) => {
    const classes = [grey[i] && "changed", green[i] && "added", entry.row !== undefined && focus.has(entry.row) && "focus"].filter(Boolean).join(" ");
    return (i ? "\n" : "") + (classes ? entry.html.replace('<span class="line', `<span class="line ${classes}`) : entry.html) + (entry.folded ?? "");
  }).join("");
}

/* invoice.json, the data the tutorial's pages were rendered from (the video project's file, with the payment details
   the last steps show; fields the records do not have yet are skipped when it is read). The products fold after the
   first three; Copy takes the whole file. */
async function invoiceFile(path: string): Promise<CodeFile> {
  const code = readFileSync(path, "utf8").replace(/\r\n/g, "\n").trimEnd();
  const lines = (await codeToHtml(code, { lang: "json", themes, defaultColor: false })).match(/<code>([\s\S]*)<\/code>/)![1].split("\n");
  const rows = code.split("\n");
  const first = rows.findIndex(row => row.trim().startsWith("{ \"name\""));
  const last = rows.findLastIndex(row => row.trim().startsWith("{ \"name\""));
  const shown = 3;
  const hidden = last - first + 1 - shown;

  /* the pill on a line of its own under the last shown product (the product lines run past a narrow pane's edge); the
     line goes, line break included, when the products open */
  const head = first + shown - 1;
  const indent = rows[first].match(/^ */)![0];
  const pill = `<span class="fold-only">\n<span class="line"><span>${indent}</span><button type="button" class="fold-toggle" data-fold="0" aria-expanded="false" aria-label="Show ${hidden} more products">… ${hidden} more products</button></span></span>`;
  const html = [
    ...lines.slice(0, head),
    lines[head] + pill + `<span class="fold-lines" data-fold="0" hidden>${lines.slice(head + 1, last + 1).map(line => "\n" + line).join("")}</span>`,
    ...lines.slice(last + 1)
  ].join("\n");

  return { name: "invoice.json", code, html };
}

/* the video previews every step in the Companion App; the tutorial saves the PDF from the first step instead, with no
   Companion using, and the Companion App is a link in the closing card. The pages do not change */
const toPdf = (code: string) => code.replace(/^using QuestPDF\.Companion;\n/m, "").replace(".ShowInCompanion();", '.GeneratePdf("invoice.pdf");');

/* a step told together with the one before it, named here: that one shows its code and its pages. The comments card
   is right from the start, and the order of its chain is a comment */
const toldBy: Record<string, string> = { "Order of the chain matters": "Conditionally show the comments card" };

/* a code comment shows only in the step that adds its line: later code blocks drop it from unchanged lines. Copy
   keeps the program as it is */
const commentOnce = (rows: Row[]): Row[] => rows.map(row => row.kind === "same" ? { ...row, text: row.text.replace(/\s+\/\/ .*$/, "") } : row);

/* 1-based, among the lines Expand shows (removed ones left out): the first new line, else 1 */
const firstAdded = (rows: Row[]) => Math.max(1, rows.filter(row => row.kind !== "removed").findIndex(row => row.kind === "added" && !isBlank(row.text)) + 1);

async function listing(title: string, code: string, rows: Row[], fold: boolean): Promise<Listing> {
  return {
    title,
    code,
    outlineHtml: await outlineHtml(title, rows, { fold }),
    wholeHtml: await outlineHtml(title, rows, { fold: false, comments: false }),
    firstChange: firstAdded(rows)
  };
}

/* commands with comment lines; Copy takes the commands alone (zsh does not take # lines typed in) */
async function command(title: string, script: string): Promise<Command> {
  const html = await codeToHtml(script, { lang: "shellscript", themes, defaultColor: false });
  const code = script.split("\n").filter(line => line && !line.startsWith("#")).join("\n");
  return { title, code, html: html.match(/<code>([\s\S]*)<\/code>/)![1] };
}

export default defineLoader({
  watch: ["./steps/*.cs"],
  async load(files): Promise<typeof data> {
    const programs = files
      .sort((a, b) => basename(a).localeCompare(basename(b)))
      .map(file => toPdf(readFileSync(file, "utf8").replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "").trimEnd()));

    if (programs.length !== meta.length)
      throw new Error(`steps.data.ts: ${programs.length} programs in ./steps, ${meta.length} entries in meta`);

    const directory = resolve(dirname(files[0]), "..");

    /* the rendered pages live in docs/public; a page counts as changed when its image differs from the previous step's */
    const publicDir = resolve(directory, "../../../public");
    const hashOf = (url: string) => createHash("md5").update(readFileSync(publicDir + url)).digest("hex");

    /* the changed part of each page, measured from the page images (with hand-picked boxes where the content only
       reflowed); keyed by the image of the step that made the change. A change here needs a dev-server restart. */
    const marks: Record<string, Mark> = JSON.parse(readFileSync(resolve(directory, "marks.json"), "utf8"));

    const imagesOf = (index: number) => Array.from({ length: meta[index].pages }, (_, page) => `/getting-started/steps/step-${String(index + 1).padStart(2, "0")}-${page}.webp`);

    const pagesOf = (index: number) => {
      while (meta[index].samePage)
        index--;
      return imagesOf(index);
    };

    const steps: Step[] = [];
    let shownCode: string | undefined;
    let shownPages: string[] = [];

    for (const [index, { title }] of meta.entries()) {
      if (toldBy[title])
        continue;

      /* the next step, when this one tells it too */
      const source = index + 1 < meta.length && toldBy[meta[index + 1].title] === title ? index + 1 : index;
      const code = programs[source];
      const rows = shownCode === undefined ? code.split("\n").map(text => ({ kind: "same" as LineKind, text })) : commentOnce(diffLines(shownCode.split("\n"), code.split("\n")));

      /* a step that changes nothing here (it only swaps the Companion preview for GeneratePdf) is left out */
      if (shownCode !== undefined && rows.every(row => row.kind === "same"))
        continue;

      const pages = pagesOf(source);
      const changed = pages.findIndex((url, page) => !shownPages[page] || hashOf(url) !== hashOf(shownPages[page]));

      steps.push({
        ...await listing(title, code, rows, shownCode !== undefined),
        pages,
        focusPage: changed,
        marks: meta[source].samePage ? [] : imagesOf(source).map(url => marks[url] ?? null),
        file: title === "Load the invoice from JSON" ? await invoiceFile(resolve(directory, "invoice.json")) : undefined
      });

      shownCode = code;
      shownPages = pages;
    }

    for (const title of [...Object.keys(comments), ...Object.keys(marking)])
      if (!steps.some(step => step.title === title))
        throw new Error(`steps.data.ts: "${title}" in the comments or marking table is no step the page shows`);

    /* the licence point: the program after "Position and style the text", with a comment naming the other licence
       types under its licence line */
    const titled = steps.find(step => step.title === "Position and style the text")!.code;
    const licenseLine = titled.split("\n").findIndex(text => text.startsWith("QuestPDF.Settings.License"));
    const licenseRows: Row[] = titled.split("\n").flatMap((text, index) => index === licenseLine
      ? [{ kind: "same", text }, { kind: "added", text: "// Community, Professional or Enterprise" }]
      : [{ kind: "same", text }]);
    const license = await listing("Choose a license", licenseRows.map(row => row.text).join("\n"), commentOnce(licenseRows), true);
    license.firstChange = licenseLine + 1;

    return {
      steps,
      setup: await command("Set up the project", [
        "# create a fresh, empty dotnet project",
        "dotnet new console -n SampleInvoice",
        "cd SampleInvoice",
        "",
        "# install the QuestPDF NuGet package via the command-line tool,",
        "# or via your IDE's NuGet package manager",
        "dotnet add package QuestPDF"
      ].join("\n")),
      license
    };
  }
});
