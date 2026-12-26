<script setup lang="ts">
import { faArrowUp, faCheck } from "@fortawesome/pro-regular-svg-icons";
import { faSparkles } from "@fortawesome/pro-solid-svg-icons";
import Icon from "../Icon.vue";
import PlaybackButton from "./PlaybackButton.vue";
import {computed, onMounted, onUnmounted, ref, watch} from "vue";
import {type Line, useAgentSession} from "./agentSession";
import {data as session} from "./quickStart.data";

/* The quick start: a coding session (quickStart.data.ts, played by agentSession.ts) shown as code, a composer and
   the rendered page. */

const windowElement = ref<HTMLElement | null>(null);
const code = ref<HTMLElement | null>(null);
const probe = ref<HTMLElement | null>(null);
/* how many lines and characters the code shows, measured once mounted (narrow layouts show fewer) */
const shownLines = ref(session.lines);
const columns = ref(Infinity);
const { files, active, lines, promptIndex, promptText, typing, sent, working, finished, applied, zoom, marked, scrolled, shifted, asking, countdown, paused, playing, playable, scrolledDown, resetting, unfold } = useAgentSession(windowElement, session, { lines: shownLines, columns });

const placeholder = "Ask the agent to change the invoice…";

/* rendered at three times the page's box, so they stay sharp when zoomed in on; each is large once decoded, so only
   the one shown, the one fading out and the next one are in the document */
const page = session.page;
const pages = computed(() => Array.from({ length: session.rounds.length + 1 }, (_, index) => ({ index, src: `${session.renders}${index}.webp` }))
    .filter(({ index }) => Math.abs(index - applied.value) <= 1));

/* the parts of the page the last request changed; they stay in place while their outlines fade out */
const marks = computed(() => session.rounds[applied.value - 1]?.marks ?? []);

/* The page's box: 595 px wide and as tall as the session's page; the rounds' zoom is measured in its pixels. */
const result = ref<HTMLElement | null>(null);
/* the column inside its padding, measured; until then, as it is on a wide screen */
const view = ref({ x: 24, y: 24, width: 528, height: 444 });
/* the page's head and its first content, the part of the page the viewer shows at rest */
const overview = session.overview;
const maxScale = 1.5;
/* the closest the camera comes, so a close-up keeps some of the page around the change */
const maxZoom = 1.8;

const camera = computed(() => {
  const { x, y, width, height } = view.value;
  const rest = Math.min(width / overview.width, height / overview.height);

  if (!zoom.value)
    return { scale: rest, x: x + (width - page.width * rest) / 2, y };

  const [left, top, w, h] = zoom.value;
  const across = width + 2 * x;
  const down = height + 2 * y;
  let scale = Math.min(across / w, down / h, rest * 2, maxZoom);

  if (scale > maxScale && page.width * maxScale <= across)
    scale = maxScale;

  return {
    scale,
    x: page.width * scale > across ? clamp(across / 2 - (left + w / 2) * scale, across - page.width * scale, 0) : (across - page.width * scale) / 2,
    y: clamp(-top * scale, down - page.height * scale, y)
  };
});

/* The camera flies along the smooth zoom and pan path of van Wijk and Nuij (as d3's interpolateZoom); when the
   column is resized, or the session starts over, it moves at once. */
type Camera = { scale: number; x: number; y: number };

const shot = ref<Camera>(camera.value);
let shotZoom = zoom.value;
let flight = 0;

