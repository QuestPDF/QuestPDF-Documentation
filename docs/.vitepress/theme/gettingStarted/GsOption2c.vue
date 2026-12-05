<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useDotWings } from "../dotWings";
import "./GsBubbleGlow.css";
import { data } from "./steps.data";
import { useActiveIndex, usePageKeys, useScrollSnap, useStepScroll } from "./useCopy";
import GsHero from "./GsHero.vue";
import GsSetup from "./GsSetup.vue";
import GsKeyHint from "./GsKeyHint.vue";
import GsClosing from "./GsClosing.vue";
import CodePane from "./CodePane.vue";
import PagePreview from "./PagePreview.vue";

/* PROTOTYPE 2c "Code locked": 2b with scroll snap (a marker per bubble, useScrollSnap), the wheel over the code
   scrolling only the code (overscroll-behavior: contain, a blue glow at its ends), and a progress bar in the bubble (2026-12-05). The comprehension test found no sense of
   where you are in the tutorial: "2a / 22" alone did not do it. The strip's bottom edge is a hairline that fills up
   with the steps done, as the line under the page in the former option 6; on a new step it grows from where the last
   one ended. */
/* the stops of the track: one per bubble, in order (a step with three bubbles has three) */
/* each step starts with a landing stop, a step "N − 1" (as in 2e): the step's code is there, its bubbles quiet, the
   bar where the last step left it; the next notch lights the bubble and fills the bar */
const stops = data.steps.flatMap((s, stepIndex) => [
  { step: stepIndex, note: 0, landing: true },
  ...s.notes.map((_, note) => ({ step: stepIndex, note, landing: false })),
]);
const stopEls = ref<HTMLElement[]>([]);
const active = useActiveIndex(stopEls, 0.5);
const step = computed(() => data.steps[stops[active.value].step]);

/* the bubble in focus: the stop the scrolling (or ↑/↓) reached */
const noteIndex = computed(() => stops[active.value].note);

/* the share of the tutorial done, and where the last step left it, for the bar to grow from */
/* the bar counts bubbles, not steps (33 in all): 2b is further on than 2a; each bubble's bar shows its own place */
const totalBubbles = data.steps.reduce((sum, s) => sum + s.notes.length, 0);
const bubblesBefore = computed(() => data.steps.slice(0, step.value.number - 1).reduce((sum, s) => sum + s.notes.length, 0));
const landing = computed(() => stops[active.value].landing);
const cardProgress = (index: number) => (landing.value && index === 0 ? bubblesBefore.value : bubblesBefore.value + index + 1) / totalBubbles;
const progress = computed(() => landing.value ? bubblesBefore.value / totalBubbles : cardProgress(noteIndex.value));
const progressFrom = ref(progress.value);

watch(progress, (now, before) => progressFrom.value = before);

/* the chapter the step belongs to, named beside the step count */
const chapterTitle = computed(() => data.chapters.find(chapter => chapter.id === step.value.chapter)?.title);

/* a step's number in a bubble: 2a, 2b … when the step has several, 5 when it has one */
function stepLabel(index: number) {
  return step.value.notes.length > 1 ? `${step.value.number}${String.fromCharCode(97 + index)}` : String(step.value.number);
}

const track = ref<HTMLElement>();
/* ↓ and ↑ go from stop to stop, as one wheel notch does */
useStepScroll(stopEls, active, track, 0.5);
useScrollSnap(stopEls, 0.5);

/* ← and → turn the pages of a step with more than one */
const preview = ref<InstanceType<typeof PagePreview>>();
usePageKeys(() => [preview.value]);

/* one bubble per note (steps.data.ts: the step's text split by the lines it is about), as inline comments in a code
   review: the code scrolls to the first note, opens a gap after the last line of each (a margin on that line), each
   bubble sits in its gap and rides along while the code scrolls. Nothing of the code is covered. */
const codeColumn = ref<HTMLElement>();
const cards = ref<HTMLElement[]>([]);
const cardTops = ref<number[]>([]);
let anchors: HTMLElement[] = [];
let body: HTMLElement | null = null;
let frame = 0;

/* the bubble the code scrolls to: its block's start, or for a long block its last lines, so the bubble is in view */
const focusNote = computed(() => step.value.notes[noteIndex.value] ?? step.value.notes[0]);

