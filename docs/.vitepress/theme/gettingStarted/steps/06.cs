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
            row.RelativeItem().Background(Colors.Red.Accent1);
            
            row.AutoItem().Height(50).Image("logo.webp");
        });
        
        page.Content().Background(Colors.Grey.Lighten3);
        
        page.Footer().Background(Colors.Grey.Lighten2).Height(50);
    }))
    .ShowInCompanion();
