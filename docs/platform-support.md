# Platform support

QuestPDF runs on Windows, Linux and macOS, on modern .NET and on .NET Framework.
It is an in-process library: documents are generated inside your application, without a web browser, an external service or a separate installation.


## Runtimes

| Runtime                     | Supported versions                          |
|-----------------------------|---------------------------------------------|
| **.NET**                    | 5, 6, 7, 8, 9, 10, 11 and newer             |
| **.NET Framework**          | 4.6.2, 4.7, 4.7.1, 4.7.2, 4.8, 4.8.1        |
| **Native AOT and trimming** | applications that target .NET 8 or newer    |


## Operating systems

One NuGet package supports all of the following systems:

| System             | Architectures          | Runtime identifiers                 |
|--------------------|------------------------|-------------------------------------|
| **Windows**        | x64, x86, ARM64        | `win-x64` `win-x86` `win-arm64`     |
| **Linux**          | x64, ARM64             | `linux-x64` `linux-arm64`           |
| **Linux (Alpine)** | x64                    | `linux-musl-x64`                    |
| **macOS**          | Intel, Apple silicon   | `osx-x64` `osx-arm64`               |

::: tip Minimum versions
**Linux** distributions need glibc 2.28 or newer, which Debian 10, Ubuntu 20.04, Red Hat Enterprise Linux 8, Amazon Linux 2023 and their later releases provide. Alpine does not use glibc and is supported on x64 only; on ARM64, choose an image based on Debian or Ubuntu.

**macOS** needs version 12 or newer.
:::

::: info Not supported
Android, iOS, iPadOS, tvOS, watchOS, Mac Catalyst, WebAssembly (including Blazor WebAssembly and WASI), FreeBSD, and 32-bit Linux (on a Raspberry Pi, use a 64-bit operating system).

For mobile and browser clients, generate the document in a backend service, such as a web API, a cloud function or Blazor Server, and deliver the file to the client.
:::


## Hosting and deployment {#hosting}

QuestPDF runs in Docker, on Kubernetes, on Azure, AWS and Google Cloud, on your own servers and in desktop applications. No special configuration is needed.

If you publish for a specific runtime, choose the one the application will run on, not the one you build on:

```bash
# Debian, Ubuntu
dotnet publish -c Release -r linux-x64

# Alpine
dotnet publish -c Release -r linux-musl-x64
```

If your documents use fonts other than the included `Lato`, [deploy the font files](/api-reference/text/font-management.md) with the application. Containers often have no fonts installed.

::: details Troubleshooting: native components fail to load
- **The architectures differ.** This often happens when an application is built on a Mac with Apple silicon (ARM64) and run as x64 in Docker or CI.
- **A system library is missing.** Chiseled and distroless images must include `libstdc++` and `libgcc`. Standard .NET images do.
- **The IIS application pool does not match the build.** Check its "Enable 32-Bit Applications" setting, and build for x64 or x86 in place of Any CPU.
:::


## Security

**Every native file in the package is hardened against memory-corruption attacks, on every supported platform.** We enable protections where the platform and its toolchain make them available, and the build fails if a required one is missing.

| Protection                                       | Platforms   |
|--------------------------------------------------|-------------|
| **Stack canaries**                               | all         |
| **Non-executable memory (DEP / NX)**             | all         |
| **Address space layout randomization (ASLR)**    | all         |
| **Control Flow Guard (CFG)**                     | Windows     |
| **Hardware stack protection (CET) compatibility** | Windows x64 |
| **Read-only relocations (full RELRO)**           | Linux       |

The native files come from two open-source projects: [Skia](https://skia.org/), which renders documents, and [qpdf](https://qpdf.org/), which performs operations on existing PDF files. We build both from source in public pipelines ([Skia build](https://github.com/QuestPDF/QuestPDF.Native.Skia.Build), [qpdf build](https://github.com/QuestPDF/QuestPDF.Native.Qpdf.Build)) and apply security patches as part of our regular update cycle.

To learn more or to report a vulnerability, see the [Security Policy](/security-policy.md).


## Offline and air-gapped environments

QuestPDF works without a network connection. It makes no external API calls, performs no telemetry or data collection, and never sends document content outside your application, as stated in the [Security Policy](/security-policy.md#security-considerations).

Licensing works offline as well: there is no license key, license file, activation or license server. You select the license with [one line of code](/license/configuration.md).


## Parallel generation

Many documents can be generated at the same time, and throughput scales across all CPU cores. This suits batch processing and servers that handle concurrent requests.

```csharp
Parallel.ForEach(invoices, invoice =>
{
    Document
        .Create(document =>
        {
            document.Page(page =>
            {
                page.Content().Text($"Invoice {invoice.Number}");
            });
        })
        .GeneratePdf($"invoice-{invoice.Number}.pdf");
});
```
