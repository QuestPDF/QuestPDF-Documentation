/* Shared by the animated visuals. */

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const SHARE = 0.6;

/* reports whether the element is mostly on screen: at least SHARE of its height or, when it is taller than the screen, of
   the screen's; it may report the same more than once */
export function observeOnScreen(element: Element, callback: (onScreen: boolean) => void) {
  const observer = new IntersectionObserver(entries => {
    const { isIntersecting, intersectionRect, boundingClientRect, rootBounds } = entries[entries.length - 1];
    const screen = rootBounds?.height ?? window.innerHeight;
    callback(isIntersecting && intersectionRect.height >= SHARE * Math.min(boundingClientRect.height, screen));
  }, { threshold: Array.from({ length: 21 }, (_, index) => index / 20) });

  observer.observe(element);
  return observer;
}
