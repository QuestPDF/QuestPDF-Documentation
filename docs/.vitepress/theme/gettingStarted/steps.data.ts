import { defineLoader } from "vitepress";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { diffLines, newCodeOnly, oldThenNew, type Row } from "./codeChanges";
import { invoiceJsonHtml, outlineHtml, shellHtml, wholeHtml, type Annotations } from "./codeHtml";

/* The Getting started tutorial, point by point, as the page shows it. */

/* one numbered point */
export interface Point {
  title: string;
  text?: string[];        // prose under the title, one paragraph each
  links?: { label: string; href: string; download?: string }[]; // download: the name to save the file under
  code: string;           // what Copy takes
  html: string;           // the code as the point shows it
  wholeHtml?: string;     // the whole program, for Expand
  pages: string[];        // the rendered pages beside the point
  focusPage: number;      // the page the preview opens on: the first changed one, or -1 to keep the page in view
  marks: (Mark | null)[]; // per page, the part the step changed (marks.json); none when the page did not change
}

/* what to point at on a page, in fractions of its width and height: a box to frame, or numbered rings for a step
   that introduces several parts at once. A box is the layout area of what the step added, paddings and the room an
   alignment leaves included, measured on the rendering rather than read from the ink */
export interface Mark {
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  badges?: { label: string; x: number; y: number }[];
}

declare const data: Point[];
export { data };

/* What a point shows, one of:
   - `commands`: shell commands (the setup, the Companion App), with # lines for what to do by hand;
   - `program`: a step of the program, ./steps/<program>.cs. The steps lead to the finished project the page links
     to, github.com/QuestPDF/QuestPDF-ExampleInvoice: the last one is its Program.cs but for the call that produces
     the PDF (`toPdf`), and invoice.json is its invoice.json, so change both together. Up to 11 a step is also the
     video tutorial's saved state of that number (QuestPDF/CodeAnimationPlayer, snapshots/invoice) byte for byte.
     Its rendered pages are public/getting-started/steps/step-<program>-<page>.webp (QuestPDF GenerateImages at
     144 DPI, flattened onto white, WebP quality 50); a step without images keeps the pages before it;
   - `licenseNote`: the program so far, with this line under its licence line;
   - `dataFile`: a file the next step reads.

   A step marks its changes as new code on a grey block. `showsOldCode` keeps the code it replaced, in red above the
   new code in green: only where the old code next to the new tells the story. `focus` paints the few lines that need
   the reader's eye light blue: a line inside a bigger change, never one the grey block already singles out.

   A step's explanation is the `comments` in its code. They exist only in the folded view of that step: Copy and the
   whole file stay the program itself. Style: plain, friendly sentences that teach how an element behaves in general
   ("a Row divides the horizontal space among its children") or how to use it ("use weights to make the items smaller
   or bigger"), not this step's numbers or edge cases. Keep gotchas that prevent real errors (C# rules, .NET versions,
   culture). Never what the step did ("now", "too"). Lower case first, unless it is a name from the code. One or two
   lines; a line that would run past the pane fails the build. */
interface Entry extends Annotations {
  text?: string[];
  links?: Point["links"];
  commands?: string[];
  program?: string;
  showsOldCode?: true;
  licenseNote?: string;
  dataFile?: string;
}

