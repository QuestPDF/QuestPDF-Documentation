import { onBeforeUnmount, onMounted, ref } from "vue";
import { reducedMotion } from "../motion";

/* a part's box in its figure's own pixels */
export const box = (x: number, y: number, width: number, height = 4) =>
    ({ left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });

/* a part's turn in its figure's gesture (figure.css) */
export const turn = (n: number) => ({ "--turn-delay": `${n * 50}ms` });

const DOT = 8; /* from one dot to the next, as in figure.css */
const TUCK = 2; /* a dot's radius and a little more */

/* A dotted leader from one surface's edge to another's, for a .sf-wire drawn before both. It holds a whole number of
   dots and its end ones lie under the surfaces, so none is cut by an edge and none appears in the open as they move.
   It runs straight from `bendTo` on, and its dots are about `gap` px apart. */
export function leader(fromX: number, fromY: number, toX: number, toY: number, { bendTo = toX, gap = DOT } = {}) {
  const bend = (bendTo - fromX) * 0.5;
  const length = Math.hypot(bendTo - fromX, toY - fromY) + toX - bendTo + 2 * TUCK;

  return {
    d: `M${fromX - TUCK} ${fromY}H${fromX}C${fromX + bend} ${fromY} ${bendTo - bend} ${toY} ${bendTo} ${toY}H${toX + TUCK}`,
    pathLength: Math.round(length / gap) * DOT
  };
}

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