watch(camera, target => {
  cancelAnimationFrame(flight);
  const moved = zoom.value !== shotZoom;
  shotZoom = zoom.value;

  if (moved && !resetting.value && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    fly(shot.value, target);
  else
    shot.value = target;
});

function fly(from: Camera, to: Camera) {
  /* a camera as the part of the page at the column's centre and how wide a part of the page the column shows */
  const across = view.value.width + 2 * view.value.x;
  const down = view.value.height + 2 * view.value.y;
  const toView = ({ scale, x, y }: Camera) => [(across / 2 - x) / scale, (down / 2 - y) / scale, across / scale];
  const path = zoomPath(toView(from), toView(to));
  const duration = clamp(900 + 400 * path.length, 1000, 1300);
  const start = performance.now();

  const frame = (now: number) => {
    const t = Math.min((now - start) / duration, 1);
    const [cx, cy, width] = path.at(t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
    const scale = across / width;
    shot.value = t < 1 ? { scale, x: across / 2 - cx * scale, y: down / 2 - cy * scale } : to;

    if (t < 1)
      flight = requestAnimationFrame(frame);
  };

  flight = requestAnimationFrame(frame);
}

/* van Wijk and Nuij, "Smooth and efficient zooming and panning" (2003), with rho = √2; `length` in the paper's units */
function zoomPath([x0, y0, w0]: number[], [x1, y1, w1]: number[]) {
  const rho = Math.SQRT2;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const d = Math.hypot(dx, dy);

  if (d < 1e-6) {
    const length = Math.abs(Math.log(w1 / w0)) / rho;
    return { length, at: (t: number) => [x0 + t * dx, y0 + t * dy, w0 * (w1 / w0) ** t] };
  }

  const b = (w: number, sign: number) => (w1 * w1 - w0 * w0 + sign * rho ** 4 * d * d) / (2 * w * rho * rho * d);
  const r0 = Math.asinh(-b(w0, 1));
  const r1 = Math.asinh(-b(w1, -1));
  const length = (r1 - r0) / rho;

  return {
    length,
    at: (t: number) => {
      const r = rho * t * length + r0;
      const u = w0 / (rho * rho * d) * (Math.cosh(r0) * Math.tanh(r) - Math.sinh(r0));
      return [x0 + u * dx, y0 + u * dy, w0 * Math.cosh(r0) / Math.cosh(r)];
    }
  };
}

const pageStyle = computed(() => ({
  width: `${page.width}px`,
  height: `${page.height}px`,
  transform: `translate(${shot.value.x}px, ${shot.value.y}px) scale(${shot.value.scale})`,
  "--scale": shot.value.scale
}));

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/* a line's text starts after the line's 24px padding, the gutter and its 12px margin, and keeps 4px on the right */
function measureCode() {
  const box = code.value;
  if (!box || !probe.value)
    return;

  const lineHeight = parseFloat(getComputedStyle(box).lineHeight);
  const ch = probe.value.getBoundingClientRect().width;
  shownLines.value = Math.max(1, Math.round(box.clientHeight / lineHeight));
  columns.value = Math.floor((box.clientWidth - 40) / ch) - session.digits;
}

let resizeObserver: ResizeObserver | undefined;
let codeObserver: ResizeObserver | undefined;

onMounted(() => {
  resizeObserver = new ResizeObserver(([{ contentRect: { x, y, width, height } }]) => view.value = { x, y, width, height });
  resizeObserver.observe(result.value!);

  codeObserver = new ResizeObserver(measureCode);
  codeObserver.observe(code.value!);
  void document.fonts.ready.then(measureCode);
});

onUnmounted(() => {
  cancelAnimationFrame(flight);
  resizeObserver?.disconnect();
  codeObserver?.disconnect();
});

/* the window's markup, as Shiki writes it, from the tokens highlighted at build time (quickStart.data.ts) */
const codeHtml = computed(() => {
  const numbers = lineNumbers();
  return lines.value.map(({ line, folded }) => lineHtml(line, folded, numbers.get(line))).join("");
});

/* a line's number in the file as it will be once the diff is taken in, as an IDE numbers it with methods folded
   (the numbers skip a folded body): a removed line has none */
function lineNumbers() {
  const numbers = new Map<Line, number>();
  let number = 0;

  for (const line of files.value.find(file => file.name === active.value)?.lines ?? [])
    if (line.kind !== "removed")
      numbers.set(line, ++number);

  return numbers;
}

function lineHtml(line: Line, folded: boolean, number?: number) {
  const { text, kind, state, typed = text.length } = line;
  let left = typed;
  let html = "";

  for (const { content, style } of session.tokens[text]) {
    if (left <= 0)
      break;

    html += `<span style="${style}">${content.slice(0, left).replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>`;
    left -= content.length;
  }

  const classes = ["line", kind === "normal" ? "" : `line-${kind}`, state ? `line-${state}` : ""].filter(Boolean).join(" ");
  const gutter = `<span class="gutter">${state ? " " : number ?? " "}</span>`;
  const fold = folded && typed >= text.length ? `<span class="fold">{ … }</span>` : "";
  return `<span class="${classes}">${gutter}<span class="text">${html}${fold}</span></span>`;
}
</script>

<template>
  <div class="panel quick-start">
    <div ref="windowElement" class="window" :class="{ paused, held: !playing }">
      <div class="window-header">
        <span class="dot red" />
        <span class="dot yellow" />
        <span class="dot green" />

        <span class="window-title">{{ active }}</span>
      </div>

      <div class="window-body" :class="{ resetting }">
        <!-- the composer sticks within this part, so it never rides up over the code's title bar -->
        <div class="window-main">
          <div class="code-source" :style="{ '--session-lines': session.lines, '--gutter-digits': session.digits, '--scroll': scrolled, '--shift': shifted }">
            <pre ref="code" class="shiki" tabindex="0" role="region" :aria-label="`${active}, source code`"><code v-html="codeHtml"></code><span ref="probe" class="probe" aria-hidden="true">0</span></pre>
          </div>

          <div class="composer" :class="{ asking, sent, working, waiting: !scrolledDown }">
            <Icon class="composer-icon" :icon="faSparkles" />

            <!-- every request, hidden, under the typed one: the box is as tall as the longest from the start, so a
                 request that wraps while it types does not move the page -->
            <div class="composer-text">
              <span v-for="round of session.rounds" :key="round.prompt" class="composer-sizer" aria-hidden="true">{{ round.prompt }}</span>
              <span v-if="!promptText" class="composer-placeholder">{{ placeholder }}</span>
              <span>{{ promptText }}<span v-if="!sent" class="caret" :class="{ steady: typing }"></span></span>
            </div>

            <span class="composer-step" aria-hidden="true">{{ promptIndex + 1 }} / {{ session.rounds.length }}</span>

            <!-- decoration only, as the session plays by itself -->
            <span class="composer-send" aria-hidden="true">
              <svg v-if="countdown" :key="countdown.key" class="countdown" viewBox="0 0 40 40" :style="{ '--countdown': `${countdown.ms}ms` }">
                <circle cx="20" cy="20" r="18.5" pathLength="100" />
              </svg>

              <i v-if="working" class="spinner"></i>
              <Icon v-else-if="finished" :icon="faCheck" />
              <Icon v-else :icon="faArrowUp" />
            </span>
          </div>
        </div>

        <div class="viewer">
          <div class="window-header">
            <span class="buttons">
              <span class="dot red" />
              <span class="dot yellow" />
              <span class="dot green" />
            </span>

            <span class="window-title">{{ session.title }}</span>
          </div>

          <div ref="result" class="result">
            <div class="page" :style="pageStyle">
              <img v-for="{ index, src } of pages" :key="src" :src="src" :alt="index === applied ? `${session.title} rendered by QuestPDF` : ''" :class="{ shown: index === applied }" :width="page.width" :height="page.height" loading="lazy" />

              <span v-for="([x, y, width, height], index) of marks" :key="index" class="mark" :class="{ shown: marked }" :style="{ left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` }" aria-hidden="true" />
            </div>
          </div>

          <PlaybackButton v-if="playable" v-model="playing" subject="demo" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

.quick-start {
  --agent-accent: #7E57C2;

  --composer-from: #7A5BB0;
  --composer-to: #6D49AB;
  --composer-border: transparent;
  --composer-text: #FFFFFF;
  --composer-icon: rgba(255, 255, 255, 0.9);
  --composer-step: rgba(255, 255, 255, 0.85);
  --composer-placeholder: rgba(255, 255, 255, 0.9);
  --composer-ink: #FFFFFF;
  --composer-button-ink: #6D49AB;
  --composer-sheen: rgba(255, 255, 255, 0.14);
  --composer-ring: color-mix(in srgb, var(--agent-accent) 12%, transparent);
  --composer-ring-strong: color-mix(in srgb, var(--agent-accent) 30%, transparent);
  --composer-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 10px 28px -10px rgba(109, 73, 171, 0.3);

  padding: 0;
  overflow: clip; /* the embedded window follows the panel's corners; clip, unlike hidden, lets the composer stick */
}

html.dark .quick-start {
  --agent-accent: #9575CD;
  --composer-from: #6B509B;
  --composer-to: #583E84;
  --composer-button-ink: #583E84;
  --composer-ring: color-mix(in srgb, var(--agent-accent) 20%, transparent);
  --composer-ring-strong: color-mix(in srgb, var(--agent-accent) 45%, transparent);
  --composer-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 10px 28px -10px rgba(0, 0, 0, 0.6);
}


/* Windows */

/* the body has no box of its own here, so the page's window can reach up beside the title bar; the two
   halves are equal while the code has room for its longest line (68 characters); below that the page gives way */
.window {
  --code-width: 640px;

  display: grid;
  grid-template-columns: minmax(0, 1fr) min(50%, 100% - var(--code-width));
  grid-template-rows: auto 1fr;
  grid-template-areas:
      "header viewer"
      "main viewer";
  min-width: 0;
  background-color: var(--vp-c-bg);
}

.window-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px 8px 24px;
  border-bottom: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg);
}

