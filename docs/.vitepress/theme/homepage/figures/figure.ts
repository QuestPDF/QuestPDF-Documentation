import { onBeforeUnmount, onMounted, ref } from "vue";
import { reducedMotion } from "../motion";

/* a part's box in its figure's own pixels */
export const box = (x: number, y: number, width: number, height = 4) =>
    ({ left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });

/* a part's turn in its figure's gesture (figure.css) */
export const turn = (n: number) => ({ "--turn-delay": `${n * 50}ms` });

/* A figure is a finished picture that makes one short gesture when its card (or its cell of a shared panel) comes under
   the pointer, moved or scrolled there: it is `live` (.sf-live) while it is. Nothing moves on touch or with reduced
   motion. */
export function useFigure() {
  const root = ref<HTMLElement>();
  const live = ref(false);
  let card: HTMLElement | null = null;
  let hovered = false;

  function onEnter(event: PointerEvent) {
    if (event.pointerType !== "touch")
      hovered = live.value = true;
  }

  /* a gesture always finishes, even if the pointer leaves */
  async function onLeave() {
    hovered = false;
    await Promise.allSettled(root.value!.getAnimations({ subtree: true }).map(animation => animation.finished));
    live.value = hovered;
  }

  onMounted(() => {
    if (reducedMotion())
      return;

    card = root.value!.closest<HTMLElement>(".panel-cell, .panel");
    card?.addEventListener("pointerenter", onEnter);
    card?.addEventListener("pointerleave", onLeave);
  });

  onBeforeUnmount(() => {
    card?.removeEventListener("pointerenter", onEnter);
    card?.removeEventListener("pointerleave", onLeave);
  });

  return { root, live };
}
