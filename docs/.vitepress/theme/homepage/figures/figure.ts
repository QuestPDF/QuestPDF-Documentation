import { onBeforeUnmount, onMounted, reactive, type Ref } from "vue";
import { onScreenShare, reducedMotion } from "../ctaTimeline";

/* a part's box in its figure's own pixels */
export const box = (x: number, y: number, width: number, height = 4) =>
    ({ left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });

/* the moment a part's motion starts, in ms from the start of the figure's pass */
export const at = (ms: number) => ({ "--at": `${ms}ms` });

/* The classes that run a figure's pass (figure.css). Armed, its parts stay hidden until the figure is mostly on screen;
   the pass plays then, and again after the figure has left the screen entirely. With reduced motion nothing is armed
   and the finished picture simply stands. */
export function useFigure(root: Ref<HTMLElement | undefined>, share = onScreenShare) {
  const state = reactive({ "sf-armed": false, "sf-play": false });
  let observer: IntersectionObserver | undefined;

  onMounted(() => {
    if (reducedMotion())
      return;

    state["sf-armed"] = true;

    observer = new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];

      if (!entry.isIntersecting)
        state["sf-play"] = false;
      else if (entry.intersectionRatio >= share)
        state["sf-play"] = true;
    }, { threshold: [0, share] });

    observer.observe(root.value!);
  });

  onBeforeUnmount(() => observer?.disconnect());

  return state;
}