function openGaps() {
  const column = codeColumn.value;

  if (!column)
    return;

  anchors.forEach(anchor => anchor.style.removeProperty("margin-bottom"));
  const lines = column.querySelectorAll<HTMLElement>(".body .line");

  anchors = step.value.notes.map((note, index) => {
    const anchor = lines[Math.min(note.to, lines.length) - 1];
    const card = cards.value.find(each => Number(each.dataset.index) === index);
    anchor?.style.setProperty("margin-bottom", `${(card?.offsetHeight ?? 0) + 28}px`);
    return anchor;
  });

  place();
}

function place() {
  frame = 0;
  const column = codeColumn.value;

  if (!column)
    return;

  const top = column.getBoundingClientRect().top;
  cardTops.value = anchors.map(anchor => anchor ? anchor.getBoundingClientRect().bottom - top + 14 : -9999);

  if (readerScrolled) {
    readerScrolled = false;
    focusFromCode();

    if ((body?.scrollTop ?? 1) <= 0)
      quietFromCode();
  }
}

const schedule = () => frame ||= requestAnimationFrame(place);

/* reading the code of a step with several bubbles lights the bubble the reader has scrolled to (the one nearest the
   middle of the code), and the page moves to that bubble's stop at once, quietly, so the next notch beside the code
   goes on from there. The code stays where the reader put it: it glides to a bubble only when the page picks the
   bubble (`codeLine`). The code never scrolls the page (overscroll-behavior: contain), so this cannot run on into
   another step, as it did in the morning's attempt. */
const codeLine = ref(Math.max(focusNote.value.from, focusNote.value.to - 8));
let gliding = false;
let glideTimer: ReturnType<typeof setTimeout> | undefined;
let readerScrolled = false;
let focusSetByCode = false;

function glide() {
  gliding = true;
  clearTimeout(glideTimer);
  cancelAnimationFrame(codeFrame);
  codeFrame = 0;
  codeGoal = null;
  glideTimer = setTimeout(() => gliding = false, 1000);
}

/* on every stop the page moves to (the landing stop to the lit bubble too, the same bubble), unless the code moved
   the page there itself */
watch(active, async (now, before) => {
  if (focusSetByCode && stops[now]?.step === stops[before]?.step) {
    focusSetByCode = false;
    return;
  }

  focusSetByCode = false;
  codeGoal = null;
  glide();
  codeLine.value = 0;   /* a change for CodePane even when the line is the same as before */
  await nextTick();
  codeLine.value = Math.max(focusNote.value.from, focusNote.value.to - 8);
});

/* which way the reader last moved the code: a step's single bubble lights only when they read on down */
let lastCodeTop = 0;
let codeDirection: 1 | -1 = 1;

const onCodeScroll = () => {
  const now = body?.scrollTop ?? 0;
  codeDirection = now >= lastCodeTop ? 1 : -1;
  lastCodeTop = now;

  if (!gliding)
    readerScrolled = true;

  schedule();
};

function focusFromCode() {
  const column = codeColumn.value;

  /* one bubble: reading on down the code lights it (from the landing stop), as a step with several lights the one
     scrolled to; going back up does not */
  if (!column || step.value.notes.length < 2 && (!landing.value || codeDirection < 0))
    return;

  const middle = column.clientHeight * 0.5;
  let best = noteIndex.value, bestDistance = Infinity;

  cardTops.value.forEach((cardTop, index) => {
    const card = cards.value.find(each => Number(each.dataset.index) === index);
    const distance = Math.abs(cardTop + (card?.offsetHeight ?? 0) / 2 - middle);

    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });

  /* at the code's bottom, read down to it: the step's last bubble, even when it never reaches the middle (a short
     file: 2b stays below the middle, 2a nearer to it) */
  if (body && codeDirection > 0 && body.scrollTop + body.clientHeight >= body.scrollHeight - 1)
    best = step.value.notes.length - 1;

  if (best === noteIndex.value && !landing.value)
    return;

  const stopIndex = stops.findIndex(stop => stop.step === stops[active.value].step && stop.note === best && !stop.landing);
  const element = stopEls.value.find(each => Number(each.dataset.index) === stopIndex);

  if (!element)
    return;

  focusSetByCode = stopIndex !== active.value;
  window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.5 + 2, behavior: "instant" });
}

/* the reverse: the reader scrolls the code back up to its top, so the step's bubbles go quiet and the page moves to
   the step's landing stop; the next notch up beside the code goes straight to the step before */
