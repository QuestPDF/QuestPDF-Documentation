import { onBeforeUnmount, onMounted, ref, type Ref } from "vue";

/* PROTOTYPE: copy to the clipboard, the copied text marked for a moment */
export function useCopy() {
  const copied = ref<string>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }

    copied.value = text;
    clearTimeout(timer);
    timer = setTimeout(() => copied.value = undefined, 1500);
  }

  return { copied, copy };
}

/* the index of the element nearest a band at `band` of the viewport height, while scrolling */

export function useActiveIndex(elements: Ref<HTMLElement[]>, band = 0.4) {
  const active = ref(0);
  let frame = 0;

  const update = () => {
    frame = 0;
    const line = window.innerHeight * band;
    let best = 0, bestTop = -Infinity;

    /* v-for refs are not in DOM order, so each element carries its own data-index */
    for (const element of elements.value) {
      const top = element.getBoundingClientRect().top;

      if (top <= line && top > bestTop) {
        bestTop = top;
        best = Number(element.dataset.index ?? 0);
      }
    }

    active.value = best;
  };

  const schedule = () => frame ||= requestAnimationFrame(update);

  onMounted(() => {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
  });

  onBeforeUnmount(() => {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    cancelAnimationFrame(frame);
  });

  return active;
}
