import { defineLoader } from "vitepress";
import { readFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { createHash } from "node:crypto";
import { codeToHtml } from "shiki";

/* PROTOTYPE (Getting started merge): the invoice tutorial as 19 compiling checkpoints, taken from the
   CodeAnimationPlayer scene (snapshots/invoice), one Program.cs per step in ./steps. Every step carries the whole
   file, the lines it adds, a short diff and its rendered pages (public/getting-started/steps). */

export type LineKind = "same" | "added" | "removed" | "gap";

export interface Step {
  number: number;
  id: string;
  chapter: string;
  title: string;
  text: string;          // HTML, inline <code> only
  code: string;          // the whole Program.cs after this step
  html: string;          // the whole file highlighted, added lines marked
  lines: number;
  added: number;
  removed: number;
  diffHtml: string;      // only the changed hunks, with two lines of context
  firstChange: number;   // 1-based line of the first added line, to scroll the code to
  mainChange: { from: number; to: number }; // 1-based lines of the step's biggest block of added lines (using lines aside)
  folds: { from: number; to: number }[];   // 1-based lines of method bodies ({ to }) this step leaves untouched: shown folded
  pages: string[];       // rendered page images
  samePage: boolean;     // the code changes, the page does not (the previous step's pages are reused)
  changedPages: string[]; // only the pages that look different from the previous step's (new pages included)
  focusPage: number;      // the page a preview opens on: the first changed one, or -1 to keep the page in view
  pageSteps: string;     // the steps that show this page: "8", or "7 & 8" when a step only changed the code
  marks: (Mark | null)[]; // per page, the part this step changed, framed in blue on a whole page (marks.json); none when the page is the previous step's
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

export interface Chapter {
  id: string;
  title: string;
  lead: string;
  steps: number[];
}

declare const data: { steps: Step[]; chapters: Chapter[] };
export { data };

const chapters: Omit<Chapter, "steps">[] = [
  { id: "first-page", title: "Your first page", lead: "One file, one page, live in the Companion App." },
  { id: "layout", title: "Page layout", lead: "Header, content and footer, and how space is divided." },
  { id: "table", title: "The products table", lead: "Columns, rows and a reusable cell style." },
  { id: "data", title: "Real data", lead: "Load the invoice from JSON and let it run across pages." },
  { id: "details", title: "Finishing touches", lead: "Addresses, a comments card and a payment box." }
];

const meta: { chapter: string; title: string; text: string; pages: number; samePage?: boolean }[] = [
  { chapter: "first-page", title: "Hello, QuestPDF", pages: 1,
    text: "A document is one <code>Document.Create</code> call. <code>ShowInCompanion()</code> opens it in the Companion App, and <code>dotnet watch</code> refreshes the preview each time you save." },
  { chapter: "first-page", title: "Center and style the title", pages: 1,
    text: "<code>AlignCenter</code> and <code>AlignMiddle</code> place the text; the text itself takes style modifiers such as <code>Bold</code>, <code>FontColor</code> and <code>Underline</code>." },
  { chapter: "layout", title: "Header, content, footer", pages: 1,
    text: "A page has three slots: the header (1) and the footer (3) repeat on every page; the content (2) takes the rest and pages when it runs out of room. Coloured placeholders show where each one ends." },
  { chapter: "layout", title: "Split the header with a row", pages: 1,
    text: "<code>Row</code> divides space horizontally: a <code>RelativeItem</code> takes what is left, an <code>AutoItem</code> only what its content needs." },
  { chapter: "layout", title: "Invoice number and dates", pages: 1,
    text: "<code>Column</code> stacks items vertically. Each date is one <code>Text</code> with two spans: a bold label and the value." },
  { chapter: "layout", title: "Padding versus margin", pages: 1,
    text: "Margin pushes the whole page in from its edge. Padding works on the single element it is attached to, here the content slot." },
  { chapter: "layout", title: "Page numbers in the footer", pages: 1,
    text: "<code>CurrentPageNumber</code> and <code>TotalPages</code> fill themselves in on every page." },
  { chapter: "layout", title: "Move the header to a method", pages: 1, samePage: true,
    text: "A fluent chain is plain C#, so a section can live in its own method. <code>Element(ComposeHeader)</code> keeps the page description short. The page itself stays the same." },
  { chapter: "table", title: "Table columns and header", pages: 1,
    text: "<code>ColumnsDefinition</code> sets a fixed column for the number and relative ones for the rest. The header row repeats when the table breaks across pages." },
  { chapter: "table", title: "Table rows", pages: 1,
    text: "A <code>foreach</code> adds five cells per product. A small <code>CellStyle</code> method gives every cell the same border and spacing." },
  { chapter: "data", title: "Load the invoice from JSON", pages: 1, samePage: true,
    text: "Records describe the invoice; <code>JsonSerializer</code> reads them from <code>invoice.json</code>. The page does not use the data yet." },
  { chapter: "data", title: "Use the real data", pages: 3,
    text: "The number, the dates and every product now come from the file. With real data the invoice runs to three pages, and the header repeats on each." },
  { chapter: "data", title: "Show the dates and logo once", pages: 3,
    text: "<code>ShowOnce</code> keeps the dates and the logo on the first page only; the invoice number still repeats." },
  { chapter: "data", title: "Grand total", pages: 3,
    text: "The content becomes a <code>Column</code>, so the total can sit right under the table." },
  { chapter: "details", title: "Seller and customer addresses", pages: 3,
    text: "One <code>ComposeAddress</code> method serves both sides of a row. An empty item with a <code>Height</code> leaves room before the table." },
  { chapter: "details", title: "A comments card", pages: 3,
    text: "<code>ShowIf</code> drops the card when there is no comment. The card looks wrong on purpose: see the next step." },
  { chapter: "details", title: "Order of the chain matters", pages: 3,
    text: "Each method wraps everything after it. With <code>Padding</code> before <code>Background</code>, the border and the grey box were apart; moved to the end, they share one rounded box." },
  { chapter: "details", title: "Payment box at the bottom", pages: 3,
    text: "<code>ExtendVertical</code> and <code>AlignBottom</code> push the payment box to the foot of the last page; <code>Hyperlink</code> makes PAY NOW clickable." },
  { chapter: "details", title: "Generate the file", pages: 3, samePage: true,
    text: "When the preview looks right, swap <code>ShowInCompanion()</code> for <code>GeneratePdf(\"invoice.pdf\")</code>. The pages stay the same, now saved as a file." }
];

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

/* the methods a step leaves alone, to fold in the whole file: a signature at the start of a line, its body from
   the "{" to the "}" at the start of a line; folded when no line from the signature to the "}" was added, and the
   body is long enough to be worth it */
function folds(lines: string[], kinds: LineKind[]) {
  const result: { from: number; to: number }[] = [];

  for (let i = 0; i + 1 < lines.length; i++) {
    if (!/^[A-Za-z][\w<>\[\], ]*\s\w+\(.*\)\s*$/.test(lines[i]) || lines[i + 1] !== "{")
      continue;

    const close = lines.indexOf("}", i + 2);

    if (close < 0)
      continue;

    if (close - (i + 1) >= 5 && !kinds.slice(i, close + 1).includes("added"))
      result.push({ from: i + 2, to: close + 1 });

    i = close;
  }

  return result;
}

/* the step's main change: runs of added lines (going on over blank lines), the one with the most lines wins; a run
   of nothing but using lines counts only when there is no other. No added line (step 1): the whole file. */
function mainChange(lines: string[], kinds: LineKind[]) {
  const runs: { from: number; to: number; size: number; usings: boolean }[] = [];

  for (let i = 0; i < lines.length; i++) {
    if (kinds[i] !== "added")
      continue;

    const run = { from: i + 1, to: i + 1, size: 0, usings: true };

    for (; i < lines.length && (kinds[i] === "added" || isBlank(lines[i])); i++) {
      if (kinds[i] !== "added")
        continue;

      run.to = i + 1;
      run.size++;
      run.usings &&= lines[i].trimStart().startsWith("using ");
    }

    runs.push(run);
  }

  const best = [...runs].sort((a, b) => Number(a.usings) - Number(b.usings) || b.size - a.size)[0];
  return best ? { from: best.from, to: best.to } : { from: 1, to: lines.length };
}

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

/* the changed lines with two lines of context, hunks separated by a gap line */
function hunks(diff: { kind: LineKind; text: string }[]) {
  const keep = diff.map(() => false);

  diff.forEach((line, index) => {
    if (line.kind === "same" || isBlank(line.text))
      return;

    for (let k = Math.max(0, index - 2); k <= Math.min(diff.length - 1, index + 2); k++)
      keep[k] = true;
  });

  const lines: { kind: LineKind; text: string }[] = [];

  diff.forEach((line, index) => {
    if (!keep[index])
      return;

    if (index > 0 && !keep[index - 1] && lines.length)
      lines.push({ kind: "gap", text: "" });

    lines.push(line);
  });

  /* drop the common indentation, so a deep hunk does not start halfway across */
  const indent = Math.min(...lines.filter(line => !isBlank(line.text)).map(line => line.text.match(/^ */)![0].length));
  return lines.map(line => ({ ...line, text: line.text.slice(indent) }));
}

export default defineLoader({
  watch: ["./steps/*.cs"],
  async load(files): Promise<{ steps: Step[]; chapters: Chapter[] }> {
    const sources = files
      .sort((a, b) => basename(a).localeCompare(basename(b)))
      .map(file => readFileSync(file, "utf8").replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "").trimEnd());

    const steps: Step[] = [];

    /* the rendered pages live in docs/public; a page counts as changed when its image differs from the previous step's */
    const publicDir = resolve(dirname(files[0]), "../../../../public");
    const hashOf = (url: string) => createHash("md5").update(readFileSync(publicDir + url)).digest("hex");

    /* the changed part of each page, measured from the page images (with hand-picked boxes where the content only
       reflowed); keyed by the image of the step that made the change. A change here needs a dev-server restart. */
    const marks: Record<string, Mark> = JSON.parse(readFileSync(resolve(dirname(files[0]), "../marks.json"), "utf8"));

    for (const [index, code] of sources.entries()) {
      const number = index + 1;
      const before = index ? sources[index - 1].split("\n") : [];
      const lines = code.split("\n");
      const diff = diffLines(before, lines);
      const shown = diff.filter(line => line.kind !== "removed");
      const kinds = shown.map(line => line.kind === "added" && !isBlank(line.text) && index ? "added" : "same") as LineKind[];
      const short = index ? hunks(diff) : lines.map(text => ({ kind: "same" as LineKind, text }));
      const m = meta[index];

      steps.push({
        number,
        id: `step-${number}`,
        chapter: m.chapter,
        title: m.title,
        text: m.text,
        code,
        html: await highlight(code, kinds),
        lines: lines.length,
        added: diff.filter(line => line.kind === "added" && !isBlank(line.text)).length,
        removed: diff.filter(line => line.kind === "removed" && !isBlank(line.text)).length,
        diffHtml: await highlight(short.map(line => line.text).join("\n"), short.map(line => line.kind)),
        firstChange: Math.max(1, kinds.indexOf("added") + 1),
        mainChange: mainChange(shown.map(line => line.text), kinds),
        folds: index ? folds(shown.map(line => line.text), kinds) : [],
        pages: m.samePage ? steps[index - 1].pages : Array.from({ length: m.pages }, (_, page) => `/getting-started/steps/step-${String(number).padStart(2, "0")}-${page}.webp`),
        samePage: !!m.samePage,
        pageSteps: m.samePage ? `${number - 1} & ${number}` : String(number),
        changedPages: [],
        focusPage: -1,
        marks: m.samePage ? [] : Array.from({ length: m.pages }, (_, page) => marks[`/getting-started/steps/step-${String(number).padStart(2, "0")}-${page}.webp`] ?? null)
      });

      const current = steps[steps.length - 1];
      const previous = steps[steps.length - 2];
      current.changedPages = current.pages.filter((url, page) => !previous || !previous.pages[page] || hashOf(url) !== hashOf(previous.pages[page]));
      current.focusPage = current.changedPages.length ? current.pages.indexOf(current.changedPages[0]) : -1;
    }

    return {
      steps,
      chapters: chapters.map(chapter => ({ ...chapter, steps: steps.filter(step => step.chapter === chapter.id).map(step => step.number) }))
    };
  }
});
