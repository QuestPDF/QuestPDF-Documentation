using QuestPDF.Companion;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

QuestPDF.Settings.License = LicenseType.Evaluation;

Document
    .Create(container => container.Page(page =>
    {
        page.Size(PageSizes.A4); // default
        page.Margin(2, Unit.Centimetre);
        
        page.Content()
            .Text("Hello, QuestPDF!")
            .FontSize(32);
    }))
    .ShowInCompanion();
