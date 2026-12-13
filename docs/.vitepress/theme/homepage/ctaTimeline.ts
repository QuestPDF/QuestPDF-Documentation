/* Shared by the homepage's animated visuals. A pass is a sequence of Web Animations on the document timeline, waits
   included, so it advances only while the page renders: nothing runs ahead in a hidden tab, and one clock drives it all. */

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* how much of a visual has to be on screen before it plays */
export const onScreenShare = 0.6;

/* reports whether at least `share` of the element is on screen; isIntersecting alone is true for a single pixel */
export function observeOnScreen(element: Element, callback: (onScreen: boolean) => void, share = onScreenShare) {
  const observer = new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1];
    callback(entry.isIntersecting && entry.intersectionRatio >= share);
  }, { threshold: [0, share] });

  observer.observe(element);
  return observer;
}

/* one move in a pass of `total` ms: holds `from` until `start`, eases to `to` by `end`, then holds `to` */
export function move(from: Keyframe, to: Keyframe, start: number, end: number, total: number, easing: string): Keyframe[] {
  return [
    { ...from, offset: 0 },
    { ...from, offset: start / total, easing },
    { ...to, offset: end / total },
    { ...to, offset: 1 }
  ];
}

export class Timeline {
  private readonly running = new Set<Animation>();

  animate(target: Element, keyframes: Keyframe[] | null, options: KeyframeAnimationOptions): Animation {
    const animation = target.animate(keyframes, options);
    this.running.add(animation);
    animation.finished.then(() => this.running.delete(animation), () => this.running.delete(animation));
    return animation;
  }

  /* an empty animation: finishes `ms` of timeline time later */
  wait(target: Element, ms: number): Animation {
    return this.animate(target, null, { duration: ms });
  }

  /* true once every animation has finished, false if any was cancelled */
  static settled(animations: Animation[]): Promise<boolean> {
    return Promise.all(animations.map(animation => animation.finished)).then(() => true, () => false);
  }

  /* for unmount */
  cancel() {
    for (const animation of this.running)
      animation.cancel();

    this.running.clear();
  }
}
