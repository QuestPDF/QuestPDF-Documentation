import { defineLoader } from "vitepress";
import fs from "node:fs";
import { opening, rounds } from "./quickStartRounds.ts";
import { buildSession, type QuickStartSession } from "./sessionBuilder.ts";

/* The homepage quick start's coding session: the requests of quickStartRounds.ts, applied one after another to
   codeExamples/Invoice.cs. */

declare const data: QuickStartSession;
export { data };

export default defineLoader({
  watch: ["./codeExamples/Invoice.cs"],

  load: () => buildSession(fs.readFileSync(new URL("./codeExamples/Invoice.cs", import.meta.url), "utf-8").trimEnd().split("\n"), rounds, opening)
});