/* the code's bar sits in the panel's top-left corner, so its lights start where the 32px rounding ends */
.window > .window-header {
  padding-left: 32px;
}

/* the title bars wear the panel's own surface; it is see-through, so the canvas and its grain go under it */
html.dark .window-header {
  background-color: var(--custom-page-bg);
  background-image: var(--surface-sheen), linear-gradient(var(--surface) 0 0), var(--canvas-grain);
}

.window-body {
  display: contents;
}

.result {
  transition: opacity 0.45s ease;
}

.window-body.resetting :is(.code-source, .composer, .result) {
  opacity: 0;
}

.window:is(.paused, .held) .composer,
.window:is(.paused, .held) .composer *,
.window:is(.paused, .held) .composer::before {
  animation-play-state: paused;
}

/* the composer sticks within this column, so this padding keeps it clear of the title bar */
.window-main {
  grid-area: main;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding-top: 12px;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 6px;
  background-color: #8883;
  transition: background-color 100ms ease-in-out;
}

.dot.red {
  --lit: #F44336CC;
}

.dot.yellow {
  --lit: #FFC107CC;
}

.dot.green {
  --lit: #4CAF50CC;
}

.window:has(> .window-header:hover, .window-main:hover) > .window-header .dot,
.viewer:hover .dot {
  background-color: var(--lit);
}

