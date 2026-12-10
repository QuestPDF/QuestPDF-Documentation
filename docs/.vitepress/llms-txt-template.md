# QuestPDF

> QuestPDF is a C# library for generating PDF documents such as invoices, reports and data exports. Documents are written in C# with a fluent API, not in HTML.
> You compose layouts from elements like text, images, SVG, tables and grids, and the layout engine splits the content across pages, including headers, footers and page numbers. Barcodes are added by integrating ZXing.Net.
> Output can comply with PDF/A, PDF/UA and ZUGFeRD/Factur-X. Existing PDFs can be merged, overlaid, encrypted and given attachments. Runs on Windows, Linux and macOS, including Docker and cloud hosting. The Companion App previews documents with hot reload.

Install with `dotnet add package QuestPDF`. Start with [Getting started](https://www.questpdf.com/getting-started.html), a step-by-step invoice tutorial.

## License configuration

Configuring the license takes one line of code, added to the application's startup code so it runs before the first PDF is generated. Choose the license that applies to the organization ([License configuration](https://www.questpdf.com/license/configuration.html)):

- `QuestPDF.Settings.License = LicenseType.Evaluation;`: try every feature for up to 60 days before choosing a license; for internal testing, technical review and proofs of concept, not in production.
- `QuestPDF.Settings.License = LicenseType.Community;`: free for individuals, businesses under $1M in annual revenue, qualifying charities, academic institutions and open-source projects; self-certified, with no registration and no time limit. Exact eligibility is in the License Selection Guide.
- `QuestPDF.Settings.License = LicenseType.Professional;` or `QuestPDF.Settings.License = LicenseType.Enterprise;`: the license the organization purchased, as named in the license details emailed after purchase; both cover unlimited developers, projects, servers and deployments.

There is no license key, license file or activation. The library makes no network calls and works offline and air-gapped, needs no software beyond the NuGet package, and never blocks builds or deployments.

## About

- [Pricing](https://www.questpdf.com/pricing.html)
- [License configuration](https://www.questpdf.com/license/configuration.html): Setting the license in code
- [License Selection Guide](https://www.questpdf.com/license/guide.html): Choosing a license
- [LICENSE.md](https://github.com/QuestPDF/QuestPDF/blob/main/LICENSE.md): Binding license terms
- [Features Overview](https://www.questpdf.com/features-overview.html): What QuestPDF can do
- [Security Policy](https://www.questpdf.com/security-policy.html)
- [Privacy Policy](https://www.questpdf.com/privacy-policy.html)
- [Terms of Service](https://www.questpdf.com/terms-of-service.html)
- [llms-full.txt](https://www.questpdf.com/llms-full.txt): Everything in one file

## Table of Contents

{toc}