function quietFromCode() {
  if (landing.value)
    return;

  const stopIndex = stops.findIndex(stop => stop.step === stops[active.value].step && stop.landing);
  const element = stopEls.value.find(each => Number(each.dataset.index) === stopIndex);

  if (!element)
    return;

  focusSetByCode = stopIndex !== active.value;
  window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.5 + 2, behavior: "instant" });
}

/* over the code the wheel scrolls only the code, never the page (overscroll-behavior: contain on it), so reading
   the file never moves to another step; the steps move with the wheel beside the code, or with ↑/↓. A bubble
   rides on the code, so the wheel over one scrolls the code too. Pushing on at the code's top or bottom lights a blue
   glow at that edge, as Android does, so the end is seen, not guessed. */
const glow = ref<0 | 1 | -1>(0);
let glowTimer: ReturnType<typeof setTimeout> | undefined;

/* the code's own smooth scrolling: the notches add up to one goal and the code eases towards it frame by frame. The
   browser's smooth scrollBy restarted its animation on every notch, losing part of each one and stuttering */
let codeGoal: number | null = null;
let codeFrame = 0;

function scrollCode(pixels: number) {
  if (!body)
    return;

  const max = body.scrollHeight - body.clientHeight;
  codeGoal = Math.min(max, Math.max(0, (codeGoal ?? body.scrollTop) + pixels));
  codeFrame ||= requestAnimationFrame(stepCode);
}

function stepCode() {
  codeFrame = 0;

  if (!body || codeGoal === null)
    return;

  const before = body.scrollTop;
  const gap = codeGoal - before;

  /* at least a whole pixel a frame: the browser rounds scrollTop, so the last fractions of the ease were lost and the
     code stopped a few pixels short of its goal (never at its end: no glow, the last bubble never lit) */
  if (Math.abs(gap) <= 1) {
    body.scrollTop = codeGoal;
    codeGoal = null;
    return;
  }

  body.scrollTop = before + Math.sign(gap) * Math.max(1, Math.round(Math.abs(gap) * 0.22));

  /* the code cannot move further (its end, or a size change): stop here */
  if (body.scrollTop === before) {
    codeGoal = null;
    return;
  }

  codeFrame = requestAnimationFrame(stepCode);
}

function onCodeWheel(event: WheelEvent) {
  if (!body || event.ctrlKey || event.deltaY === 0)
    return;

  const pixels = event.deltaMode === 1 ? event.deltaY * 40 : event.deltaMode === 2 ? event.deltaY * body.clientHeight : event.deltaY;

  const direction = pixels > 0 ? 1 : -1;
  const atEnd = direction > 0 ? body.scrollTop + body.clientHeight >= body.scrollHeight - 1 : body.scrollTop <= 0;

  /* the code is scrolled here, never by the browser: a browser scroll latches the wheel to the code for the rest of
     the gesture, so a notch given just after moving onto the strip beside it still scrolled the code while the page
     moved too. A notch glides, a touchpad's small steps follow at once */
  event.preventDefault();

  if (!atEnd) {
    scrollCode(pixels);
    return;
  }

  /* at the end: the code stays, the page stays (the wheel never reaches it from here), the glow lights */
  glow.value = direction;

  /* pushing on at the code's end, down: the code cannot move, but the reader has read the step: its last bubble
     lights (codeDirection says down) */
  if (direction > 0) {
    codeDirection = 1;
    focusFromCode();
  }

  /* pushing on at the code's top: back to the step's landing stop, its bubbles quiet */
  if (direction < 0)
    quietFromCode();
  clearTimeout(glowTimer);
  glowTimer = setTimeout(() => glow.value = 0, 450);
}

/* a new step re-renders the code (the old gaps go with it): open the gaps again once the new cards are measured */
watch(step, async () => {
  anchors = [];
  await nextTick();
  openGaps();
}, { flush: "post" });

onMounted(() => {
  body = codeColumn.value?.querySelector(".body") ?? null;
  body?.addEventListener("scroll", onCodeScroll, { passive: true });
  codeColumn.value?.addEventListener("wheel", onCodeWheel, { passive: false });
  window.addEventListener("resize", openGaps);
  openGaps();
});

onBeforeUnmount(() => {
  body?.removeEventListener("scroll", onCodeScroll);
  clearTimeout(glideTimer);
  cancelAnimationFrame(codeFrame);
  codeColumn.value?.removeEventListener("wheel", onCodeWheel);
  clearTimeout(glowTimer);
  window.removeEventListener("resize", openGaps);
  cancelAnimationFrame(frame);
});