/* as tall as the most lines the session shows, so the window keeps its height; a longer file scrolls by --scroll,
   and where the window is narrower than an edit, its lines move sideways by --shift */
@property --shift {
  syntax: "<number> | <length>";
  inherits: true;
  initial-value: 0;
}

.code-source {
  --code-lines: var(--session-lines);

  flex-grow: 1;
  padding-bottom: 12px;
  font-size: 0.875rem;
  line-height: 1.5;
  transition: opacity 0.45s ease, --shift 0.6s ease;
}

.code-source pre {
  height: calc(var(--code-lines) * 1lh);
  overflow-x: auto;
  overflow-y: hidden;
}

/* inside its edge, where the panel does not clip it */
.code-source pre:focus-visible {
  outline: var(--focus-ring);
  outline-offset: -2px;
}

.probe {
  position: absolute;
  visibility: hidden;
  pointer-events: none;
}

.code-source :deep(code) {
  display: block;
  translate: 0 calc(var(--scroll) * -1lh);
  transition: translate 0.6s ease;
}

/* lines are blocks, so the room for new lines can open in one move before they type in */
.code-source :deep(.line) {
  display: block;
  width: max-content;
  min-width: 100%;
  min-height: 1lh;
  padding: 0 4px 0 24px;
}

/* the code moves under the line numbers, so the part moved past the text's start is cut off */
.code-source :deep(.text) {
  display: inline-block;
  translate: calc(var(--shift) * -1ch) 0;
  clip-path: inset(-4px 0 -4px calc(var(--shift) * 1ch));
}

/* a blank slot holds a space, so every line keeps one baseline */
.code-source :deep(.gutter) {
  display: inline-block;
  width: calc(var(--gutter-digits) * 1ch);
  margin-right: 12px;
  text-align: right;
  color: var(--code-gutter);
  user-select: none;
}

.code-source :deep(.line-opening) {
  overflow: hidden;
  animation: line-open 0.3s ease both;
}

.code-source :deep(.line-closing) {
  overflow: hidden;
  animation: line-close 0.3s ease both;
}

@keyframes line-open {
  from { height: 0; min-height: 0; }
  to { height: 1lh; min-height: 0; }
}

@keyframes line-close {
  from { height: 1lh; min-height: 0; }
  to { height: 0; min-height: 0; }
}

.code-source :deep(.line-removed) {
  background-color: #F4433622;
  box-shadow: inset 3px 0 0 #F44336AA;
}

.code-source :deep(.line-added) {
  background-color: #4CAF5022;
  box-shadow: inset 3px 0 0 #4CAF50AA;
}

