<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { faChevronDown } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import { useDotWings } from "../dotWings";
import { data } from "./steps.data";
import { useActiveIndex, usePageKeys, useStepScroll } from "./useCopy";
import GsHero from "./GsHero.vue";
import GsSetup from "./GsSetup.vue";
import GsKeyHint from "./GsKeyHint.vue";
import GsClosing from "./GsClosing.vue";
import CodePane from "./CodePane.vue";
import PagePreview from "./PagePreview.vue";

/* PROTOTYPE 2 "Annotated code": two columns, the whole file wide and frameless, the page beside it. The step's
   description sits in the code as review comments do on GitHub: one bubble under each place the step changed, a
   strip on top naming its lines ("Lines 13–18"), the text about those lines only. The bubbles ride along while the
   code scrolls: the eye goes from the text straight to its code, never across columns. The first bubble carries the
   step's title, the step count and the buttons. Scrolling the page moves through the steps (an invisible track of
   one block per step, as in option 3); the text of every step stays in the page for search and llms.txt, and is what
   shows on a narrow screen. */
const stepEls = ref<HTMLElement[]>([]);
const active = useActiveIndex(stepEls, 0.5);
const step = computed(() => data.steps[active.value]);

/* the lines a bubble is about, as GitHub names them over a review comment; step 1 marks nothing, so its one bubble is
   about the whole file */
function linesLabel(note: { from: number; to: number }) {
  if (step.value.number === 1)
    return { word: "Whole file", range: "" };

  return note.from === note.to ? { word: "Line", range: String(note.from) } : { word: "Lines", range: `${note.from}–${note.to}` };
}

/* the chapter the step belongs to, named beside the step count */
const chapterTitle = computed(() => data.chapters.find(chapter => chapter.id === step.value.chapter)?.title);

/* ↓ and ↑ (the keys and the two buttons in the first bubble) walk through a step's bubbles before moving to the next
   step, so a bubble below the fold is never skipped; arriving from a later step lands on the last bubble */
const noteIndex = ref(0);

watch(step, (now, before) => {
  noteIndex.value = before && now.number < before.number ? now.notes.length - 1 : 0;
}, { flush: "sync" });

function within(direction: 1 | -1) {
  const next = noteIndex.value + direction;

  if (next < 0 || next >= step.value.notes.length)
    return false;

  noteIndex.value = next;
  return true;
}

/* a step's number in a bubble: 2a, 2b … when the step has several, 5 when it has one */
function stepLabel(index: number) {
  return step.value.notes.length > 1 ? `${step.value.number}${String.fromCharCode(97 + index)}` : String(step.value.number);
}

const track = ref<HTMLElement>();
const { current, step: move } = useStepScroll(stepEls, active, track, 0.5, within);

/* the arrows move to another bubble (or step) on every click, so the button pressed leaves the page: a mouse click
   never focuses it (mousedown.prevent in the template), else the lost focus lands on the menu's button with a ring;
   from the keyboard, the focus follows to the same arrow in the bubble now in focus */
function press(direction: 1 | -1, event: MouseEvent) {
  const fromKeyboard = (event.currentTarget as HTMLElement | null)?.matches(":focus-visible");
  move(direction);

  if (fromKeyboard)
    setTimeout(() => codeColumn.value?.querySelector<HTMLElement>(`.card:not(.quiet) .mini[data-direction="${direction}"]`)?.focus({ preventScroll: true }), 950);
}

const atStart = computed(() => current.value === 0 && noteIndex.value === 0);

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
}

const schedule = () => frame ||= requestAnimationFrame(place);

/* a new step re-renders the code (the old gaps go with it): open the gaps again once the new cards are measured */
watch(step, async () => {
  anchors = [];
  await nextTick();
  openGaps();
}, { flush: "post" });

onMounted(() => {
  body = codeColumn.value?.querySelector(".body") ?? null;
  body?.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", openGaps);
  openGaps();
});

onBeforeUnmount(() => {
  body?.removeEventListener("scroll", schedule);
  window.removeEventListener("resize", openGaps);
  cancelAnimationFrame(frame);
});

