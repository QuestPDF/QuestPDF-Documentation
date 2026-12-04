import { defineLoader } from "vitepress";
import { readFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { createHash } from "node:crypto";
import { codeToHtml } from "shiki";

/* PROTOTYPE (Getting started merge): the invoice tutorial as 22 compiling checkpoints, taken from the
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
  fineHtml: string;      // the same, but only new lines marked whole; in a changed line only the new part (option 2)
  lines: number;
  added: number;
  removed: number;
  diffHtml: string;      // only the changed hunks, with two lines of context
  firstChange: number;   // 1-based line of the first added line, to scroll the code to
  mainChange: { from: number; to: number }; // 1-based lines of the step's biggest block of added lines (using lines aside)
  changes: { from: number; to: number }[];  // 1-based lines of every block of added lines but the using lines, top to bottom
  notes: Note[];         // the step's description split by the lines it is about, one bubble each (option 2)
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

/* a part of the step's description and the lines it is about (1-based, inclusive) */
export interface Note {
  from: number;
  to: number;
  text: string;          // HTML, inline <code> only
  sample?: Sample;       // a folded example under the text: what the reader's own data looks like
}

/* the reader brings their own logo and data, no files to download: a bubble about the data can show its shape */
export interface Sample {
  title: string;
  code: string;
}

const invoiceSample: Sample = {
  title: "Example invoice.json",
  code: `{
  "invoiceNumber": "7564",
  "issueDate": "2026-06-20",
  "dueDate": "2026-07-20",
  "seller": {
    "name": "Acme Corporation",
    "street": "123 Main Street",
    "cityState": "New York, NY 10001",
    "taxId": "12-3456789"
  },
  "customer": { … },
  "comments": "Payment is due within 30 days.",
  "products": [
    { "name": "Wireless Mouse", "unitPrice": 85.99, "quantity": 2 },
    { "name": "USB-C Hub", "unitPrice": 7.5, "quantity": 12 },
    …
  ]
}`
};

const paymentSample: Sample = {
  title: "Example payment in invoice.json",
  code: `"payment": {
  "beneficiary": "Acme Corporation",
  "bank": "Hudson Trust Bank",
  "account": "482019375521",
  "routing": "026014927",
  "swift": "HUDTUS33",
  "link": "https://pay.acme.example/invoice/7564"
}`
};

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
    text: "<code>Row</code> divides the width among its items. <code>RelativeItem</code>s share it by weight: <code>RelativeItem(2)</code> gets twice as much as <code>RelativeItem()</code>." },
  { chapter: "layout", title: "A fixed width: ConstantItem", pages: 1,
    text: "A <code>ConstantItem</code> takes an exact width, here 150 points; the <code>RelativeItem</code>s divide what is left. Every item in a row is as tall as the tallest one." },
  { chapter: "layout", title: "Add the logo", pages: 1,
    text: "<code>Image</code> draws a logo. Use your own: put any image next to <code>Program.cs</code> and mark it in the project file to be copied to the output (<code>CopyToOutputDirectory</code>). An <code>AutoItem</code> takes only the width its content needs: the logo is 50 points high, and its width follows." },
  { chapter: "layout", title: "Invoice number and dates", pages: 1,
    text: "<code>Column</code> stacks items vertically. Each date is one <code>Text</code> with two spans: a bold label and the value." },
  { chapter: "layout", title: "Padding versus margin", pages: 1,
    text: "Margin pushes the whole page in from its edge. Padding works on the single element it is attached to, here the content slot. Order matters: the padding comes before the background, so the grey starts inside the gap. More on this in step 20." },
  { chapter: "layout", title: "Page numbers in the footer", pages: 1,
    text: "<code>CurrentPageNumber</code> and <code>TotalPages</code> fill themselves in on every page." },
  { chapter: "layout", title: "Move the header to a method", pages: 1, samePage: true,
    text: "A fluent chain is plain C#, so a section can live in its own method. <code>Element(ComposeHeader)</code> keeps the page description short. The page itself stays the same." },
  { chapter: "table", title: "Split the content into methods", pages: 1, samePage: true,
    text: "The content gets the same treatment as the header: <code>ComposeContent</code> calls <code>ComposeTable</code>, which holds the placeholder for now. Each part of the invoice has its own method." },
  { chapter: "table", title: "Table columns and header", pages: 1,
    text: "<code>ColumnsDefinition</code> sets a fixed column for the number and relative ones for the rest. The header row repeats when the table breaks across pages." },
  { chapter: "table", title: "Table rows", pages: 1,
    text: "A <code>foreach</code> adds five cells per product. A small <code>CellStyle</code> method gives every cell the same border and spacing." },
  { chapter: "data", title: "Load the invoice from JSON", pages: 1, samePage: true,
    text: "Records describe the invoice; <code>JsonSerializer</code> reads them from <code>invoice.json</code>. Use your own data: any file that matches the records will do. The page does not use the data yet." },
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

