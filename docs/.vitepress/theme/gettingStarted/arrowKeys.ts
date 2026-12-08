import { onBeforeUnmount, onMounted, type Ref } from "vue";
import { inBrowser } from "vitepress";

/* The tutorial's arrow keys: ↑ and ↓ step through the steps (here), ← and → turn the pages (PagePreview.vue). */

/* an arrow key pressed alone, outside a text field */
export const isArrowKey = (event: KeyboardEvent, keys: string[]) =>
  keys.includes(event.key) && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey
  && !(event.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]");

/* The page takes a key for its own navigation: no scrolling by the browser, and a button that kept the focus from a
   mouse click (the menu's, say) lets it go, else the browser, seeing the keyboard in use, rings it. The browser's own
   :focus-visible can't tell (it turns on with this very key press), so the page remembers how the focus came: a
   pointer press, or the Tab key. A focus moved with Tab stays. */
let focusByPointer = false;

if (inBrowser) {
  document.addEventListener("pointerdown", () => focusByPointer = true, true);
  document.addEventListener("keydown", event => {
    if (event.key === "Tab")
      focusByPointer = false;
  }, true);
}

export function takeKey(event: KeyboardEvent) {
  event.preventDefault();

  if (focusByPointer && document.activeElement instanceof HTMLElement && document.activeElement !== document.body)
    document.activeElement.blur();
}

/* ↑ and ↓ step through `steps` while their `track` fills the middle of the window: the window scrolls so the step's
   top crosses `band`, the fraction of the window's height that picks the active step. ↓ after the last step goes on
   to the card under the tutorial (`closing`), ↑ from there comes back to the last step; ↑ on the first step scrolls
   the page as usual, out of the track. */
export function useStepKeys(steps: HTMLElement[], active: Ref<number>, track: Ref<HTMLElement | undefined>, band: number, closing: () => HTMLElement) {
  /* the step a jump is on its way to: a second press during the scroll counts from there */
  let target: number | undefined;
  let settle: ReturnType<typeof setTimeout> | undefined;

  function go(index: number) {
    target = index;
    clearTimeout(settle);
    settle = setTimeout(() => target = undefined, 900);
    window.scrollTo({ top: steps[index].getBoundingClientRect().top + window.scrollY - window.innerHeight * band + 2, behavior: "smooth" });
  }

  function onKey(event: KeyboardEvent) {
    if (!isArrowKey(event, ["ArrowDown", "ArrowUp"]))
      return;

    const line = window.innerHeight * band;
    const box = track.value!.getBoundingClientRect();
    const card = closing();
    const cardBox = card.getBoundingClientRect();
    const down = event.key === "ArrowDown";
    const next = (target ?? active.value) + (down ? 1 : -1);

    if (!down && box.bottom < line && cardBox.top < window.innerHeight && cardBox.bottom > 0)
      go(steps.length - 1);
    else if (box.top > line || box.bottom < line || next < 0)
      return;
    else if (next < steps.length)
      go(next);
    else
      card.scrollIntoView({ block: "center", behavior: "smooth" });

    takeKey(event);
  }

  onMounted(() => window.addEventListener("keydown", onKey));

  onBeforeUnmount(() => {
    window.removeEventListener("keydown", onKey);
    clearTimeout(settle);
  });
}
