---
outline: false
---

# Acknowledgements

QuestPDF builds on the work of many open-source projects and the people behind them. This page lists them, together with the licenses they are available under.

## Contributors

QuestPDF is a community-driven project. We are truly thankful to [everyone who has helped improve it](https://github.com/QuestPDF/QuestPDF/graphs/contributors), whether by contributing code, offering assistance to others, participating in discussions, or testing.

## Components included in the library

The QuestPDF NuGet package includes the third-party components listed below. Each of them remains subject to its own license.

| Component | Purpose | License |
| --- | --- | --- |
| [Skia](https://skia.org/) | 2D graphics, text layout and PDF output | [BSD 3-Clause](https://github.com/google/skia/blob/main/LICENSE) |
| [qpdf](https://github.com/qpdf/qpdf) | [Document operations](/concepts/document-operations.md) | [Apache 2.0](https://github.com/qpdf/qpdf/blob/main/LICENSE.txt) |
| [HarfBuzz](https://harfbuzz.github.io/) | Text shaping | [MIT (Old MIT)](https://github.com/harfbuzz/harfbuzz/blob/main/COPYING) |
| [FreeType](https://freetype.org/) | Font rendering | [FreeType License](https://freetype.org/license.html) |
| [libgrapheme](https://libs.suckless.org/libgrapheme/) | Unicode text segmentation | [ISC](https://git.suckless.org/libgrapheme/file/LICENSE.html) |
| [Expat](https://libexpat.github.io/) | XML parsing | [MIT](https://github.com/libexpat/libexpat/blob/master/COPYING) |
| [libjpeg-turbo](https://libjpeg-turbo.org/) | JPEG images | [IJG and BSD 3-Clause](https://github.com/libjpeg-turbo/libjpeg-turbo/blob/main/LICENSE.md) |
| [libpng](http://www.libpng.org/pub/png/libpng.html) | PNG images | [PNG Reference Library License 2](https://github.com/pnggroup/libpng/blob/libpng16/LICENSE) |
| [libwebp](https://developers.google.com/speed/webp) | WebP images | [BSD 3-Clause](https://github.com/webmproject/libwebp/blob/main/COPYING) |
| [Wuffs](https://github.com/google/wuffs) | Memory-safe image decoding | [Apache 2.0](https://github.com/google/wuffs/blob/main/LICENSE) |
| [zlib](https://zlib.net/) | Data compression | [zlib](https://zlib.net/zlib_license.html) |
| [Lato](https://www.latofonts.com/) | Default font | [SIL Open Font License 1.1](https://openfontlicense.org/) |

The full license texts and copyright notices are distributed with the library, in the `ExternalDependencyLicenses` folder of the [QuestPDF NuGet package](https://www.nuget.org/packages/QuestPDF). The same folder holds the licenses of two tools used to build the native binaries: [Emscripten SDK](https://github.com/emscripten-core/emsdk) (MIT) and [Ninja](https://ninja-build.org/) (Apache 2.0).

::: tip
If you believe that this list does not include all of QuestPDF's third-party dependencies, please reach out to us at [contact@questpdf.com](mailto:contact@questpdf.com). We will update it as quickly as possible.
:::

## Documentation website

| Project | Purpose | License |
| --- | --- | --- |
| [VitePress](https://vitepress.dev/) | Static site generator | [MIT](https://github.com/vuejs/vitepress/blob/main/LICENSE) |
| [Vue](https://vuejs.org/) | Interactive components | [MIT](https://github.com/vuejs/core/blob/main/LICENSE) |
| [Shiki](https://shiki.style/) | Code highlighting | [MIT](https://github.com/shikijs/shiki/blob/main/LICENSE) |
| [Inter](https://rsms.me/inter/) | Typeface | [SIL Open Font License 1.1](https://github.com/rsms/inter/blob/master/LICENSE.txt) |
| [Font Awesome](https://fontawesome.com/) | Icons | [Font Awesome Pro License](https://fontawesome.com/license) |

## Tests and examples

These projects are not part of the QuestPDF package. They are used by the library's tests and by the code examples in this documentation.

| Project | Purpose | License |
| --- | --- | --- |
| [NUnit](https://nunit.org/) | Test framework | [MIT](https://github.com/nunit/nunit/blob/main/LICENSE.txt) |
| [BenchmarkDotNet](https://benchmarkdotnet.org/) | Performance benchmarks | [MIT](https://github.com/dotnet/BenchmarkDotNet/blob/master/LICENSE.md) |
| [SkiaSharp](https://github.com/mono/SkiaSharp) | Tests and [SkiaSharp integration](/api-reference/skiasharp-integration.md) examples | [MIT](https://github.com/mono/SkiaSharp/blob/main/LICENSE.md) |
| [ScottPlot](https://scottplot.net/) | [Charts](/api-reference/charts.md) examples | [MIT](https://github.com/ScottPlot/ScottPlot/blob/main/LICENSE) |
| [ZXing.Net](https://github.com/micjahn/ZXing.Net) | [Barcodes](/api-reference/barcodes.md) examples | [Apache 2.0](https://github.com/micjahn/ZXing.Net/blob/master/COPYING) |
| [.NET](https://dotnet.microsoft.com/) | Platform and tooling | [MIT](https://github.com/dotnet/runtime/blob/main/LICENSE.TXT) |
