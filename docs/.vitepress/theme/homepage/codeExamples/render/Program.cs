using System.Globalization;
using System.Reflection;
using QuestPDF.Fluent;
using QuestPDF.Infrastructure;

/* Renders the page of every step class (render.mjs) to <output>/<class name>.png, at twice its size in points. */

QuestPDF.Settings.License = LicenseType.Evaluation;
QuestPDF.Settings.UseSystemFonts = false;
CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("en-US");
Directory.SetCurrentDirectory(AppContext.BaseDirectory);

var output = args[0];

foreach (var type in Assembly.GetExecutingAssembly().GetTypes().Where(x => x.Namespace == "Steps" && !x.IsNested).OrderBy(x => x.Name))
{
    var compose = type.GetMethod("ComposeDocument", BindingFlags.Instance | BindingFlags.NonPublic)!
        .CreateDelegate<Action<IDocumentContainer>>(Activator.CreateInstance(type));

    /* the window shows one page, so more than one is a mistake */
    var page = Document.Create(compose).GenerateImages(new ImageGenerationSettings { RasterDpi = 144 }).Single();
    File.WriteAllBytes(Path.Combine(output, $"{type.Name}.png"), page);
}
