using QuestPDF.Companion;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

QuestPDF.Settings.License = LicenseType.Evaluation;

Document
    .Create(container => container.Page(page =>
    {
        page.Margin(2, Unit.Centimetre);
        
        page.Header().Background(Colors.Grey.Lighten1).Height(100);
        
        page.Content().Background(Colors.Grey.Lighten3);
        
        page.Footer().Background(Colors.Grey.Lighten2).Height(50);
    }))
    .ShowInCompanion();
