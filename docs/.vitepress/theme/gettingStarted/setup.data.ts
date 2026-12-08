import { defineLoader } from "vitepress";
import { codeToHtml } from "shiki";

/* PROTOTYPE: the setup commands, highlighted during the build in the themes of the documentation's code blocks */

export interface Command {
  text: string;
  html: string;
}

declare const data: { create: Command; watch: Command };
export { data };

const themes = { light: "light-plus", dark: "dark-plus" };

async function highlight(text: string): Promise<Command> {
  const html = await codeToHtml(text, { lang: "shellscript", themes, defaultColor: false });
  return { text, html: html.match(/<code>([\s\S]*)<\/code>/)![1] };
}

export default defineLoader({
  load: async () => ({
    create: await highlight("dotnet new console -n SampleInvoice\ncd SampleInvoice\ndotnet add package QuestPDF"),
    watch: await highlight("dotnet watch")
  })
});
