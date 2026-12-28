/* Renders the pages of the homepage's coding session from exactly the code it shows: applies the requests
   (quickStartRounds.ts) to Invoice.cs one by one, compiles every step and saves the page QuestPDF makes of it to
   docs/public/homepage/quick-start-<n>.webp (n requests applied). A step that does not compile fails the run.

   node docs/.vitepress/theme/homepage/codeExamples/render/render.mjs */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { faBatteryBolt, faEthernet, faShieldHalved, faWifi } from "@fortawesome/pro-regular-svg-icons";
import sharp from "sharp";
import { rounds } from "../../quickStartRounds.ts";
import { accept, diffOf } from "../../sessionBuilder.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const target = path.resolve(here, "../../../../../public/homepage");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "quick-start-"));
const steps = path.join(temp, "steps");
const icons = path.join(temp, "icons");
const images = path.join(temp, "images");
fs.mkdirSync(steps);
fs.mkdirSync(icons);
fs.mkdirSync(images);

const usings = ["Data", "QuestPDF.Fluent", "QuestPDF.Helpers", "QuestPDF.Infrastructure"].map(name => `using ${name};`).join("\n");
let code = fs.readFileSync(path.join(here, "../Invoice.cs"), "utf-8").trimEnd().split("\n");

for (let step = 0; step <= rounds.length; step++) {
  if (step > 0)
    code = accept(diffOf(code, rounds[step - 1].edits));

  fs.writeFileSync(path.join(steps, `Step${step}.cs`), `${usings}\n\nnamespace Steps;\n\nclass Step${step} : Data.Invoice\n{\n${code.join("\n")}\n}\n`);
}

/* the line items' icons, in the invoice's brand blue, each centred in a square. They come from the package for every run:
   Font Awesome's Pro icons must not be published as files, and this repository is public. */
for (const [name, { icon: [width, height, , , shape] }] of Object.entries({ ethernet: faEthernet, shield: faShieldHalved, wifi: faWifi, battery: faBatteryBolt })) {
  const size = Math.max(width, height);
  fs.writeFileSync(path.join(icons, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(width - size) / 2} ${(height - size) / 2} ${size} ${size}"><path fill="#1945AE" d="${shape}"/></svg>`);
}

/* the .NET SDK on the path, or where its install script puts it */
const local = path.join(os.homedir(), ".dotnet/dotnet");
const dotnet = fs.existsSync(local) ? local : "dotnet";

try {
  execFileSync(dotnet, ["run", "--project", path.join(here, "Render.csproj"), "--artifacts-path", path.join(temp, "artifacts"), `-p:StepsPath=${steps}`, `-p:IconsPath=${icons}`, "--", images], { encoding: "utf-8" });

  for (let step = 0; step <= rounds.length; step++)
    await sharp(path.join(images, `Step${step}.png`)).webp({ quality: 88 }).toFile(path.join(target, `quick-start-${step}.webp`));
}
finally {
  fs.rmSync(temp, { recursive: true });
}