const tutorial: Entry[] = [
  {
    title: "Set up the project",
    commands: [
      "# create a fresh, empty dotnet project",
      "dotnet new console -n SampleInvoice",
      "cd SampleInvoice",
      "",
      "# install the QuestPDF NuGet package via the command-line tool,",
      "# or via your IDE's NuGet package manager",
      "dotnet add package QuestPDF"
    ]
  },
  {
    title: "Hello, QuestPDF!",
    program: "01",
    comments: [
      { at: "Document", above: ["Page(…) describes properties of many pages:", "size, margins, background, watermark, header, footer and more.", "page content can continue on as many pages as it needs"] },
      { at: "page.Margin(", above: ["use points to describe lengths (1 inch = 72 points),", "or other human-readable units (like centimetres)"] },
      { at: ".GeneratePdfAndShow(", above: ['start the project with "dotnet run":', "GeneratePdfAndShow() opens the PDF in your default viewer;", 'use GeneratePdf("invoice.pdf") to save it to a file instead'] }
    ]
  },
  {
    title: "Position and style the text",
    program: "02",
    comments: [
      { at: '.Text("Hello, QuestPDF!")' },
      { at: ".FontSize(32)", above: ["Text(…) returns a style descriptor:", "use it to modify the text's look and feel"] }
    ]
  },
  {
    title: "Choose a license",
    text: [
      "QuestPDF is free for individuals, companies with less than $1M in annual gross revenue, open-source projects, qualifying charities and academic institutions. Larger companies, the public sector and publicly traded companies need a paid license.",
      "Setting the license takes one line of code: there is no key to enter and no account to create. The Evaluation license is enough for this tutorial; before you go to production, change it to the one that applies to you."
    ],
    links: [{ label: "Compare licenses", href: "/pricing.html" }, { label: "License FAQ", href: "/pricing.html#faq" }],
    licenseNote: "// Community, Professional or Enterprise"
  },
  {
    title: "Preview changes live (optional)",
    text: ["The Companion App shows your document next to the code and refreshes it each time you save, so you do not have to run the project and open a new PDF after every step. You can also skip it and keep using dotnet run."],
    links: [{ label: "Get the Companion App", href: "/companion.html" }],
    commands: [
      "# in Program.cs, add: using QuestPDF.Companion;",
      "# and replace GeneratePdfAndShow() with ShowInCompanion()",
      "",
      "# then start the project with hot reload",
      "dotnet watch"
    ]
  },
  {
    title: "Divide the page into header, content and footer",
    program: "03",
    comments: [
      { at: "page.Header()", above: ["the header repeats at the top of every page"] },
      { at: "page.Content()", above: ["the content fills the space in between", "and flows onto new pages when needed"] },
      { at: "page.Footer()", above: ["the footer repeats at the bottom of every page"] }
    ]
  },
  {
    title: "Place elements side by side",
    program: "04",
    comments: [
      { at: "page.Header().Row(row =>", above: ["a Row divides the horizontal space among its children"] },
      { at: "row.RelativeItem().Background", above: ["RelativeItems divide the space proportionally among themselves"], wide: true },
      { at: "row.RelativeItem(2)", above: ["use weights to make the items smaller or bigger"] }
    ]
  },
  {
    title: "Mix fixed and flexible widths",
    program: "05",
    focus: ["row.ConstantItem(150)"],
    comments: [
      { at: "row.RelativeItem(2)", above: ["all Row items take the height of the tallest one"] },
      { at: "row.ConstantItem(150)", above: ["a ConstantItem has a fixed width;", "RelativeItems share the space that is left"] }
    ]
  },
  {
    title: "Add the logo",
    text: ["Save the sample logo, or an image of your own, as logo.webp next to Program.cs."],
    links: [{ label: "Download logo.webp", href: "/logo.webp", download: "logo.webp" }],
    program: "06",
    comments: [
      { at: "row.AutoItem()", above: ["an AutoItem is as wide as its content", "", "by default, an Image keeps its proportions", "", "use any JPEG, PNG, BMP or WebP file;", "the path is relative to the working directory"] }
    ]
  },
  {
    title: "Show the invoice number and dates",
    program: "07",
    comments: [
      { at: "row.RelativeItem().Column(column =>", above: ["a Column stacks its children vertically"] },
      { at: ".Text(text =>", above: ["use spans to style each part of the text"] }
    ]
  },
  {
    title: "Add space around the content",
    program: "08",
    comments: [
      { at: "page.Content()", above: ["Padding(…) adds space around everything after it;", "the background comes later, so the grey stays inside;", "swap the two calls and the grey covers the padding"] }
    ]
  },
  {
    title: "Show page numbers in the footer",
    program: "09",
    comments: [
      { at: "page.Footer()", above: ["page numbers are special spans: QuestPDF fills in", "their values when each page is rendered"] }
    ]
  },
  {
    title: "Extract the header to a method",
    program: "10",
    focus: ["page.Header().Element(ComposeHeader)"],
    comments: [
      { at: "page.Header().Element(ComposeHeader)", above: ["use Element(…) to extract content to a separate method", "and keep your code organized"] },
      { at: "void ComposeHeader(", above: ["a method receives a container and fills it with content"] }
    ]
  },
  {
    title: "Give every section its own method",
    program: "11",
    comments: [
      { at: "void ComposeContent(", above: ["divide your document into logical sections,", "one method each: the layout stays easy to read and change"] }
    ]
  },
  {
    title: "Define the table columns and header",
    program: "12",
    comments: [
      { at: "table.ColumnsDefinition(", above: ["every table requires a list of columns and their widths"] },
      { at: "table.Header(header =>", above: ["if the table spans multiple pages,", "its header and footer are repeated on every page"] },
      { at: "static IContainer HeaderCellStyle(", above: ["use a method to reuse a style across cells;", "it returns the container, so the chain continues"] }
    ]
  },
  {
    title: "Fill the table with rows",
    program: "13",
    comments: [
      { at: "var product = Placeholders.Label();", above: ["use the Placeholders class to prototype with random", "labels, sentences, paragraphs, numbers, images, etc."] },
      { at: "table.Cell().Element(CellStyle).Text(i);", above: ["there is no row element: cells are placed one by one", "and start a new row when all columns are filled"] }
    ]
  },
  {
    title: "Add the invoice data",
    text: ["So far, the invoice shows placeholders. To fill it with realistic content, save the sample data below as invoice.json, next to Program.cs. The next step loads it."],
    dataFile: "invoice.json"
  },
  {
    title: "Load the invoice from JSON",
    program: "14",
    comments: [
      { at: "var invoice", above: ["QuestPDF works with any C# objects: here they come from", "a JSON file, in your application likely from a database"] },
      { at: "record Invoice(", above: ["each record mirrors one object in invoice.json"] }
    ]
  },
  {
    title: "Use the real data",
    program: "15",
    showsOldCode: true,
    comments: [
      { at: "foreach (var (index, product)", above: ["Index() pairs each item with its position (.NET 9+)"] }
    ]
  },
  {
    title: "Show details on the first page only",
    program: "16",
    comments: [
      { at: ".ShowOnce()", above: ["ShowOnce() hides content after the first page;", "it is declared before PaddingTop(…) here,", "so the padding disappears on later pages too"] },
      { at: "row.AutoItem().ShowOnce()", above: ["hidden elements take no space: the header gets shorter", "and the content gets more room on later pages"] }
    ]
  },
  { title: "Add a grand total", program: "17" },
  {
    title: "Add the seller and customer addresses",
    program: "18",
    comments: [
      { at: "row.Spacing(50);", above: ["use Spacing(…) to add equal gaps between items"] },
      { at: "row.RelativeItem().Element(c =>", above: ["use a lambda in Element(…) to call a method", "that needs extra arguments"] },
      { at: "column.Item().Height(30);", above: ["an empty item with a height works as a spacer"] },
      { at: "static void ComposeAddress(", above: ["add parameters to pass data in and make a method reusable"] },
      { at: ".PaddingBottom(3)", above: ["order matters: the first padding adds space below", "the line, the second between the line and the text"] }
    ]
  },
  {
    title: "Conditionally show the comments card",
    program: "20",
    focus: [".ShowIf("],
    comments: [
      { at: "column.Item()", above: ["ShowIf(…) takes a condition: when it is false,", "the content is skipped and takes no space"] },
      { at: ".PreventPageBreak()", above: ["PreventPageBreak() keeps content in one piece:", "when it does not fit, it moves to the next page"] }
    ]
  },
  {
    title: "Place the payment box at the bottom",
    program: "21",
    focus: [".ExtendVertical()", ".AlignBottom()"],
    comments: [
      { at: "column.Item()", above: ["ExtendVertical() fills the rest of the page,", "so AlignBottom() can push the box to the bottom"] },
      { at: ".Hyperlink(", above: ["everything after Hyperlink(…) is clickable"] }
    ]
  }
];