/* the dot wings beside the header, as on the homepage and the Companion App page */
const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs8 texture-dots">
    <div class="content">
      <GsHero />

      <GsKeyHint pages />

      <div ref="track" class="track">
        <!-- one block per step: it drives the stage while scrolling, and is the page's text on a narrow screen -->
        <div class="markers">
          <article v-for="(s, index) of data.steps" :id="s.id" :key="s.id" ref="stepEls" :data-index="index" class="marker">
            <h3><span class="n">{{ s.number }}</span>{{ s.title }}</h3>
            <p v-html="s.text"></p>
          </article>
        </div>

        <div class="stage">
          <div ref="codeColumn" class="code-column">
            <CodePane bare class="code" :html="step.fineHtml" :code="step.code" :folds="step.folds" no-fold-toggle :scroll-to="Math.max(focusNote.from, focusNote.to - 8)" />

            <div v-for="(note, index) of step.notes" :key="`${step.id}-${index}`" ref="cards" :data-index="index" class="card" :class="{ quiet: step.notes.length > 1 && index !== noteIndex }" :style="{ transform: `translateY(${cardTops[index] ?? -9999}px)` }">
              <div class="card-body">
                <!-- as a review comment on GitHub: on the left only the lines it is about; on the right where you are, in one
                     place: the step's number (2a, 2b when a step has several bubbles). The bubble in focus also carries the
                     chapter and the way to the next and the previous bubble or step: the controls follow the focus, one
                     set on screen at a time. The first bubble carries the step's title -->
                <header class="card-head">
                  <span class="lines">{{ linesLabel(note).word }} <span v-if="linesLabel(note).range" class="range">{{ linesLabel(note).range }}</span></span>
                  <nav class="bubble-nav" aria-label="Steps">
                    <span class="count"><template v-if="index === noteIndex"><span class="chapter">{{ chapterTitle }}</span> · </template>{{ stepLabel(index) }} / {{ data.steps.length }}</span>
                    <template v-if="index === noteIndex">
                    <button type="button" class="mini" data-direction="-1" aria-label="Previous" title="Previous (↑)" :disabled="atStart" @mousedown.prevent @click="press(-1, $event)"><Icon class="up" :icon="faChevronDown" /></button>
                    <button type="button" class="mini" data-direction="1" aria-label="Next" title="Next (↓)" @mousedown.prevent @click="press(1, $event)"><Icon :icon="faChevronDown" /></button>
                    </template>
                  </nav>
                </header>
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

          <div class="paper">
            <PagePreview ref="preview" fit edge :pages="step.pages" :focus="step.focusPage" :marks="step.marks" />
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
  padding-top: calc(50vh - var(--vp-nav-height) - 16px);
}

.marker {
  height: 55vh;
  opacity: 0;
  pointer-events: none;
}

.marker:last-child {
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
  overflow: clip;
  flex: 1;
  min-width: 0;
  height: 100%;
}

.code {
  height: 100%;
}

/* the copy button on the code itself, clear of the scrollbar */
.code :deep(.bar) {
  position: absolute;
  top: 36px;
  right: 24px;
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

/* the strip on top, as GitHub's "Comment on lines +56 to +61": which lines, then the count and the buttons */
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 41px;  /* as tall with the step buttons as without them */
  padding: 6px 10px 6px 18px;
  border-bottom: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg-alt);
}

.lines {
  font-size: 0.75rem;
  color: var(--vp-c-text-2);
}

/* the numbers in the green of the added lines they point at */
.range {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: #2E7D32;
}

html.dark .range {
  color: #81C784;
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

.bubble-nav {
  display: flex;
  align-items: center;
  gap: 6px;
}

.chapter {
  font-weight: 500;
  color: var(--vp-c-text-3);
}

.count {
  margin-right: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-3);
}

/* small delicate rings that light up blue, as the step buttons in option 3b */
.mini {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 50%;
  font-size: 0.6875rem;
  color: var(--vp-c-text-2);
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}

.mini:hover:not(:disabled) {
  border-color: #1976D2;
  color: #1976D2;
  background-color: color-mix(in srgb, #1976D2 8%, transparent);
}

html.dark .mini:hover:not(:disabled) {
  border-color: #64B5F6;
  color: #64B5F6;
}

.mini:disabled {
  opacity: 0.35;
  cursor: default;
}

.mini .up {
  transform: rotate(180deg);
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
  filter: drop-shadow(0 24px 40px rgba(0, 0, 0, 0.35));
}

.paper :deep(.page-preview) {
  height: 100%;
}

.paper :deep(.sheet) {
  box-shadow: none;
}

/* narrow screens: no stage, the markers are the page */
@media (max-width: 959px) {
  .stage {
    display: none;
  }

  .markers {
    padding-top: 0;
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