/* the dot wings beside the header, as on the homepage and the Companion App page */
const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs8 gs2b gs2c texture-dots">
    <div class="content">
      <GsHero />

      <GsKeyHint pages />

      <div ref="track" class="track">
        <!-- one block per bubble: it drives the stage while scrolling; a step's first block holds its text, which is the
             page's text on a narrow screen. The two exits are snap stops just outside the first and the last one -->
        <div class="markers">
          <div class="snap-exit" aria-hidden="true"></div>
          <article v-for="(stop, index) of stops" :id="stop.landing ? data.steps[stop.step].id : undefined" :key="`${stop.step}-${stop.note}-${stop.landing}`" ref="stopEls" :data-index="index" class="marker" :class="{ more: !stop.landing }">
            <template v-if="stop.landing">
              <h3><span class="n">{{ data.steps[stop.step].number }}</span>{{ data.steps[stop.step].title }}</h3>
              <p v-html="data.steps[stop.step].text"></p>
            </template>
          </article>
          <div class="snap-exit end" aria-hidden="true"></div>
        </div>

        <div class="stage">
          <div ref="codeColumn" class="code-column">
            <!-- the code and its bubbles, cut off at the column's edge; the glows stay outside, free to reach the menu bar
                 and the window's bottom -->
            <div class="code-clip">
              <CodePane bare class="code" :html="step.fineHtml" :code="step.code" :folds="step.folds" no-fold-toggle :scroll-to="codeLine" />

              <div v-for="(note, index) of step.notes" :key="`${step.id}-${index}`" ref="cards" :data-index="index" class="card" :class="{ quiet: landing || step.notes.length > 1 && index !== noteIndex }" :style="{ transform: `translateY(${cardTops[index] ?? -9999}px)` }">
                <div class="card-body">
                  <!-- the chapter on the left (the lines are right above the bubble, no need to name them), the step's number
                       on the right (2a, 2b when a step has several bubbles) -->
                  <header class="card-head">
                    <span class="chapter">{{ chapterTitle }}</span>
                    <span class="count">{{ stepLabel(index) }} / {{ data.steps.length }}</span>
                  </header>
                  <div class="progress" role="progressbar" :aria-valuenow="step.number" aria-valuemin="1" :aria-valuemax="data.steps.length" :aria-label="`Step ${step.number} of ${data.steps.length}`">
                    <span :style="{ '--from': progressFrom, '--to': cardProgress(index) }"></span>
                  </div>
                  <div class="card-main">
                    <h3 v-if="index === 0">{{ step.title }}</h3>
                    <p v-html="note.text"></p>
                    <!-- the shape of the reader's own data, folded; opening it makes the bubble taller, so its gap grows -->
                    <details v-if="note.sample" class="sample" @toggle="openGaps">
                      <summary>{{ note.sample.title }}</summary>
                      <pre>{{ note.sample.code }}</pre>
                    </details>
                  </div>
                </div>
              </div>
            </div>

            <!-- the end of the code, as Android shows it: a blue glow at the edge the wheel pushes against -->
            <div class="edge-glow top" :class="{ on: glow === -1 }" aria-hidden="true"></div>
            <div class="edge-glow bottom" :class="{ on: glow === 1 }" aria-hidden="true"></div>
          </div>

          <div class="paper">
            <PagePreview ref="preview" fit edge :pages="step.pages" :focus="step.focusPage" :marks="landing ? [] : step.marks" />
          </div>
        </div>
      </div>

      <GsClosing />

      <!-- the video and the code first; installing comes after, once the reader has seen what they get -->
      <GsSetup compact class="setup after" />
    </div>
  </div>
</template>

<style scoped>
/* the stage and the markers share one grid cell: the markers give the height, the stage sticks inside it */
.track {
  display: grid;
  grid-template-columns: minmax(0, 1fr); /* as wide as the page, never as wide as the longest line of code */
}

.markers,
.stage {
  grid-area: 1 / 1;
}


/* step 1 starts the moment the stage sticks: its marker reaches the middle of the window (where a step becomes the
   current one) just as the track's top reaches the stage's sticky top. Without it, step 1 lasted one wheel notch,
   and going back to it scrolled up into the video. */
.markers {
  position: relative;
  padding-top: calc(50vh - var(--vp-nav-height) - 16px);
}

