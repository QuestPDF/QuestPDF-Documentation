import { computed, onBeforeUnmount, onMounted, ref, type Ref } from "vue";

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

/* step by step through a scroll-driven track (options 3 and 3b): `go` scrolls the window so a step's marker crosses
   the band that picks the active step; a second press during the scroll counts from the step already on its way.
   ↑ and ↓ do the same while the track fills the middle of the window; on the first step ↑, and on the last ↓, scroll
   the page as usual, out of the track. */
export function useStepScroll(elements: Ref<HTMLElement[]>, active: Ref<number>, track: Ref<HTMLElement | undefined>, band = 0.5) {
  const target = ref<number>();
  let settle: ReturnType<typeof setTimeout> | undefined;
  const current = computed(() => target.value ?? active.value);

  function go(index: number) {
    const element = elements.value.find(each => Number(each.dataset.index) === index);

    if (!element)
      return;

    target.value = index;
    clearTimeout(settle);
    settle = setTimeout(() => target.value = undefined, 900);
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - window.innerHeight * band + 2, behavior: "smooth" });
  }

  function onKey(event: KeyboardEvent) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;

    if ((event.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]"))
      return;

    const box = track.value?.getBoundingClientRect();

    if (!box || box.top > window.innerHeight * band || box.bottom < window.innerHeight * band)
      return;

    const next = current.value + (event.key === "ArrowDown" ? 1 : -1);

    if (next < 0 || next >= elements.value.length)
      return;

    event.preventDefault();
    go(next);
  }

  onMounted(() => window.addEventListener("keydown", onKey));

  onBeforeUnmount(() => {
    window.removeEventListener("keydown", onKey);
    clearTimeout(settle);
  });

  return { current, go };
}

/* ← and → turn the pages of the shown step when it has more than one. `previews` gives the PagePreview(s) on the page;
   the one across the middle of the window (or nearest to it, within the window) is turned. The keys are left alone
   in text fields, with modifiers, and when no preview is in view or there is nothing to turn. */
type Turnable = { turn(delta: number): boolean; $el: Element };

export function usePageKeys(previews: () => (Turnable | null | undefined)[]) {
  function onKey(event: KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;

    if ((event.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]"))
      return;

    const middle = window.innerHeight / 2;
    let best: Turnable | undefined;
    let bestDistance = Infinity;

    for (const preview of previews()) {
      const box = preview?.$el?.getBoundingClientRect?.();

      if (!preview || !box || box.bottom < 0 || box.top > window.innerHeight || box.height === 0)
        continue;

      const distance = box.top > middle ? box.top - middle : box.bottom < middle ? middle - box.bottom : 0;

      if (distance < bestDistance) {
        best = preview;
        bestDistance = distance;
      }
    }

    if (best?.turn(event.key === "ArrowRight" ? 1 : -1))
      event.preventDefault();
  }

  onMounted(() => window.addEventListener("keydown", onKey));
  onBeforeUnmount(() => window.removeEventListener("keydown", onKey));
}

/* ↑ and ↓ on a long page of steps (no sticky stage): the next step's top, or the previous one's, comes to just
   under the navbar. They act only while the steps are on screen; past the first or the last, the page scrolls as
   usual. `elements` gives the steps' blocks in order. */
export function useStepJumps(elements: () => HTMLElement[]) {
  function onKey(event: KeyboardEvent) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;

    if ((event.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]"))
      return;

    const blocks = elements();

    if (!blocks.length)
      return;

    const offset = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--vp-nav-height")) || 64) + 24;
    const tops = blocks.map(block => block.getBoundingClientRect().top);

    if (tops[0] > window.innerHeight || blocks[blocks.length - 1].getBoundingClientRect().bottom < offset)
      return;

    const index = event.key === "ArrowDown"
      ? tops.findIndex(top => top > offset + 4)
      : tops.reduce((last, top, i) => top < offset - 4 ? i : last, -1);

    if (index < 0)
      return;

    event.preventDefault();
    window.scrollTo({ top: tops[index] + window.scrollY - offset, behavior: "smooth" });
  }

  onMounted(() => window.addEventListener("keydown", onKey));
  onBeforeUnmount(() => window.removeEventListener("keydown", onKey));
}
