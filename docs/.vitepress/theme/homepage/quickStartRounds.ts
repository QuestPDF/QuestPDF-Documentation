import type { Edit, Round } from "./sessionBuilder.ts";

/* The requests of the homepage's coding session and the lines each one changes in codeExamples/Invoice.cs. The session
   plays them (quickStart.data.ts), and codeExamples/render/render.mjs compiles them and renders the pages: run it again
   whenever a request's code changes. */

const edit = (after: string, add: string, remove = 0): Edit =>
  ({ after, remove, add: add.replace(/^\n/, "").split("\n") });

/* the method the window shows while the session does not play: the finished document from its start */
export const opening = "void ComposeDocument(IDocumentContainer document)";

export const rounds: Round[] = [
  {
    prompt: "Add our logo and brand colors to the header.",
    unfold: "void ComposeHeader(IContainer container)",
    edits: [
      edit("void ComposeHeader(IContainer container)\n{\n    container", `
        .BackgroundLinearGradient(20, [Brand, BrandDark])
        .CornerRadius(12)
        .DefaultTextStyle(x => x.FontColor(Colors.White))`),
      edit("            row.Spacing(16);", `
            row.ConstantItem(40).AlignMiddle()
                .Svg("logo.svg");`)
    ]
  },
  {
    prompt: "Include item details below each product name.",
    unfold: "void ComposeItems(IContainer container)",
    edits: [
      edit("            table.Cell().Element(Cell)", `
            table.Cell().Element(Cell).Text(text =>
            {
                text.Line(item.Name).FontColor(Ink).SemiBold();
                text.Span(item.Details);
            });`, 2)
    ]
  },
  {
    prompt: "Add an icon to each line item.",
    unfold: "void ComposeItems(IContainer container)",
    edits: [
      edit("        table.ColumnsDefinition(columns =>\n        {", `
            columns.ConstantColumn(56);`),
      edit("            header.Cell().Element(Cell).Text(\"Description\");", `
            header.Cell().ColumnSpan(2)
                .Element(Cell).Text("Description");`, 1),
      edit("        foreach (var item in Model.Items)\n        {", `
            table.Cell().Element(Cell).Width(40)
                .Background(BrandLight).CornerRadius(8)
                .Padding(10).Svg(item.Icon);`)
    ]
  },
  {
    prompt: "Highlight the total and add a Pay now button.",
    unfold: "void ComposeTotal(IContainer container)",
    edits: [
      edit("void ComposeTotal(IContainer container)\n{\n    container", `
        .Background(BrandLight).CornerRadius(12)`),
      edit("        .Text(text =>", `
        .Row(row =>`, 1),
      edit("            text.Line($\"Total due {Model.Due:MMMM d, yyyy}\");", `
            row.RelativeItem().Text(text =>
            {
                text.Line($"Total due {Model.Due:MMMM d, yyyy}");
                text.Span(Model.Total).FontSize(34).SemiBold();
            });

            row.AutoItem().AlignMiddle()
                .Hyperlink(Model.PaymentLink)
                .Background(Brand).CornerRadius(22)
                .PaddingHorizontal(28).PaddingVertical(13)
                .Text("Pay now").FontColor(Colors.White).SemiBold();`, 2)
    ]
  }
];
