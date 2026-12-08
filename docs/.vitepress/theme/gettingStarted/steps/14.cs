using System.Globalization;
using System.Text.Json;
using QuestPDF.Companion;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

QuestPDF.Settings.License = LicenseType.Evaluation;

CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("en-US");

var invoice = JsonSerializer.Deserialize<Invoice>(
    File.ReadAllText("invoice.json"),
    new JsonSerializerOptions { PropertyNameCaseInsensitive = true })!;

Document
    .Create(container => container.Page(page =>
    {
        page.Margin(2, Unit.Centimetre);
        
        page.Header().Element(ComposeHeader);
        
        page.Content().PaddingVertical(30).Element(ComposeContent);
        
        page.Footer().AlignCenter().Text(text =>
        {
            text.CurrentPageNumber();
            text.Span(" / ");
            text.TotalPages();
        });
    }))
    .ShowInCompanion();
    
void ComposeHeader(IContainer container)
{
    container.Row(row =>
    {
        row.RelativeItem().Column(column =>
        {
            column.Item()
                .Text("Invoice #1234")
                .FontSize(20)
                .Bold()
                .FontColor(Colors.Blue.Darken1);

            column.Item()
                .Text(text =>
                {
                    text.Span("Issue date: ").Bold();
                    text.Span("20.06.26");
                });

            column.Item()
                .Text(text =>
                {
                    text.Span("Due date: ").Bold();
                    text.Span("20.07.26");
                });
        });

        row.AutoItem().Height(50).Image("logo.webp");
    });
}

void ComposeContent(IContainer container)
{
    container.Element(ComposeTable);
}

void ComposeTable(IContainer container)
{
    container.Table(table =>
    {
        table.ColumnsDefinition(columns =>
        {
            columns.ConstantColumn(30);
            columns.RelativeColumn(3);
            columns.RelativeColumn();
            columns.RelativeColumn();
            columns.RelativeColumn();
        });
        
        table.Header(header =>
        {
            header.Cell().Element(CellStyle).Text("#");
            header.Cell().Element(CellStyle).PaddingBottom(5).Text("Product");
            header.Cell().Element(CellStyle).AlignRight().Text("Unit price");
            header.Cell().Element(CellStyle).AlignRight().Text("Quantity");
            header.Cell().Element(CellStyle).AlignRight().Text("Total");
            
            static IContainer CellStyle(IContainer container) => container
                .DefaultTextStyle(x => x.Bold())
                .BorderBottom(1)
                .BorderColor(Colors.Black)
                .PaddingVertical(5);
        });
        
        foreach (var i in Enumerable.Range(1, 10))
        {
            var product = Placeholders.Label();
            var unitPrice = Random.Shared.Next(10, 100);
            var quantity = Random.Shared.Next(1, 10);
            
            table.Cell().Element(CellStyle).Text(i);
            table.Cell().Element(CellStyle).Text(product);
            table.Cell().Element(CellStyle).AlignRight().Text($"${unitPrice:N2}");
            table.Cell().Element(CellStyle).AlignRight().Text($"{quantity}");
            table.Cell().Element(CellStyle).AlignRight().Text($"${unitPrice * quantity:N2}");
            
            static IContainer CellStyle(IContainer container)
                => container.BorderBottom(1).BorderColor(Colors.Grey.Lighten2).PaddingVertical(5);
        }
    });
}

record Invoice(
    string InvoiceNumber,
    DateOnly IssueDate,
    DateOnly DueDate,
    Company Seller,
    Company Customer,
    string? Comments,
    List<Product> Products);

record Company(string Name, string Street, string CityState, string TaxId);

record Product(string Name, decimal UnitPrice, int Quantity);
