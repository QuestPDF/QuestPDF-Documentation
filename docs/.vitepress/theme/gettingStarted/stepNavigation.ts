import { computed, onBeforeUnmount, onMounted, ref, type Ref } from "vue";

/* the index of the element nearest a band at `band` of the viewport height, while scrolling */
export function useActiveIndex(elements: Ref<HTMLElement[]>, band: number) {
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

const isPlainKey = (event: KeyboardEvent, keys: string[]) =>
  keys.includes(event.key) && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey
  && !(event.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]");

/* ↑ and ↓ step through the steps while their track fills the middle of the window: the window scrolls so a step
   crosses the band that picks the active step; a second press during the scroll counts from the step already on its
   way. ↓ after the last step goes on to the card under the tutorial (`closing`), ↑ from there comes back to the last
   step; ↑ on the first step scrolls the page as usual, out of the track. */
export function useStepScroll(elements: Ref<HTMLElement[]>, active: Ref<number>, track: Ref<HTMLElement | undefined>, band: number, closing: () => HTMLElement | undefined) {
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

  /* one move: a step, or past the last step to the closing card; false when there is nowhere to go */
  function step(direction: 1 | -1) {
    const next = current.value + direction;

    if (next >= elements.value.length && closing()) {
      closing()!.scrollIntoView({ block: "center", behavior: "smooth" });
      return true;
    }

    if (next < 0 || next >= elements.value.length)
      return false;

    go(next);
    return true;
  }

  function onKey(event: KeyboardEvent) {
    if (!isPlainKey(event, ["ArrowDown", "ArrowUp"]))
      return;

    const box = track.value?.getBoundingClientRect();

    if (!box)
      return;

    /* under the track, with the closing card in view: ↑ goes back to the last step */
    const end = closing()?.getBoundingClientRect();

    if (event.key === "ArrowUp" && box.bottom < window.innerHeight * band && end && end.top < window.innerHeight && end.bottom > 0) {
      takeKey(event);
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
}

/* ← and → turn the pages of the shown step when it has more than one. The keys are left alone in text fields, with
   modifiers, and when the preview is not on screen (hidden on narrow screens) or has nothing to turn. */
type Turnable = { turn(delta: number): boolean; $el: Element };

export function usePageKeys(preview: () => Turnable | undefined) {
  function onKey(event: KeyboardEvent) {
    if (!isPlainKey(event, ["ArrowLeft", "ArrowRight"]))
      return;

    const shown = preview();
    const box = shown?.$el?.getBoundingClientRect?.();

    if (!shown || !box || box.bottom < 0 || box.top > window.innerHeight || box.height === 0)
      return;

    if (shown.turn(event.key === "ArrowRight" ? 1 : -1))
      takeKey(event);
  }

  onMounted(() => window.addEventListener("keydown", onKey));
  onBeforeUnmount(() => window.removeEventListener("keydown", onKey));
}