.code-source :deep(.fold) {
  margin-left: 6px;
  padding: 0 6px;
  border-radius: 4px;
  background-color: var(--surface-inner);
  color: var(--code-gutter);
}


/* Result */

/* the desk is the viewer's, not the result's, so it stays while the session fades out and starts over */
.viewer {
  /* the pause button: on the paper, clear of its edge, and level with the composer */
  --playback-right: 40px;
  --playback-bottom: 33px;

  position: relative;
  grid-area: viewer;
  display: flex;
  flex-direction: column;
  min-width: 0;
  border-left: 1px solid var(--vp-c-divider);
  background-color: light-dark(#E3E7EE, var(--surface-inner));
}

.buttons {
  display: flex;
  gap: 6px;
}

.window-title {
  margin-left: 12px;
  padding: 4px 10px;
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1.25rem;
  color: var(--vp-c-text-2);
}

.result {
  flex-grow: 1;
  position: relative;
  overflow: hidden;
  padding: 24px;
}

/* its edge is divided by its scale, so it keeps its width */
.page {
  position: absolute;
  top: 0;
  left: 0;
  width: 595px;
  height: 842px;
  overflow: hidden;
  border-radius: calc(2px / var(--scale));
  background-color: white;
  box-shadow:
      0 0 0 calc(1px / var(--scale)) light-dark(rgba(16, 24, 40, 0.1), rgba(255, 255, 255, 0.1)),
      0 calc(6px / var(--scale)) calc(18px / var(--scale)) calc(-8px / var(--scale)) light-dark(rgba(16, 24, 40, 0.25), rgba(0, 0, 0, 0.6));
  transform-origin: 0 0;
  transition: opacity 0.5s ease;
}

/* a little see-through, so the white page does not glare on the dark desk, and a faint glow softens its edge */
html.dark .page {
  opacity: 0.88;
  box-shadow:
      0 0 0 calc(1px / var(--scale)) rgba(255, 255, 255, 0.1),
      0 calc(6px / var(--scale)) calc(18px / var(--scale)) calc(-8px / var(--scale)) rgba(0, 0, 0, 0.6),
      0 0 calc(32px / var(--scale)) calc(2px / var(--scale)) rgba(255, 255, 255, 0.14);
}

/* dimmed with the composer while the session is not playing, so neither pulls the eye from the hero's buttons */
.window.paused .page {
  opacity: 0.6;
}

html.dark .window.paused .page {
  opacity: 0.5;
}

.page img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 0.45s ease;
}

.page img.shown {
  opacity: 1;
}

/* marks what the last request changed, once the page shows it, like a highlighter pen; multiply keeps the text
   readable and the corners are divided by the page's scale, as the page's own are */
.mark {
  position: absolute;
  background: rgba(255, 214, 10, 0.5);
  mix-blend-mode: multiply;
  border-radius: calc(3px / var(--scale));
  opacity: 0;
  scale: 1.04;
  transition: opacity 0.32s ease, scale 0.32s ease;
}

.mark.shown {
  opacity: 1;
  scale: 1;
  transition: opacity 0.4s ease 0.3s, scale 0.4s ease 0.3s;
}


/* Composer */

/* registered, so the fill can fade between the purple and the muted look */
@property --composer-from {
  syntax: "<color>";
  inherits: true;
  initial-value: transparent;
}

@property --composer-to {
  syntax: "<color>";
  inherits: true;
  initial-value: transparent;
}

/* while the session is not playing, the composer is a plain field, so it does not pull the eye from the hero's
   buttons; it turns purple as the session starts */
.window.paused .composer {
  --composer-from: color-mix(in srgb, var(--vp-c-text-1) 4%, var(--vp-c-bg));
  --composer-to: var(--composer-from);
  --composer-border: var(--vp-c-divider);
  --composer-text: var(--vp-c-text-1);
  --composer-icon: var(--vp-c-text-2);
  --composer-step: var(--vp-c-text-2);
  --composer-placeholder: var(--vp-c-text-2);
  --composer-ink: var(--vp-c-text-2);
  --composer-button-ink: var(--vp-c-bg);
  --composer-ring: transparent;
  --composer-ring-strong: transparent;
  --composer-shadow: inset 0 1px 0 rgba(255, 255, 255, 0), 0 1px 3px rgba(20, 38, 48, 0.08), 0 12px 28px -10px rgba(20, 38, 48, 0.28);
}