/* the snap stops: the browser brings each marker's top to just above the middle of the window, where it becomes the
   current one (the same place ↑/↓ scroll it to) */
.marker,
.snap-exit {
  scroll-snap-align: start;
  scroll-margin-top: calc(50vh - 2px);
}

/* the ways out: a stop a little above step 1 (back towards the video) and one well into the last marker (on to the
   closing line); landing on either turns the snapping off */
.snap-exit {
  position: absolute;
  top: calc(50vh - var(--vp-nav-height) - 16px - 10vh);
  height: 0;
}

.snap-exit.end {
  top: auto;
  bottom: 70vh;
}

.marker {
  height: 55vh;
  opacity: 0;
  pointer-events: none;
}

.marker:last-of-type {
  height: 100vh;
}

/* two columns: the code takes what the page leaves; the page is as tall as the stage allows */
.stage {
  position: sticky;
  top: calc(var(--vp-nav-height) + 16px);
  align-self: start;
  display: flex;
  gap: 40px;
  height: calc(100vh - var(--vp-nav-height) - 32px);
}

.code-column {
  position: relative;
  flex: 1;
  min-width: 0;
  height: 100%;
}

.code-clip {
  position: absolute;
  inset: 0;
  overflow: clip;
}

.code {
  height: 100%;
}

.code :deep(.body) {
  overscroll-behavior: contain;
}