/* PROTOTYPE 2: the steps whose marked lines sit in several places, described place by place. A note covers the
   blocks of marked lines (new or edited) from the one with a line containing `from` to the one with a line
   containing `to` (just `from`'s block when there is no `to`); a note without a text has the step's. A step without
   notes gets one: its whole text, on its main change. */
const notes: Record<string, { from: string; to?: string; text?: string; sample?: Sample }[]> = {
  /* one note with the step's own text, over lines an edited line would otherwise split in two */
  "Header, content, footer": [{ from: "page.Header()", to: "page.Footer()" }],
  "Split the header with a row": [{ from: "page.Header().Row(", to: "row.RelativeItem(2)" }],
  "A fixed width: ConstantItem": [{
    from: "row.RelativeItem(2)", to: "row.ConstantItem(150)",
    text: "A <code>ConstantItem</code> takes an exact width, here 150 points; the <code>RelativeItem</code>s divide what is left. The blue box is now 50 points high, and the whole row follows: every item is as tall as the tallest one."
  }],
  "Invoice number and dates": [{ from: "row.RelativeItem().Column(" }],
  "Page numbers in the footer": [{ from: "page.Footer().AlignCenter()" }],
  "Center and style the title": [
    { from: ".AlignCenter()", text: "<code>AlignCenter</code> and <code>AlignMiddle</code> place the text in the middle of the page." },
    { from: ".Bold()", text: "<code>Text</code> returns a style descriptor: chain modifiers such as <code>Bold</code>, <code>FontColor</code> and <code>Underline</code>." }
  ],
  "Move the header to a method": [
    { from: "Element(ComposeHeader)", text: "<code>Element</code> hands the header slot over to a method." },
    { from: "void ComposeHeader", text: "<code>ComposeHeader</code> takes an <code>IContainer</code> and fills it with the same chain as before. The page stays the same." }
  ],
  "Split the content into methods": [
    { from: "Element(ComposeContent)", text: "The content slot calls <code>ComposeContent</code>, as the header calls <code>ComposeHeader</code>." },
    { from: "void ComposeContent", text: "<code>ComposeContent</code> calls <code>ComposeTable</code>, which holds the placeholder for now. Each part of the invoice gets its own method." }
  ],
  "Load the invoice from JSON": [
    { from: "JsonSerializer.Deserialize", text: "<code>JsonSerializer</code> reads <code>invoice.json</code> into an <code>Invoice</code>. Use your own data: any file that matches the records below will do.", sample: invoiceSample },
    { from: "record Invoice(", text: "Records describe the invoice. The page does not use the data yet." }
  ],
  "Use the real data": [
    { from: "invoice.InvoiceNumber", to: "invoice.DueDate", text: "The invoice number and both dates come from the file." },
    { from: "foreach (var (index, product)", to: "table.Cell().Element(CellStyle).Text($\"{index + 1}\")", text: "One row per product. With real data the invoice runs to three pages, and the header repeats on each." }
  ],
  "Show the dates and logo once": [
    { from: ".ShowOnce()", to: ".ShowOnce()", text: "<code>ShowOnce</code> keeps the dates on the first page only; the invoice number still repeats." },
    { from: "row.AutoItem().ShowOnce()", text: "The logo shows once, too." }
  ],
  "Grand total": [
    { from: ".Column(column =>", text: "The content becomes a <code>Column</code>, so the total can sit right under the table." },
    { from: "void ComposeGrandTotal", text: "<code>ComposeGrandTotal</code> adds up the products and writes the total, aligned right." }
  ],
  "Seller and customer addresses": [
    { from: "column.Item().Row(row =>", text: "A row with the seller on the left and the customer on the right. An empty item with a <code>Height</code> leaves room before the table." },
    { from: "static void ComposeAddress", text: "One <code>ComposeAddress</code> method serves both sides." }
  ],
  "A comments card": [
    { from: ".ShowIf(", text: "<code>ShowIf</code> drops the card when there is no comment." },
    { from: "void ComposeComments", text: "The card: border, padding, background and rounded corners. It looks wrong on purpose: see the next step." }
  ],
  "Payment box at the bottom": [
    { from: ".ExtendVertical()", text: "<code>ExtendVertical</code> takes the rest of the last page, and <code>AlignBottom</code> pushes the box to its foot." },
    { from: "void ComposePayment", text: "<code>ComposePayment</code> draws the box; <code>Hyperlink</code> makes PAY NOW clickable." },
    { from: "List<Product> Products,", to: "record Payment(", text: "The payment details come from the data, too: add a <code>payment</code> object to your JSON.", sample: paymentSample }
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

/* the step's blocks of added lines: runs of added lines going on over blank lines, each marked when it is nothing but
   using lines */
function changeRuns(lines: string[], kinds: LineKind[]) {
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

  return runs;
}

/* the step's main change: of its blocks of added lines, the one with the most lines wins; a block of nothing but
   using lines counts only when there is no other. No added line (step 1): the whole file. */
function mainChange(lines: string[], kinds: LineKind[]) {
  const best = [...changeRuns(lines, kinds)].sort((a, b) => Number(a.usings) - Number(b.usings) || b.size - a.size)[0];
  return best ? { from: best.from, to: best.to } : { from: 1, to: lines.length };
}

/* PROTOTYPE 2: an added line that only edits a removed one is not new. Within each run of removed and added lines,
   an added line is paired with the most similar removed line (by tokens); paired, only its new tokens are marked,
   and a line that only lost something is not marked at all. A line equal to its pair was moved: it stays new. */
const tokenize = (line: string) => line.match(/\w+|\s+|[^\w\s]/g) ?? [];

/* which tokens of `after` are kept from `before` (longest common subsequence of tokens) */
function keptTokens(before: string[], after: string[]) {
  const table = Array.from({ length: before.length + 1 }, () => new Uint16Array(after.length + 1));

  for (let i = before.length - 1; i >= 0; i--)
    for (let j = after.length - 1; j >= 0; j--)
      table[i][j] = before[i] === after[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);

  const kept = after.map(() => false);
  let i = 0, j = 0;

  while (i < before.length && j < after.length) {
    if (before[i] === after[j]) {
      kept[j] = true;
      i++; j++;
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }

  return kept;
}

/* how much two lines share, by words and numbers only: brackets and dots are common to any two lines of C# */
function similarity(before: string, after: string) {
  const words = (line: string) => line.match(/\w+/g) ?? [];
  const a = words(before), b = words(after);
  const common = keptTokens(a, b).filter(Boolean).length;
  return a.length + b.length ? 2 * common / (a.length + b.length) : 0;
}

/* per shown line (the file after the step): whether it is new as a whole, and the character ranges of its new part */
function refineLines(diff: { kind: LineKind; text: string }[]) {
  const result: { added: boolean; words: [number, number][] }[] = [];

  for (let start = 0; start < diff.length;) {
    if (diff[start].kind === "same") {
      result.push({ added: false, words: [] });
      start++;
      continue;
    }

    let end = start;

    while (end < diff.length && diff[end].kind !== "same")
      end++;

    const group = diff.slice(start, end);
    const removed = group.filter(line => line.kind === "removed" && !isBlank(line.text)).map(line => line.text);
    const used = new Set<number>();

    for (const line of group) {
      if (line.kind !== "added")
        continue;

      if (isBlank(line.text)) {
        result.push({ added: false, words: [] });
        continue;
      }

      let best = -1, score = 0.5;

      removed.forEach((text, index) => {
        const value = used.has(index) ? 0 : similarity(text, line.text);

        if (value >= score) {
          best = index;
          score = value;
        }
      });

      if (best < 0 || removed[best].trim() === line.text.trim()) {
        result.push({ added: true, words: [] });
        continue;
      }

      used.add(best);
      const tokens = tokenize(line.text);
      const kept = keptTokens(tokenize(removed[best]), tokens);
      const words: [number, number][] = [];
      let at = 0;

      tokens.forEach((token, index) => {
        if (!kept[index] && token.trim()) {
          const last = words[words.length - 1];

          /* new tokens with only spaces between them make one mark */
          if (last && tokens.slice(0, index).join("").slice(last[1]).trim() === "")
            last[1] = at + token.length;
          else
            words.push([at, at + token.length]);
        }

        at += token.length;
      });

      result.push({ added: false, words });
    }

    start = end;
  }

  return result;
}

async function highlightFine(text: string, refined: { added: boolean; words: [number, number][] }[]) {
  const html = await codeToHtml(text, {
    lang: "csharp",
    themes,
    defaultColor: false,
    decorations: refined.flatMap((line, index) => line.words.map(([from, to]) => ({
      start: { line: index, character: from },
      end: { line: index, character: to },
      properties: { class: "word" }
    }))),
    transformers: [{
      line(node, line) {
        if (refined[line - 1]?.added)
          this.addClassToHast(node, "added");
      }
    }]
  });

  return html.match(/<code>([\s\S]*)<\/code>/)![1];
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

/* a step's notes as lines: `from` is looked up among the added lines after the previous note, `to` below `from` */
function resolveNotes(title: string, text: string, lines: string[], kinds: LineKind[], main: { from: number; to: number }): Note[] {
  const sources = notes[title];

  if (!sources)
    return [{ ...main, text }];

  const runs = changeRuns(lines, kinds);
  let after = 0;

  return sources.map(note => {
    const find = (snippet: string, start: number) => {
      const index = lines.findIndex((line, i) => i >= start && kinds[i] === "added" && line.includes(snippet));

      if (index < 0)
        throw new Error(`steps.data.ts: "${title}" has no added line with ${JSON.stringify(snippet)}`);

      return index + 1;
    };

    const runOf = (line: number) => runs.find(run => run.from <= line && line <= run.to)!;
    const first = find(note.from, after);
    const last = note.to ? find(note.to, first) : first;
    const from = runOf(first).from, to = runOf(last).to;
    after = to;
    return { from, to, text: note.text ?? text, sample: note.sample };
  });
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

    /* the steps that show the same page as this one: back to the last step that changed it, "8, 9 & 10" */
    const pageSteps = (index: number) => {
      let first = index;
      while (first > 0 && meta[first].samePage)
        first--;
      const numbers = Array.from({ length: index - first + 1 }, (_, i) => first + i + 1);
      return numbers.length > 1 ? `${numbers.slice(0, -1).join(", ")} & ${numbers[numbers.length - 1]}` : String(numbers[0]);
    };

    for (const [index, code] of sources.entries()) {
      const number = index + 1;
      const before = index ? sources[index - 1].split("\n") : [];
      const lines = code.split("\n");
      const diff = diffLines(before, lines);
      const shown = diff.filter(line => line.kind !== "removed");
      const kinds = shown.map(line => line.kind === "added" && !isBlank(line.text) && index ? "added" : "same") as LineKind[];
      const short = index ? hunks(diff) : lines.map(text => ({ kind: "same" as LineKind, text }));
      const refined = index ? refineLines(diff) : shown.map(() => ({ added: false, words: [] as [number, number][] }));

      /* option 2 points its bubbles at the new lines only; a step that only edits lines points at the edited ones */
      const fine = refined.map(line => line.added ? "added" : "same") as LineKind[];
      const pointKinds = fine.includes("added") ? fine : kinds;
      /* a note may point at an edited line as well as at a new one */
      const marked = index ? refined.map(line => line.added || line.words.length ? "added" : "same") as LineKind[] : kinds;
      const m = meta[index];

      steps.push({
        number,
        id: `step-${number}`,
        chapter: m.chapter,
        title: m.title,
        text: m.text,
        code,
        html: await highlight(code, kinds),
        fineHtml: await highlightFine(code, refined),
        lines: lines.length,
        added: diff.filter(line => line.kind === "added" && !isBlank(line.text)).length,
        removed: diff.filter(line => line.kind === "removed" && !isBlank(line.text)).length,
        diffHtml: await highlight(short.map(line => line.text).join("\n"), short.map(line => line.kind)),
        firstChange: Math.max(1, kinds.indexOf("added") + 1),
        mainChange: mainChange(shown.map(line => line.text), pointKinds),
        changes: changeRuns(shown.map(line => line.text), kinds).filter(run => !run.usings).map(({ from, to }) => ({ from, to })),
        notes: resolveNotes(m.title, m.text, shown.map(line => line.text), marked, mainChange(shown.map(line => line.text), pointKinds)),
        folds: index ? folds(shown.map(line => line.text), kinds) : [],
        pages: m.samePage ? steps[index - 1].pages : Array.from({ length: m.pages }, (_, page) => `/getting-started/steps/step-${String(number).padStart(2, "0")}-${page}.webp`),
        samePage: !!m.samePage,
        pageSteps: pageSteps(index),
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