const pathOf = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const read = (relative: string) => readFileSync(pathOf(relative), "utf8").replace(/\r\n/g, "\n").trimEnd();

const publicDirectory = "../../../public";
const images = readdirSync(pathOf(`${publicDirectory}/getting-started/steps`)).sort();
const pagesOf = (program: string) => images.filter(name => name.startsWith(`step-${program}-`)).map(name => `/getting-started/steps/${name}`);
const sameImage = (a: string, b: string) => readFileSync(pathOf(publicDirectory + a)).equals(readFileSync(pathOf(publicDirectory + b)));

/* the step files preview in the Companion App, as the video does; the tutorial opens the PDF from the first step */
const toPdf = (code: string) => code.replace(/^using QuestPDF\.Companion;\n/m, "").replace(".ShowInCompanion();", ".GeneratePdfAndShow();");

type Listing = Pick<Point, "code" | "html" | "wholeHtml">;

async function listing(entry: Entry, before: string, after: string): Promise<Listing> {
  /* the first program is new as a whole: nothing to mark, fold or expand */
  if (!before)
    return { code: after, html: await outlineHtml(entry, after.split("\n").map((text): Row => ({ kind: "same", text })), false) };

  /* a comment at the end of a line shows only in the step that adds the line; Copy keeps the program as it is */
  const rows = diffLines(before.split("\n"), after.split("\n"))
    .map(row => row.kind === "same" ? { ...row, text: row.text.replace(/\s+\/\/ .*$/, "") } : row);
  const marked = entry.showsOldCode ? oldThenNew(rows) : newCodeOnly(rows);

  return { code: after, html: await outlineHtml(entry, marked, true), wholeHtml: await wholeHtml(entry, marked) };
}

