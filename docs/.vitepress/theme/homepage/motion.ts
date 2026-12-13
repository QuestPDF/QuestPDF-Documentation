/* Shared by the animated visuals. */

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const SHARE = 0.6;

/* reports whether at least SHARE of the element is on screen; isIntersecting alone is true for a single pixel */
export function observeOnScreen(element: Element, callback: (onScreen: boolean) => void) {
  const observer = new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1];
    callback(entry.isIntersecting && entry.intersectionRatio >= SHARE);
  }, { threshold: [0, SHARE] });

  observer.observe(element);
  return observer;
}
