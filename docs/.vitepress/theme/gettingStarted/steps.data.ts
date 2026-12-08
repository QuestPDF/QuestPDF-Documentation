import { defineLoader } from "vitepress";
import { readFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { createHash } from "node:crypto";
import { codeToHtml } from "shiki";

/* PROTOTYPE (Getting started merge): the invoice tutorial as 22 compiling checkpoints, taken from the
   CodeAnimationPlayer scene (snapshots/invoice), one Program.cs per step in ./steps. Every step carries the whole
   file, the lines it adds, a short diff and its rendered pages (public/getting-started/steps). */

export type LineKind = "same" | "added" | "removed" | "gap" | "changed"; // "changed": new code shown without its diff (option 5)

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
  outlineHtml: string;   // the whole diff by its structure: changed parts open, the rest folded behind { … } pills (option 5)
  wholeHtml: string;     // the whole file after the step, marked as outlineHtml, without comments (option 5's Expand)
  pdfCode: string;       // the whole file as option 5 has it: GeneratePdf from the first step, no Companion using (option 5's Copy)
  pdfFirstChange: number; // firstChange in pdfCode (option 5's Expand)
  pdfPages: string[];    // the pages beside the step in option 5: those of the step its code is taken from
  pdfSkipped: boolean;   // option 5 leaves the step out: there it changes nothing
  files: { name: string; code: string; html: string }[]; // other files the step brings in, each shown as a point of its own before it (option 5)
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

/* option 5's points beyond the steps: the setup commands and the licence */
export interface Command {
  title: string;
  code: string;          // the commands alone, for Copy
  html: string;          // a comment line, then the commands
}

export interface Extra {
  title: string;
  code: string;
  outlineHtml: string;
  wholeHtml: string;
  firstChange: number;
}

declare const data: { steps: Step[]; chapters: Chapter[]; setup: Command[]; license: Extra };
export { data };

const chapters: Omit<Chapter, "steps">[] = [
  { id: "first-page", title: "Your first page", lead: "One file, one page, live in the Companion App." },
  { id: "layout", title: "Page layout", lead: "Header, content and footer, and how space is divided." },
  { id: "table", title: "The products table", lead: "Columns, rows and a reusable cell style." },
  { id: "data", title: "Real data", lead: "Load the invoice from JSON and let it run across pages." },
  { id: "details", title: "Finishing touches", lead: "Addresses, a comments card and a payment box." }
];

const meta: { chapter: string; title: string; text: string; pages: number; samePage?: boolean }[] = [
  { chapter: "first-page", title: "Hello, QuestPDF!", pages: 1,
    text: "A document is one <code>Document.Create</code> call. <code>ShowInCompanion()</code> opens it in the Companion App, and <code>dotnet watch</code> refreshes the preview each time you save." },
  { chapter: "first-page", title: "Position and style the text", pages: 1,
    text: "<code>AlignCenter</code> and <code>AlignMiddle</code> place the text; the text itself takes style modifiers such as <code>Bold</code>, <code>FontColor</code> and <code>Underline</code>." },
  { chapter: "layout", title: "Divide the page into header, content and footer", pages: 1,
    text: "Time to turn the page into an invoice. Replace the title with the three slots of a page: the header (1) and the footer (3) repeat on every page; the content (2) fills the space between them and continues on a new page when it runs out of room. Coloured placeholders show where each one ends." },
  { chapter: "layout", title: "Place elements side by side", pages: 1,
    text: "<code>Row</code> divides the width among its items. <code>RelativeItem</code>s share it by weight: <code>RelativeItem(2)</code> gets twice as much as <code>RelativeItem()</code>." },
  { chapter: "layout", title: "Mix fixed and flexible widths", pages: 1,
    text: "A <code>ConstantItem</code> takes an exact width, here 150 points; the <code>RelativeItem</code>s divide what is left. Every item in a row is as tall as the tallest one." },
  { chapter: "layout", title: "Add the logo", pages: 1,
    text: "<code>Image</code> draws a logo. Use your own: put any image next to <code>Program.cs</code> and mark it in the project file to be copied to the output (<code>CopyToOutputDirectory</code>). An <code>AutoItem</code> takes only the width its content needs: the logo is 50 points high, and its width follows." },
  { chapter: "layout", title: "Show the invoice number and dates", pages: 1,
    text: "<code>Column</code> stacks items vertically. Each date is one <code>Text</code> with two spans: a bold label and the value." },
  { chapter: "layout", title: "Add space around the content", pages: 1,
    text: "Margin pushes the whole page in from its edge. Padding works on the single element it is attached to, here the content slot. Order matters: the padding comes before the background, so the grey starts inside the gap. More on this in step 20." },
  { chapter: "layout", title: "Show page numbers in the footer", pages: 1,
    text: "<code>CurrentPageNumber</code> and <code>TotalPages</code> fill themselves in on every page." },
  { chapter: "layout", title: "Extract the header to a method", pages: 1, samePage: true,
    text: "A fluent chain is plain C#, so a section can live in its own method. <code>Element(ComposeHeader)</code> keeps the page description short. The page itself stays the same." },
  { chapter: "table", title: "Give every section its own method", pages: 1, samePage: true,
    text: "The content gets the same treatment as the header: <code>ComposeContent</code> calls <code>ComposeTable</code>, which holds the placeholder for now. Each part of the invoice has its own method." },
  { chapter: "table", title: "Define the table columns and header", pages: 1,
    text: "<code>ColumnsDefinition</code> sets a fixed column for the number and relative ones for the rest. The header row repeats when the table breaks across pages." },
  { chapter: "table", title: "Fill the table with rows", pages: 1,
    text: "A <code>foreach</code> adds five cells per product. A small <code>CellStyle</code> method gives every cell the same border and spacing." },
  { chapter: "data", title: "Load the invoice from JSON", pages: 1, samePage: true,
    text: "Records describe the invoice; <code>JsonSerializer</code> reads them from <code>invoice.json</code>. Use your own data: any file that matches the records will do. The page does not use the data yet." },
  { chapter: "data", title: "Use the real data", pages: 3,
    text: "The number, the dates and every product now come from the file. With real data the invoice runs to three pages, and the header repeats on each." },
  { chapter: "data", title: "Show details on the first page only", pages: 3,
    text: "<code>ShowOnce</code> keeps the dates and the logo on the first page only; the invoice number still repeats." },
  { chapter: "data", title: "Add a grand total", pages: 3,
    text: "The content becomes a <code>Column</code>, so the total can sit right under the table." },
  { chapter: "details", title: "Add the seller and customer addresses", pages: 3,
    text: "One <code>ComposeAddress</code> method serves both sides of a row. An empty item with a <code>Height</code> leaves room before the table." },
  { chapter: "details", title: "Conditionally show the comments card", pages: 3,
    text: "<code>ShowIf</code> drops the card when there is no comment. The card looks wrong on purpose: see the next step." },
  { chapter: "details", title: "Order of the chain matters", pages: 3,
    text: "Each method wraps everything after it. With <code>Padding</code> before <code>Background</code>, the border and the grey box were apart; moved to the end, they share one rounded box." },
  { chapter: "details", title: "Place the payment box at the bottom", pages: 3,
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
  "Divide the page into header, content and footer": [{ from: "page.Header()", to: "page.Footer()" }],
  "Place elements side by side": [{ from: "page.Header().Row(", to: "row.RelativeItem(2)" }],
  "Mix fixed and flexible widths": [{
    from: "row.RelativeItem(2)", to: "row.ConstantItem(150)",
    text: "A <code>ConstantItem</code> takes an exact width, here 150 points; the <code>RelativeItem</code>s divide what is left. The blue box is now 50 points high, and the whole row follows: every item is as tall as the tallest one."
  }],
  "Show the invoice number and dates": [{ from: "row.RelativeItem().Column(" }],
  "Show page numbers in the footer": [{ from: "page.Footer().AlignCenter()" }],
  "Position and style the text": [
    { from: ".AlignCenter()", text: "<code>AlignCenter</code> and <code>AlignMiddle</code> place the text in the middle of the page." },
    { from: ".Bold()", text: "<code>Text</code> returns a style descriptor: chain modifiers such as <code>Bold</code>, <code>FontColor</code> and <code>Underline</code>." }
  ],
  "Extract the header to a method": [
    { from: "Element(ComposeHeader)", text: "<code>Element</code> hands the header slot over to a method." },
    { from: "void ComposeHeader", text: "<code>ComposeHeader</code> takes an <code>IContainer</code> and fills it with the same chain as before. The page stays the same." }
  ],
  "Give every section its own method": [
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
  "Show details on the first page only": [
    { from: ".ShowOnce()", to: ".ShowOnce()", text: "<code>ShowOnce</code> keeps the dates on the first page only; the invoice number still repeats." },
    { from: "row.AutoItem().ShowOnce()", text: "The logo shows once, too." }
  ],
  "Add a grand total": [
    { from: ".Column(column =>", text: "The content becomes a <code>Column</code>, so the total can sit right under the table." },
    { from: "void ComposeGrandTotal", text: "<code>ComposeGrandTotal</code> adds up the products and writes the total, aligned right." }
  ],
  "Add the seller and customer addresses": [
    { from: "column.Item().Row(row =>", text: "A row with the seller on the left and the customer on the right. An empty item with a <code>Height</code> leaves room before the table." },
    { from: "static void ComposeAddress", text: "One <code>ComposeAddress</code> method serves both sides." }
  ],
  "Conditionally show the comments card": [
    { from: ".ShowIf(", text: "<code>ShowIf</code> drops the card when there is no comment." },
    { from: "void ComposeComments", text: "The card: border, padding, background and rounded corners. It looks wrong on purpose: see the next step." }
  ],
  "Place the payment box at the bottom": [
    { from: ".ExtendVertical()", text: "<code>ExtendVertical</code> takes the rest of the last page, and <code>AlignBottom</code> pushes the box to its foot." },
    { from: "void ComposePayment", text: "<code>ComposePayment</code> draws the box; <code>Hyperlink</code> makes PAY NOW clickable." },
    { from: "List<Product> Products,", to: "record Payment(", text: "The payment details come from the data, too: add a <code>payment</code> object to your JSON.", sample: paymentSample }
  ]
};

/* PROTOTYPE 5: the step's explanation as comments in its code, in place of a description. They exist only in the
   folded view: Copy and the whole file stay the program itself, and a comment never carries into the next step.
   `at` is a snippet of the line a comment is about, looked up among the shown lines after the previous comment (new
   lines first); `above` goes over that line at its indentation, `beside` at its end, a label where the line stays short.

   Style (owner's rewrites, 2026-12-07): plain, friendly sentences that teach how an element behaves in general ("a
   Row divides the horizontal space among its children") or how to use it ("use weights to make the items smaller
   or bigger"), not this step's numbers ("one third") or edge cases. Keep gotchas that prevent real errors (C# rules,
   .NET versions, culture). Never what the step did ("now", "too"). One or two lines; a line that would run past the
   pane fails the build.

   Empty lines (owner's rules, 2026-12-07): where comments split code into blocks of meaning, an empty line between
   the blocks. A comment `above` brings its own: over it, unless the line before is empty already or opens the block
   (`page.Content()`, `{`). An entry with `at` alone starts a block that has no comment, with the same empty line. The
   line lives as long as its comment: this step's folded view only, never Copy, the whole file or a later step. */
/* `wide` lets a comment run past `commentWidth` (owner asked for this sentence on one line, 2026-12-08) */
type Comment = { at: string; above?: string[]; beside?: string; wide?: boolean };

/* the characters option 5's code pane shows without scrolling at 1280 wide, indentation included
   (measured 2026-12-08: 67 at 1280×800, 73 at 1280×720) */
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
  ],
  "Generate the file": [
    { at: ".GeneratePdf(", above: ["Saves the PDF instead of opening the preview"] }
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

/* PROTOTYPE 5: the step's diff folded by its structure, not by line counts. The file (removed lines included) is read
   as a tree of statements: a statement is its first line, the more indented lines below it, and same-indent lines
   that begin with a bracket (Allman braces, closing parens). A statement with a change opens and its parts are walked
   the same way; an untouched one folds to its first line, so every method, record and slot stays in view at its
   place; one removed whole folds too, in red. Every line stays in the HTML: a pill opens its fold in place. */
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

/* PROTOTYPE 5: how a step marks its changes (the owner's rules of 2026-12-07, for later editions too):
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
  "Place the payment box at the bottom": { focus: [".ExtendVertical()", ".AlignBottom()"] },
  "Generate the file": { story: true }
};

/* a change outside the story loses its removed lines, and its added lines become "changed".
   A told change reads as two blocks (owner, 2026-12-07: "one block of red, and then one block of green"): the old code
   whole, then the new code whole. Changes with only a bracket or a blank line between them are one change, and that
   line shows in both blocks: `foreach (…)`, `{` and the body stay together on each side */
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

/* `notes: false` is the whole file as it is after the step: no comments, no removed lines, the same marks */
async function outlineHtml(title: string, source: Row[], { fold: foldParts, notes = true }: { fold: boolean; notes?: boolean }) {
  const marked = markChanges(title, source);
  const diff = notes ? marked : marked.filter(row => row.kind !== "removed");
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
  const placed = notes ? placeComments(title, diff, shown, comments[title] ?? []) : [];
  const focus = focusLines(title, diff);

  /* the comments highlighted as C#, all at once: one line each, `above` lines at their line's indentation. Every line
     starts lower-case (the owner's style, 2026-12-07): "// a row divides its width…". A first word that is a name
     from the code (AutoItem, Document.Create) or an acronym (IDE) keeps its case; "(1) Repeats" becomes "(1) repeats" */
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

    /* an empty string in `above` is an empty line between two comments of one block (owner, 2026-12-07) */
    for (const text of comment.above ?? [])
      above.set(line, [...above.get(line) ?? [], text ? highlighted[next++].replace('<span class="line">', '<span class="line note">') : '<span class="line note"></span>']);

    /* a label goes inside the line, after two spaces: the line's own tokens, then the comment's */
    if (comment.beside)
      beside.set(line, highlighted[next++].replace(/^<span class="line">|<\/span>$/g, ""));
  }

  /* an empty line between a red block and its green block (owner, 2026-12-07), when either has more than one line of
     code: a single line swapped for another stays a pair */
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

  /* a comment over new code belongs to it (owner, 2026-12-07): the comment lines right above a grey block or a green
     line take its colour, also over the red lines that green line replaces */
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

/* PROTOTYPE 5: invoice.json, the data the tutorial's pages were rendered from (the video project's file, with the
   payment details the last steps show; fields the records do not have yet are skipped when it is read). Shown as a
   point of its own before the step that loads it, the products folded after the first three; Copy takes the whole file. */
async function invoiceFile(path: string) {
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

/* PROTOTYPE 5: a step option 5 does not show on its own (owner, 2026-12-07: the comments card is right from the
   start, the order of its chain is a comment). The step before it, named here, takes its code and its pages */
const toldBy: Record<string, string> = { "Order of the chain matters": "Conditionally show the comments card" };

/* PROTOTYPE 5: option 5 saves the PDF from the first step, GeneratePdf instead of ShowInCompanion and no Companion
   using; the Companion App is a link in the closing card. The pages do not change */
const toPdf = (code: string) => code.replace(/^using QuestPDF\.Companion;\n/m, "").replace(".ShowInCompanion();", '.GeneratePdf("invoice.pdf");');

/* a code comment shows only in the step that adds its line (owner, 2026-12-07): later code blocks drop it from
   unchanged lines. Copy keeps the program as it is */
const commentOnce = (rows: Row[]): Row[] => rows.map(row => row.kind === "same" ? { ...row, text: row.text.replace(/\s+\/\/ .*$/, "") } : row);

/* 1-based, among the lines Expand shows (removed ones left out): the first new line, else 1 */
const firstAdded = (rows: Row[]) => Math.max(1, rows.filter(row => row.kind !== "removed").findIndex(row => row.kind === "added" && !isBlank(row.text)) + 1);

/* a setup point: commands with comment lines; Copy takes the commands alone (zsh does not take # lines typed in) */
async function command(title: string, script: string): Promise<Command> {
  const html = await codeToHtml(script, { lang: "shellscript", themes, defaultColor: false });
  const code = script.split("\n").filter(line => line && !line.startsWith("#")).join("\n");
  return { title, code, html: html.match(/<code>([\s\S]*)<\/code>/)![1] };
}

export default defineLoader({
  watch: ["./steps/*.cs"],
  async load(files): Promise<typeof data> {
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

    /* the step whose code option 5 shows for this one: the next step, when this one tells it too */
    const pdfSource = (index: number) => meta[index + 1] && toldBy[meta[index + 1].title] === meta[index].title ? index + 1 : index;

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

      /* option 5 saves the PDF from the first step, and tells some steps together with the one before them */
      const pdfCode = toPdf(sources[pdfSource(index)]);
      const pdfRows = index ? commentOnce(diffLines(toPdf(sources[pdfSource(index - 1)]).split("\n"), pdfCode.split("\n"))) : pdfCode.split("\n").map(text => ({ kind: "same" as LineKind, text }));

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
        outlineHtml: await outlineHtml(m.title, pdfRows, { fold: index > 0 }),
        wholeHtml: await outlineHtml(m.title, pdfRows, { fold: false, notes: false }),
        pdfCode,
        pdfFirstChange: firstAdded(pdfRows),
        pdfPages: [],
        pdfSkipped: index > 0 && pdfRows.every(row => row.kind === "same"),
        files: m.title === "Load the invoice from JSON" ? [await invoiceFile(resolve(dirname(files[0]), "../invoice.json"))] : [],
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

    steps.forEach((step, index) => step.pdfPages = steps[pdfSource(index)].pages);

    /* option 5's licence point: the program after "Position and style the text", with a comment naming the other
       licence types under its licence line. The point's text describes the licences */
    const extra = async (title: string, code: string, rows: Row[]): Promise<Extra> => ({
      title,
      code,
      outlineHtml: await outlineHtml(title, rows, { fold: true }),
      wholeHtml: await outlineHtml(title, rows, { fold: false, notes: false }),
      firstChange: firstAdded(rows)
    });
    const titled = steps.find(step => step.title === "Position and style the text")!.pdfCode;
    const licenseLine = titled.split("\n").findIndex(text => text.startsWith("QuestPDF.Settings.License"));
    const licenseRows: Row[] = titled.split("\n").flatMap((text, index) => index === licenseLine
      ? [{ kind: "same", text }, { kind: "added", text: "// Community, Professional or Enterprise" }]
      : [{ kind: "same", text }]);
    const license = await extra("Choose a license", licenseRows.map(row => row.text).join("\n"), commentOnce(licenseRows));
    license.firstChange = licenseLine + 1;

    return {
      steps,
      chapters: chapters.map(chapter => ({ ...chapter, steps: steps.filter(step => step.chapter === chapter.id).map(step => step.number) })),
      setup: [
        await command("Set up the project", [
          "# create a fresh, empty dotnet project",
          "dotnet new console -n SampleInvoice",
          "cd SampleInvoice",
          "",
          "# install the QuestPDF NuGet package via the command-line tool,",
          "# or via your IDE's NuGet package manager",
          "dotnet add package QuestPDF"
        ].join("\n"))
      ],
      license
    };
  }
});