html.dark .window.paused .composer {
  --composer-from: color-mix(in srgb, var(--vp-c-text-1) 6%, var(--vp-c-bg));
  --composer-shadow: inset 0 1px 0 rgba(255, 255, 255, 0), 0 1px 3px rgba(0, 0, 0, 0.4), 0 12px 28px -8px rgba(0, 0, 0, 0.8);
}

/* the tint is laid on the page colour, as the composer is see-through in dark mode */
.composer {
  position: sticky;
  bottom: 16px;
  z-index: 1;
  isolation: isolate; /* keeps the band (z-index: -1) above the composer's background but below its content */
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin: 12px 24px 24px;
  padding: 10px 10px 10px 16px;
  border: 1px solid var(--composer-border);
  border-radius: 14px;
  background-image: linear-gradient(110deg, var(--composer-from) 0%, var(--composer-to) 100%);
  box-shadow: var(--composer-shadow);
  overflow: hidden;
  transition: box-shadow 0.4s ease, opacity 0.45s ease, translate 0.6s cubic-bezier(0.2, 0.8, 0.2, 1), --composer-from 0.5s ease, --composer-to 0.5s ease, border-color 0.5s ease;
}

/* at the top of the page the window is only a glimpse under the hero, so the composer stays out of it until the page
   scrolls; it keeps its place, so nothing moves. Beside the page it rises from under the bottom edge, the screen's or
   the panel's, whichever cuts the window off: 48px covers its distance from either and its shadow. */
.composer.waiting {
  translate: 0 calc(100% + 48px);
  pointer-events: none;
}

/* under the code it would cross the page's window, so there, as with reduced motion, it fades in */
@media (max-width: 1023px), (prefers-reduced-motion: reduce) {
  .composer.waiting {
    opacity: 0;
    translate: none;
  }
}

.composer-icon,
.composer-text,
.composer-placeholder,
.composer-step,
.caret {
  transition: color 0.5s ease, background-color 0.5s ease;
}

/* each click has its keyframes under its own name: an animation whose name stays on the element from one state to
   the next carries on instead of playing again */
.composer.sent {
  animation: keystroke 0.35s ease, ripple 0.9s ease-out;
}

.composer.asking {
  box-shadow: 0 0 0 4px var(--composer-ring), var(--composer-shadow);
  animation: keystroke-in 0.35s ease, ripple-in 0.9s ease-out;
}

@keyframes keystroke {
  35% { transform: translateY(2px) scale(0.99); }
}

@keyframes keystroke-in {
  35% { transform: translateY(2px) scale(0.99); }
}

@keyframes ripple {
  from { box-shadow: 0 0 0 0 var(--composer-ring-strong), var(--composer-shadow); }
  40% { box-shadow: 0 0 0 8px var(--composer-ring), var(--composer-shadow); }
}

@keyframes ripple-in {
  from { box-shadow: 0 0 0 0 var(--composer-ring-strong), var(--composer-shadow); }
  40% { box-shadow: 0 0 0 8px var(--composer-ring), var(--composer-shadow); }
}

.composer::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: linear-gradient(100deg,
      transparent 20%,
      var(--composer-sheen) 50%,
      transparent 80%);
  background-size: 250% 100%;
  background-position: 120% 0;
  opacity: 0;
  transition: opacity 1.2s ease;
  /* the sweep always runs, invisible at opacity 0, so only the opacity follows the state: stopping it would
     snap the band back and cut the fade-out short */
  animation: sweep 3.2s linear infinite;
}

.composer.working::before {
  opacity: 1;
}