.edge-glow {
  position: absolute;
  left: 0;
  right: 0;
  z-index: 3;
  height: 120px; /* room for the long, eased fade */
  -webkit-mask-image: linear-gradient(to right, transparent, #000 30%, #000 70%, transparent);
  mask-image: linear-gradient(to right, transparent, #000 30%, #000 70%, transparent);
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.45s ease;
}

/* the blue of the glows in the page's corners (--canvas-glow, CustomPages.css), fading out the same way; a little
   stronger in the dark, where the glow is small */
.edge-glow {
  --edge-glow: color-mix(in srgb, #4DA3FF 36%, transparent);
}

html.dark .edge-glow {
  --edge-glow: color-mix(in srgb, #2196F3 32%, transparent);
}

.edge-glow.top {
  top: -16px;
  /* eased to nothing over the whole radius (a straight fade ending at 70% left a visible half-circle) */
  background: radial-gradient(ellipse 50% 100% at 50% 0%, var(--edge-glow),
      color-mix(in srgb, var(--edge-glow) 78%, transparent) 20%,
      color-mix(in srgb, var(--edge-glow) 46%, transparent) 40%,
      color-mix(in srgb, var(--edge-glow) 20%, transparent) 60%,
      color-mix(in srgb, var(--edge-glow) 6%, transparent) 80%,
      transparent);
}

.edge-glow.bottom {
  bottom: -16px;
  background: radial-gradient(ellipse 50% 100% at 50% 100%, var(--edge-glow),
      color-mix(in srgb, var(--edge-glow) 78%, transparent) 20%,
      color-mix(in srgb, var(--edge-glow) 46%, transparent) 40%,
      color-mix(in srgb, var(--edge-glow) 20%, transparent) 60%,
      color-mix(in srgb, var(--edge-glow) 6%, transparent) 80%,
      transparent);
}

.edge-glow.on {
  opacity: 1;
  transition-duration: 0.12s;
}

/* the copy button on the code itself, centred between the bubbles' ring and the scrollbar */
.code :deep(.bar) {
  position: absolute;
  top: 36px;
  right: 13px;
  z-index: 2;
  padding: 0;
}

.code :deep(.copy) {
  border: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg);
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}

.code :deep(.copy:hover) {
  border-color: #1976D2;
  color: #1976D2;
  background-color: color-mix(in srgb, #1976D2 8%, var(--vp-c-bg));
}

html.dark .code :deep(.copy:hover) {
  border-color: #64B5F6;
  color: #64B5F6;
}

/* the bubble: in the gap the code opens under the change, from the code's indent to near the scrollbar; scrolled
   out of the code's view, it is cut off at the column's edge like the code itself */
.card {
  position: absolute;
  top: 0;
  left: 48px;
  right: 32px;
  z-index: 1;
  max-width: 640px;
}

.card-body {
  position: relative;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, #1976D2 45%, var(--vp-c-divider));
  border-radius: 12px;
  background-color: var(--vp-c-bg-soft);
  box-shadow: 0 12px 32px -14px rgba(16, 24, 40, 0.3);
  animation: bubble-in 0.3s ease;
}

/* of several bubbles, the ones not in focus step back: a neutral border */
.card.quiet .card-body {
  border-color: var(--vp-c-divider);
}

html.dark .card-body {
  border-color: color-mix(in srgb, #64B5F6 40%, var(--vp-c-divider));
  box-shadow: 0 12px 32px -14px rgba(0, 0, 0, 0.7);
}

/* the strip on top: the chapter, then the count; its bottom edge is the progress bar */
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 36px;
  padding: 6px 18px;
  background-color: var(--vp-c-bg-alt);
}

/* a hairline across the bubble, filling up as you go; no handle, the wheel and the keys are the control */
.progress {
  height: 2px;
  background-color: var(--vp-c-divider);
}

.progress span {
  display: block;
  height: 100%;
  background-color: #1976D2;
  transform-origin: left;
  transform: scaleX(var(--to));
  animation: progress-grow 0.5s ease;
  transition: transform 0.5s ease, background-color 0.3s;
}

html.dark .progress span {
  background-color: #64B5F6;
}

.card.quiet .progress span {
  background-color: var(--vp-c-text-3);
}

@keyframes progress-grow {
  from { transform: scaleX(var(--from)); }
}

.card-main {
  padding: 12px 18px 14px;
}

.sample {
  margin-top: 10px;
}

.sample summary {
  width: fit-content;
  font-size: 0.8125rem;
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: color 0.2s;
}

.sample summary:hover {
  color: #1976D2;
}

html.dark .sample summary:hover {
  color: #64B5F6;
}

.sample pre {
  margin: 8px 0 0;
  max-height: 260px;
  overflow: auto;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 10px 12px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.75rem;
  line-height: 1.25rem;
  background-color: var(--vp-c-bg);
}

.chapter {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.card.quiet .chapter {
  color: var(--vp-c-text-3);
}

.count {
  font-size: 0.75rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-3);
}

@keyframes bubble-in {
  from { opacity: 0; translate: 0 -4px; }
}

.card-body h3,
.marker h3 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 8px;
  font-size: 1.0625rem;
  line-height: 1.5rem;
}

.card-body p {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.375rem;
}

.card-body :deep(code) {
  border-radius: 4px;
  padding: 1px 4px;
  font-size: 0.85em;
  color: var(--vp-code-color);
  background-color: var(--vp-code-bg);
}

/* the step number as a tinted chip, as in option 3 */
.n {
  flex: none;
  border-radius: 6px;
  padding: 1px 8px;
  font-size: 0.8125rem;
  font-weight: 700;
  line-height: 1.375rem;
  color: #1976D2;
  background-color: color-mix(in srgb, #1976D2 12%, transparent);
}

html.dark .n {
  color: #64B5F6;
}

/* the page floats beside the code, as tall as the stage less some air, at its own width */
.paper {
  flex: none;
  height: calc(100% - 64px);
  aspect-ratio: 210 / 297;
  max-width: 42%;
  margin-top: 24px;
}

.paper :deep(.page-preview) {
  height: 100%;
}

/* dark theme: the white page dimmed to the docs' example images (opacity 0.75 on the dark background,
   VitepressAdjustments.css), as brightness so the shadow and background do not show through it */
html.dark .paper :deep(.page-preview) {
  filter: brightness(0.78);
}

/* the page's shadow falls below it, not to its sides: a drop-shadow spread 40px sideways and darkened the strip
   between the code and the page into a second background colour */
.paper :deep(.sheet) {
  box-shadow: 0 30px 44px -24px rgba(0, 0, 0, 0.55);
}

/* EXPERIMENT (dark theme): the light theme's shadow as a negative, a faint cool glow, more of it below the page */
html.dark .paper :deep(.sheet) {
  box-shadow:
      0 0 36px -6px rgba(200, 220, 255, 0.07),
      0 30px 48px -22px rgba(200, 220, 255, 0.12);
}

/* narrow screens: no stage, the markers are the page */
@media (max-width: 959px) {
  .stage {
    display: none;
  }

  .markers {
    padding-top: 0;
  }

  .marker.more,
  .snap-exit {
    display: none;
  }

  .marker {
    height: auto;
    padding: 24px 0;
    opacity: 1;
    pointer-events: auto;
  }
}

/* the setup under the tutorial, after the code */
.setup.after {
  margin: var(--section-gap, 72px) 0 48px;
}
</style>
