void ComposeDocument(IDocumentContainer document)
{
    document.Page(page =>
    {
        page.Size(PageSizes.A4);
        page.Margin(24);

        page.DefaultTextStyle(x => x
            .FontFamily("Inter").FontSize(13).FontColor(Ink)
            .LineHeight(1.4f).LetterSpacing(-0.01f));

        page.Header().Element(ComposeHeader);

        page.Content()
            .PaddingHorizontal(28).PaddingVertical(32)
            .Column(column =>
            {
                column.Spacing(28);

                column.Item().Element(ComposeDetails);
                column.Item().Element(ComposeItems);
                column.Item().Element(ComposeSummary);
            });

        page.Footer().Element(ComposeTotal);
    });
}

void ComposeHeader(IContainer container)
{
    container
        .Padding(28)
        .Row(row =>
        {
            row.Spacing(16);

            row.RelativeItem().AlignMiddle().Text(text =>
            {
                text.Line(Model.Seller).FontSize(19).SemiBold();
                text.Span(Model.SellerAddress);
            });

            row.AutoItem().AlignMiddle().Text(text =>
            {
                text.AlignRight();
                text.Line("Invoice").FontSize(19).SemiBold();
                text.Span(Model.Number);
            });
        });
}

void ComposeDetails(IContainer container)
{
    container.Row(row =>
    {
        row.RelativeItem().Text(text =>
        {
            text.Line("Billed to").FontColor(Muted);
            text.Line(Model.Customer).SemiBold();
            text.Span(Model.CustomerAddress);
        });

        row.ConstantItem(104).Text(text =>
        {
            text.DefaultTextStyle(x => x.FontColor(Muted));
            text.Line("Issued");
            text.Line("Due");
            text.Line("Terms");
            text.Span("PO number");
        });

        row.ConstantItem(96).Text(text =>
        {
            text.AlignRight();
            text.Line($"{Model.Issued:MMM d, yyyy}");
            text.Line($"{Model.Due:MMM d, yyyy}");
            text.Line(Model.PaymentTerms);
            text.Span(Model.PurchaseOrder);
        });
    });
}

void ComposeItems(IContainer container)
{
    container.Table(table =>
    {
        table.ColumnsDefinition(columns =>
        {
            columns.RelativeColumn();
            columns.ConstantColumn(40);
            columns.ConstantColumn(92);
            columns.ConstantColumn(96);
        });

        table.Header(header =>
        {
            header.Cell().Element(Cell).Text("Description");
            header.Cell().Element(Number).Text("Qty");
            header.Cell().Element(Number).Text("Unit price");
            header.Cell().Element(Number).Text("Amount");
        });

        foreach (var item in Model.Items)
        {
            table.Cell().Element(Cell)
                .Text(item.Name).FontColor(Ink).SemiBold();
            table.Cell().Element(Number).Text($"{item.Quantity}");
            table.Cell().Element(Number).Text($"{item.Price:C}");
            table.Cell().Element(Number)
                .Text($"{item.Amount:C}").FontColor(Ink);
        }
    });

    IContainer Cell(IContainer cell) => cell
        .BorderBottom(1).BorderColor(Line)
        .PaddingVertical(11).AlignMiddle()
        .DefaultTextStyle(x => x.FontColor(Muted));

    IContainer Number(IContainer cell) => Cell(cell).AlignRight()
        .DefaultTextStyle(x => x.EnableFontFeature("tnum"));
}

void ComposeSummary(IContainer container)
{
    container.Row(row =>
    {
        row.RelativeItem().Text(text =>
        {
            text.Line("Payment").FontColor(Muted);
            text.Line("ACH or wire transfer");
            text.Span($"Reference {Model.Number}");
        });

        row.ConstantItem(104).Text(text =>
        {
            text.DefaultTextStyle(x => x.FontColor(Muted));
            text.Line("Subtotal");
            text.Span($"Sales tax ({Model.TaxRate:P2})");
        });

        row.ConstantItem(96).Text(text =>
        {
            text.AlignRight();
            text.DefaultTextStyle(x => x.EnableFontFeature("tnum"));
            text.Line($"{Model.Subtotal:C}");
            text.Span($"{Model.Tax:C}");
        });
    });
}

void ComposeTotal(IContainer container)
{
    container
        .Padding(28)
        .Text(text =>
        {
            text.Line($"Total due {Model.Due:MMMM d, yyyy}");
            text.Span(Model.Total).FontSize(34).SemiBold();
        });
}
