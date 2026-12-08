using QuestPDF.Companion;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

QuestPDF.Settings.License = LicenseType.Evaluation;

Document
    .Create(container => container.Page(page =>
    {
        page.Margin(2, Unit.Centimetre);
        
        page.Header().Row(row =>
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
        
        page.Content()
            .PaddingVertical(30)
            .Background(Colors.Grey.Lighten3);
        
        page.Footer().AlignCenter().Text(text =>
        {
            text.CurrentPageNumber();
            text.Span(" / ");
            text.TotalPages();
        });
    }))
    .ShowInCompanion();