@keyframes sweep {
  from { background-position: 120% 0; }
  to { background-position: -120% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .composer::before {
    animation: none;
    background-position: 50% 0;
  }
}

.composer-icon {
  flex: 0 0 auto;
  font-size: 1rem;
  margin-top: 0.5rem;
  color: var(--composer-icon);
}

.composer-text {
  display: grid;
  flex: 1 1 auto;
  padding: 5px 0;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.375rem;
  color: var(--composer-text);
}

.composer-text > span {
  grid-area: 1 / 1;
}

.composer-sizer {
  visibility: hidden;
}

.composer-placeholder {
  font-weight: 500;
  color: var(--composer-placeholder);
}

/* as wide as the caret, which follows a request until it is sent, so a request wraps where its sizer does */
.composer-sizer::after {
  content: "";
  display: inline-block;
  width: 3px;
}

.caret {
  display: inline-block;
  width: 2px;
  height: 1.125rem;
  margin-left: 1px;
  vertical-align: -0.1875rem;
  background-color: var(--composer-ink);
  animation: blink 1s step-end infinite;
}

.caret.steady {
  animation: none;
}

@keyframes blink {
  50% { opacity: 0; }
}

.composer-step {
  flex: 0 0 auto;
  align-self: flex-end;
  font-size: 0.875rem;
  line-height: 2rem;
  font-variant-numeric: tabular-nums;
  color: var(--composer-step);
}

.composer-send {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  align-self: flex-end;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: color-mix(in srgb, var(--composer-ink) 16%, transparent);
  color: var(--composer-ink);
  font-size: 1rem;
  transition: background-color 0.3s ease, color 0.3s ease;
}

.composer.asking .composer-send,
.composer.sent .composer-send {
  background-color: var(--composer-ink);
  color: var(--composer-button-ink);
}

.composer.sent .composer-send {
  animation: press 0.35s ease;
}

@keyframes press {
  35% { transform: scale(0.84); }
}

.countdown {
  position: absolute;
  inset: -4px;
  width: 40px;
  height: 40px;
  transform: rotate(-90deg);
  pointer-events: none;
}

.countdown circle {
  fill: none;
  stroke: var(--composer-ink);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: countdown var(--countdown) linear forwards;
}

@keyframes countdown {
  to { stroke-dashoffset: 0; }
}

.spinner {
  display: block;
  width: 16px;
  height: 16px;
  border: 2px solid color-mix(in srgb, var(--composer-button-ink) 35%, transparent);
  border-top-color: var(--composer-button-ink);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (prefers-reduced-motion: reduce) {
  .spinner,
  .composer.asking,
  .composer.sent,
  .composer.sent .composer-send {
    animation: none;
  }

  .spinner {
    border-color: var(--composer-button-ink);
  }
}


/* the code and the page stay side by side down to 1024px; smaller code keeps the halves equal on a 13" laptop */
@media screen and (max-width: 1343px) {
  .window {
    --code-width: 600px;
  }

  .code-source {
    font-size: 0.8125rem;
  }
}

/* below 1024px the page's window goes under the code, with the composer between them; the code shows fewer lines,
   so the code, the request and the page fit on one screen */
@media screen and (max-width: 1023px) {
  .window {
    display: flex;
    flex-direction: column;
  }

  .window-body {
    display: flex;
    flex-direction: column;
  }

  .window-main {
    display: contents;
  }

  .code-source {
    --code-lines: min(var(--session-lines), 16);

    padding-top: 12px;
  }

  .composer {
    position: relative;
    bottom: auto;
  }

  .viewer {
    --playback-bottom: 16px;

    border-left: none;
    border-top: 1px solid var(--vp-c-divider);
  }

  /* mid-panel here, where the panel has no sheen */
  html.dark .viewer .window-header {
    background-image: linear-gradient(var(--surface) 0 0), var(--canvas-grain);
  }

  .result {
    aspect-ratio: 595 / 400;
    max-height: 440px;
  }
}

@media screen and (max-width: 760px) {
  .window-header {
    padding: 8px 16px;
  }

  .result {
    padding: 16px;
  }

  .code-source {
    --code-lines: min(var(--session-lines), 14);

    font-size: 0.75rem;
  }

  .composer {
    margin: 4px 16px 16px;
  }
}

/* phones: the section runs edge to edge, with no title bars, a compact composer and tighter line numbers */
@media screen and (max-width: 600px) {
  .quick-start {
    margin-inline: calc(var(--custom-page-gutter) * -1);
    border-radius: 0;
  }

  .window-header {
    display: none;
  }

  .code-source {
    padding-top: 16px;
  }

  .code-source :deep(.line) {
    padding-left: 12px;
  }

  .code-source :deep(.gutter) {
    margin-right: 8px;
  }

  .composer {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 12px;
    margin: 4px 12px 16px;
    padding-left: 14px;
  }

  .composer-icon,
  .composer-step {
    display: none;
  }

  /* in the paper's right margin, so it covers none of the prices */
  .viewer {
    --playback-right: 17px;
    --playback-bottom: 10px;
  }

  .composer-text {
    grid-column: 1;
    grid-row: 1;
  }

  .composer-send {
    grid-column: 2;
    grid-row: 1;
  }
}

</style>
