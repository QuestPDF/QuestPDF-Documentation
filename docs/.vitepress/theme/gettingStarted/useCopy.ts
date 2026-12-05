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

/* the page takes an arrow key for its own navigation: no scrolling by the browser, and a button that kept the focus
   from a mouse click (the menu's, say) lets it go, else the browser, seeing the keyboard in use, rings it. The
   browser's own :focus-visible can't tell (it turns on with this very key press), so the page remembers how the focus
   came: a pointer press, or the Tab key. A focus moved with Tab stays. */
let focusByPointer = false;

if (typeof document !== "undefined") {
  document.addEventListener("pointerdown", () => focusByPointer = true, true);
  document.addEventListener("keydown", event => {
    if (event.key === "Tab")
      focusByPointer = false;
  }, true);
}

function takeKey(event: KeyboardEvent) {
  event.preventDefault();
  const focused = document.activeElement as HTMLElement | null;

  if (focusByPointer && focused && focused !== document.body)
    focused.blur();
}

/* step by step through a scroll-driven track (option 2 and its variants): `go` scrolls the window so a step's marker
   crosses the band that picks the active step; a second press during the scroll counts from the step already on its
   way. ↑ and ↓ do the same while the track fills the middle of the window. ↓ after the last step goes on to the
   closing line under the tutorial (GsClosing, found by its class), ↑ from there comes back to the last step; ↑ on
   the first step scrolls the page as usual, out of the track.
   `within` (option 2): a step with several bubbles walks through them first; it returns true when it moved inside
   the step, and the step stays. `step` is what the keys do, for the buttons of a page to do the same. */
export function useStepScroll(elements: Ref<HTMLElement[]>, active: Ref<number>, track: Ref<HTMLElement | undefined>, band = 0.5, within?: (direction: 1 | -1) => boolean) {
  const target = ref<number>();
  let settle: ReturnType<typeof setTimeout> | undefined;
  const current = computed(() => target.value ?? active.value);
  const closing = () => document.querySelector<HTMLElement>(".gs-closing");

  function go(index: number) {
    const element = elements.value.find(each => Number(each.dataset.index) === index);

    if (!element)
      return;

    target.value = index;
    clearTimeout(settle);
    settle = setTimeout(() => target.value = undefined, 900);
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - window.innerHeight * band + 2, behavior: "smooth" });
  }

  /* one move: a bubble, a step, or past the last step to the closing line; false when there is nowhere to go */
  function step(direction: 1 | -1) {
    if (within?.(direction))
      return true;

    const next = current.value + direction;

    if (next >= elements.value.length && closing()) {
      holdSnap();
      closing()!.scrollIntoView({ block: "center", behavior: "smooth" });
      return true;
    }

    if (next < 0 || next >= elements.value.length)
      return false;

    go(next);
    return true;
  }

  function onKey(event: KeyboardEvent) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;

    if ((event.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]"))
      return;

    const box = track.value?.getBoundingClientRect();

    if (!box)
      return;

    /* under the track, with the closing line in view: ↑ goes back to the last step */
    const end = closing()?.getBoundingClientRect();

    if (event.key === "ArrowUp" && box.bottom < window.innerHeight * band && end && end.top < window.innerHeight && end.bottom > 0) {
      takeKey(event);
      holdSnap();
      go(elements.value.length - 1);
      return;
    }

    if (box.top > window.innerHeight * band || box.bottom < window.innerHeight * band)
      return;

    if (step(event.key === "ArrowDown" ? 1 : -1))
      takeKey(event);
  }

  onMounted(() => window.addEventListener("keydown", onKey));

  onBeforeUnmount(() => {
    window.removeEventListener("keydown", onKey);
    clearTimeout(settle);
  });

  return { current, go, step };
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
      takeKey(event);
  }

  onMounted(() => window.addEventListener("keydown", onKey));
  onBeforeUnmount(() => window.removeEventListener("keydown", onKey));
}

/* scroll snap on a scroll-driven track (option 2b on): the browser itself brings each stop (a step's bubble, one
   marker each) to the line where it becomes current, so a notched wheel moves one stop per notch and a smooth wheel
   or a touchpad glides and settles on a stop. The window snaps (scroll-snap-type on <html>) only while the track is
   between its first and its last stop; elsewhere (the video above, the setup below) the page scrolls as usual. Two
   stops just outside (`.snap-exit`, in the page) are the way out: from step 1 up, from step 22 down; landing on one
   turns the snapping off. The stops carry scroll-snap-align and scroll-margin in the page's CSS. */
let snapHeldUntil = 0;

/* a scroll to somewhere else than a stop (the closing line under the track) would end on the nearest stop: the
   snapping waits a moment */
export function holdSnap(ms = 1200) {
  snapHeldUntil = performance.now() + ms;
  document.documentElement.style.removeProperty("scroll-snap-type");
}

export function useScrollSnap(stops: Ref<HTMLElement[]>, band = 0.5) {
  let frame = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const update = () => {
    frame = 0;
    const root = document.documentElement;
    const tops = stops.value.map(each => each.getBoundingClientRect().top);
    const line = window.innerHeight * band;
    const held = performance.now() < snapHeldUntil;
    const on = !held && window.innerWidth >= 960 && tops.length > 0 && Math.min(...tops) <= line + 6 && Math.max(...tops) >= line - 6;

    if (on)
      root.style.setProperty("scroll-snap-type", "y mandatory");
    else
      root.style.removeProperty("scroll-snap-type");

    /* after a hold, look again once it is over, even without scrolling */
    if (held) {
      clearTimeout(timer);
      timer = setTimeout(update, snapHeldUntil - performance.now() + 20);
    }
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
    clearTimeout(timer);
    document.documentElement.style.removeProperty("scroll-snap-type");
  });
}
