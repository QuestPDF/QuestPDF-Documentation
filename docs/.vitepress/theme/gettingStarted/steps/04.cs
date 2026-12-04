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
            row.RelativeItem().Background(Colors.Red.Accent1).Height(30);

            row.RelativeItem(2).Background(Colors.Blue.Accent1).Height(30);
        });

        page.Content().Background(Colors.Grey.Lighten3);

        page.Footer().Background(Colors.Grey.Lighten2).Height(50);
    }))
    .ShowInCompanion();