export default defineLoader({
  watch: ["./steps/*.cs", "./*.json"],
  async load(): Promise<Point[]> {
    const marks: Record<string, Mark> = JSON.parse(read("./marks.json"));
    const points: Point[] = [];
    let program = "";          // the program as the last step left it
    let pages: string[] = [];  // and its rendered pages

    for (const entry of tutorial) {
      /* a point that is no step keeps the pages of the step before it */
      let preview: Pick<Point, "pages" | "focusPage" | "marks"> = { pages, focusPage: -1, marks: [] };
      let code: Listing;

      if (entry.commands) {
        /* Copy takes the commands without the comment lines: zsh does not take # lines typed in */
        code = { code: entry.commands.filter(line => line && !line.startsWith("#")).join("\n"), html: await shellHtml(entry.commands.join("\n")) };
      } else if (entry.dataFile) {
        const json = read(`./${entry.dataFile}`);
        code = { code: json, html: await invoiceJsonHtml(json) };
      } else if (entry.licenseNote) {
        code = await listing(entry, program, program.replace(/^QuestPDF\.Settings\.License.*$/m, line => `${line}\n${entry.licenseNote}`));
      } else {
        const next = toPdf(read(`./steps/${entry.program}.cs`).replace(/[ \t]+$/gm, ""));
        const own = pagesOf(entry.program!);
        const shown = own.length ? own : pages;

        code = await listing(entry, program, next);
        preview = {
          pages: shown,
          focusPage: shown.findIndex((url, page) => !pages[page] || !sameImage(url, pages[page])),
          marks: own.map(url => marks[url] ?? null)
        };
        program = next;
        pages = shown;
      }

      points.push({ title: entry.title, text: entry.text, links: entry.links, ...code, ...preview });
    }

    /* the setup comes before any page exists: it shows the finished invoice */
    Object.assign(points[0], { pages, focusPage: 0 });
    return points;
  }
});
