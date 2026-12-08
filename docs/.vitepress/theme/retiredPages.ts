import { inBrowser, type Router } from "vitepress";

/* Retired addresses and the page that replaced them. The QuestPDF library links them from its README, NuGet page and
   XML docs, so they must keep working. A full load of the .html address gets the static forward of the same name in
   docs/public, before any script runs; this covers the rest: the address without .html, links inside the site, and
   Back or Forward to an old history entry. */
const retiredPages: Record<string, string> = {
  "/quick-start": "/getting-started.html",
  "/invoice-tutorial": "/getting-started.html"
};

const replacementOf = (href: string) => retiredPages[new URL(href, location.origin).pathname.replace(/\.html$/, "")];

export function redirectRetiredPages(router: Router) {
  if (!inBrowser)
    return;

  const replacement = replacementOf(location.href);

  if (replacement) {
    location.replace(replacement);
    return;
  }

  /* the retired address takes no place in the history: Back goes to the page the link was on */
  router.onBeforePageLoad = async to => {
    const target = replacementOf(to);

    if (!target)
      return;

    await router.go(target, { replace: true });
    return false;
  };
}
