/* Tells a .canvas-cover where it stands in the page, so the canvas it repaints lines up with the one behind it
   (CustomPages.css). */
export function placeCover(cover: HTMLElement) {
  const { left, top } = cover.getBoundingClientRect();
  cover.style.setProperty("--cover-x", `${left + scrollX}px`);
  cover.style.setProperty("--cover-y", `${top + scrollY}px`);
  cover.style.setProperty("--canvas-width", `${document.documentElement.clientWidth}px`);
}
