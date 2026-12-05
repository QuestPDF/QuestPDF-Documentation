<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { faChevronLeft, faCheck, faCopy, faUpRightAndDownLeftFromCenter } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import { useDotWings } from "../dotWings";
import "./GsBubbleGlow.css";
import { data } from "./steps.data";
import { holdSnap, useActiveIndex, useCopy, usePageKeys, useScrollSnap, useStepScroll } from "./useCopy";
import GsHero from "./GsHero.vue";
import GsSetup from "./GsSetup.vue";
import GsKeyHint from "./GsKeyHint.vue";
import GsClosing from "./GsClosing.vue";
import Gs2eCode from "./Gs2eCode.vue";
import PagePreview from "./PagePreview.vue";

/* PROTOTYPE 2f (2026-12-05): 2e with the code as in option 2: the whole file, only the method bodies the step leaves
   untouched folded (steps.data `folds`), instead of everything around the change. The stops, the landing stop of each
   step, the end-of-file stop and the panning are 2e's, so the page's scrolling reads through a long file and the next
   step never comes out of nowhere. The page's blue frame follows the bubble: hidden on a step's landing stop, it comes
   in as the bubble lights up, one "now" for both. */

/* a stop of the track: a step's bubble in focus, and how far the code is panned up there */
type Stop = { step: number; note: number; offset: number; landing?: boolean; before?: number };

const stops = ref<Stop[]>(data.steps.flatMap((s, step) => s.notes.map((_, note) => ({ step, note, offset: 0 }))));
const stopEls = ref<HTMLElement[]>([]);
const active = useActiveIndex(stopEls, 0.5);

/* reading the whole file: the stop it was opened from stays the current one */
const reading = ref(false);
const frozen = ref(0);
const current = computed(() => Math.min(reading.value ? frozen.value : active.value, stops.value.length - 1));
const step = computed(() => data.steps[stops.value[current.value].step]);
const noteIndex = computed(() => stops.value[current.value].note);

const firstOfStep = (index: number) => index === 0 || stops.value[index - 1].step !== stops.value[index].step;

/* a step's landing stop (see measure) is the step before it: the bubbles quiet, the bar one step short; the next
   stop lights the bubble and fills the bar */
const landing = computed(() => !!stops.value[current.value].landing && !reading.value);
/* the bar counts bubbles, not steps (33 in all): 2b is further on than 2a. Each bubble's bar shows its own place,
   the landing one the place before the step's first bubble */
const totalBubbles = data.steps.reduce((sum, s) => sum + s.notes.length, 0);
const bubblesBefore = computed(() => data.steps.slice(0, step.value.number - 1).reduce((sum, s) => sum + s.notes.length, 0));
const cardProgress = (index: number) => (landing.value && index === 0 ? bubblesBefore.value : bubblesBefore.value + index + 1) / totalBubbles;
const progress = computed(() => landing.value ? bubblesBefore.value / totalBubbles : cardProgress(noteIndex.value));
const progressFrom = ref(progress.value);

watch(progress, (now, before) => progressFrom.value = before);

const chapterOf = (s: typeof data.steps[number]) => data.chapters.find(chapter => chapter.id === s.chapter)?.title;
const chapterTitle = computed(() => chapterOf(step.value));

function stepLabel(s: typeof data.steps[number], index: number) {
  return s.notes.length > 1 ? `${s.number}${String.fromCharCode(97 + index)}` : String(s.number);
}

const track = ref<HTMLElement>();
useStepScroll(stopEls, active, track, 0.5);
useScrollSnap(stopEls, 0.5);

const preview = ref<InstanceType<typeof PagePreview>>();
usePageKeys(() => [preview.value]);

const { copied, copy } = useCopy();

/* the bubbles, as in 2c: a gap opened under the last line of each, the bubble in it. Code and bubbles ride together
   in `flow`, which the panning moves */
const codeClip = ref<HTMLElement>();
const flow = ref<HTMLElement>();
const measureLayer = ref<HTMLElement>();
const cards = ref<HTMLElement[]>([]);
const cardTops = ref<number[]>([]);
let anchors: HTMLElement[] = [];

const liveLines = () => [...(flow.value?.querySelectorAll<HTMLElement>(".live .line") ?? [])];

function openGaps() {
  const box = flow.value;

  if (!box)
    return;

  anchors.forEach(anchor => anchor.style.removeProperty("margin-bottom"));
  const lines = liveLines();

  anchors = step.value.notes.map((note, index) => {
    const anchor = lines[Math.min(note.to, lines.length) - 1];
    const card = cards.value.find(each => Number(each.dataset.index) === index);
    anchor?.style.setProperty("margin-bottom", `${(card?.offsetHeight ?? 0) + 28}px`);
    return anchor;
  });

  const top = box.getBoundingClientRect().top;
  cardTops.value = anchors.map(anchor => anchor ? anchor.getBoundingClientRect().bottom - top + 14 : -9999);
}

watch(step, () => anchors = [], { flush: "sync" });

/* the plan: every step laid out once, hidden, at the stage's size (the measure layer). A step that fits keeps one
   stop per bubble, the code unmoved. One that does not gets, per bubble, the pan that shows its first lines and its
   bubble together (or two stops, the lines' start and the bubble, when a block is taller than the stage), and stops
   in between wherever the code would move more than half the stage at once. */
function measure() {
  const clip = codeClip.value;
  const layer = measureLayer.value;

  if (!clip || !layer || reading.value || window.innerWidth < 960)
    return false;

  const stageHeight = clip.clientHeight;
  const chunk = stageHeight * 0.5;
  const plan: Stop[] = [];

  data.steps.forEach((s, index) => {
    const box = layer.querySelector<HTMLElement>(`[data-step="${index}"]`);
    const lines = [...(box?.querySelectorAll<HTMLElement>(".line") ?? [])];
    const bubbles = [...(box?.querySelectorAll<HTMLElement>(".m-card") ?? [])];
    const pane = box?.querySelector<HTMLElement>(".code-pane");

    if (!box || !pane || !lines.length) {
      s.notes.forEach((_, note) => plan.push({ step: index, note, offset: 0 }));
      return;
    }

    lines.forEach(line => line.style.removeProperty("margin-bottom"));
    s.notes.forEach((note, n) => lines[Math.min(note.to, lines.length) - 1]?.style.setProperty("margin-bottom", `${(bubbles[n]?.offsetHeight ?? 0) + 28}px`));

    const top = pane.getBoundingClientRect().top;
    const overflow = Math.max(0, pane.offsetHeight - stageHeight);

    /* a last bubble low on the stage: the code pans up until the file's end sits above the stage's bottom, so the
       reader sees there is nothing more before the next step comes. In the same notch that lights the bubble (its
       stop takes the pan; `before` keeps where it was, for the landing stop), unless the bubble's top would leave the
       stage: then, as in 2e, one more stop */
    const tail = (from: number) => {
      const n = s.notes.length - 1;
      const anchorBottom = lines[Math.min(s.notes[n].to, lines.length) - 1].getBoundingClientRect().bottom - top + 14;
      const bubbleBottom = anchorBottom + (bubbles[n]?.offsetHeight ?? 0);
      const end = pane.offsetHeight - stageHeight * 0.7;

      if (bubbleBottom - from <= stageHeight * 0.7 || end - from <= stageHeight * 0.15)
        return;

      const last = plan[plan.length - 1];

      if (anchorBottom - end >= 24 && last.step === index && last.note === n)
        plan[plan.length - 1] = { ...last, offset: end, before: last.before ?? last.offset };
      else
        plan.push({ step: index, note: n, offset: end });
    };

    if (overflow < 8) {
      s.notes.forEach((_, note) => plan.push({ step: index, note, offset: 0 }));
      tail(0);
      return;
    }

    const clamp = (value: number) => Math.min(overflow, Math.max(0, value));
    const own: Stop[] = [];
    let previous = 0;

    s.notes.forEach((note, n) => {
      const first = lines[Math.min(note.from, lines.length) - 1].getBoundingClientRect().top - top;
      const bubbleBottom = lines[Math.min(note.to, lines.length) - 1].getBoundingClientRect().bottom - top + 14 + (bubbles[n]?.offsetHeight ?? 0);
      const low = clamp(bubbleBottom + 32 - stageHeight);
      const high = clamp(first - 72);

      /* two stops (the lines' start, then the whole bubble) only when they are far apart: a small nudge between them
         read as a hiccup of the wheel; close together, one stop with the whole bubble in view */
      if (low <= high)
        own.push({ step: index, note: n, offset: previous = Math.min(high, Math.max(low, previous)) });
      else if (low - high < stageHeight * 0.35)
        own.push({ step: index, note: n, offset: previous = low });
      else {
        own.push({ step: index, note: n, offset: high });
        own.push({ step: index, note: n, offset: previous = low });
      }
    });

    own.forEach((stop, k) => {
      const last = plan[plan.length - 1];

      if (k > 0 && last.note === stop.note && Math.abs(last.offset - stop.offset) < stageHeight * 0.15)
        return;

      if (k > 0) {
        const gap = stop.offset - last.offset;
        const extra = Math.ceil(Math.abs(gap) / chunk) - 1;

        for (let e = 1; e <= extra; e++)
          plan.push({ step: index, note: last.note, offset: last.offset + gap * e / (extra + 1) });
      }

      plan.push(stop);
    });

    tail(plan[plan.length - 1].offset);
  });

  /* every step starts with a landing stop, a step "N − 1": the step's code is there, its bubble still quiet and the
     bar where the last step left it; the next notch lights the bubble and fills the bar. The reader arrives, looks,
     then reads, and a swing of the wheel (coming down from the video too) does not carry them through a step unseen */
  for (let i = plan.length - 1; i >= 0; i--)
    if (i === 0 || plan[i - 1].step !== plan[i].step)
      plan.splice(i, 0, { ...plan[i], offset: plan[i].before ?? plan[i].offset, landing: true });

  const changed = plan.length !== stops.value.length || plan.some((stop, i) => stop.step !== stops.value[i].step || stop.note !== stops.value[i].note || !!stop.landing !== !!stops.value[i].landing || Math.abs(stop.offset - stops.value[i].offset) > 1);

  if (changed)
    stops.value = plan;

  return changed;
}

/* between two stops of one step the code pans with the page's scrolling, in proportion: one native scroll for both */
let panFrame = 0;

function pan() {
  panFrame = 0;
  const box = flow.value;

  if (!box)
    return;

  /* the whole file: no glide in or out, so the line the reader looks at is measured where it really is */
  if (reading.value) {
    box.style.transition = "none";
    box.style.removeProperty("transform");
    glidingStep = -1;
    return;
  }

  const line = window.innerHeight * 0.5;
  const tops: number[] = [];

  for (const element of stopEls.value)
    tops[Number(element.dataset.index)] = element.getBoundingClientRect().top;

  /* 2f: the code does not follow the page pixel for pixel (a snapped scroll goes in stages: the notch, then the
     snap, and the code showed each as a small jump). It glides to the stop nearest the line in one eased move
     (the .flow transition), from the moment the page is past halfway to that stop. A new step's code comes in where
     it belongs, without the glide. */
  let index = 0, best = Infinity;

  tops.forEach((top, i) => {
    if (Math.abs(top - line) < best) {
      best = Math.abs(top - line);
      index = i;
    }
  });

  const here = stops.value[index];
  const shown = stops.value[current.value];
  const offset = here && here.step === shown.step ? here.offset : shown.offset;

  if (shown.step !== glidingStep) {
    glidingStep = shown.step;
    box.style.transition = "none";
    box.style.transform = `translateY(${-offset}px)`;
    void box.offsetHeight;
    box.style.removeProperty("transition");
    return;
  }

  box.style.transform = `translateY(${-offset}px)`;
}

let glidingStep = -1;

const schedulePan = () => panFrame ||= requestAnimationFrame(pan);

/* a new step: the code is folded anew (Gs2eCode's `ready`), then its gaps open and it takes its pan */
function onReady() {
  openGaps();
  pan();
}

/* the whole file: the line the reader was looking at stays where it was on the screen, the file opening around it */
let savedScroll = 0;

async function enterReading(line: number, viewTop: number) {
  if (reading.value)
    return;

  frozen.value = current.value;
  savedScroll = window.scrollY;
  holdSnap(600);
  reading.value = true;
  await nextTick();
  openGaps();
  const target = liveLines()[line - 1];

  if (target)
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - viewTop, behavior: "instant" });
}

function openFile() {
  const note = step.value.notes[noteIndex.value] ?? step.value.notes[0];
  const target = liveLines()[note.from - 1];
  enterReading(note.from, target?.getBoundingClientRect().top ?? window.innerHeight / 3);
}

let measureLater = false;

async function exitReading() {
  if (!reading.value)
    return;

  reading.value = false;
  await nextTick();
  openGaps();
  holdSnap(300);
  window.scrollTo({ top: savedScroll, behavior: "instant" });

  if (measureLater) {
    measureLater = false;
    replan();
  }

  pan();
}

/* from the file's end on to the next step: back to the step, then one stop on */
async function continueReading() {
  const from = frozen.value;
  await exitReading();
  const next = stops.value.findIndex((stop, i) => i > from && stop.step !== stops.value[from].step);
  const element = stopEls.value.find(each => Number(each.dataset.index) === next);

  if (element)
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.5 + 2, behavior: "smooth" });
}

/* while reading, Esc goes back; ↑ and ↓ scroll the file as the browser does, they do not walk the steps */
function onKey(event: KeyboardEvent) {
  if (!reading.value)
    return;

  if (event.key === "Escape") {
    event.preventDefault();
    exitReading();
  } else if (event.key === "ArrowUp" || event.key === "ArrowDown")
    event.stopPropagation();
}

/* a new size: plan again, and stay on the same bubble */
async function replan() {
  const before = stops.value[current.value];
  const within = (track.value?.getBoundingClientRect().top ?? 1) < window.innerHeight * 0.5;

  if (!measure() || !within)
    return;

  await nextTick();
  const index = stops.value.findIndex(stop => stop.step === before.step && stop.note === before.note);
  const element = stopEls.value.find(each => Number(each.dataset.index) === index);

  if (element) {
    holdSnap(300);
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.5 + 2, behavior: "instant" });
  }
}

let resizeTimer: ReturnType<typeof setTimeout> | undefined;

function onResize() {
  if (reading.value && window.innerWidth < 960)
    exitReading();

  openGaps();
  schedulePan();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => reading.value ? measureLater = true : replan(), 150);
}

onMounted(async () => {
  window.addEventListener("scroll", schedulePan, { passive: true });
  window.addEventListener("resize", onResize);
  window.addEventListener("keydown", onKey, true);
  await nextTick();
  await document.fonts?.ready;
  measure();
  await nextTick();
  openGaps();
  pan();
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", schedulePan);
  window.removeEventListener("resize", onResize);
  window.removeEventListener("keydown", onKey, true);
  cancelAnimationFrame(panFrame);
  clearTimeout(resizeTimer);
});

const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs8 gs2b gs2c gs2e gs2f texture-dots">
    <div class="content">
      <GsHero />

      <GsKeyHint pages />

      <div ref="track" class="track" :class="{ reading }">
        <!-- one block per stop (a bubble, or a pan of a step taller than the stage); a step's first block holds its
             text, the page's text on a narrow screen -->
        <div class="markers">
          <div class="snap-exit" aria-hidden="true"></div>
          <article v-for="(stop, index) of stops" :id="firstOfStep(index) ? data.steps[stop.step].id : undefined" :key="`${stop.step}-${index}`" ref="stopEls" :data-index="index" class="marker" :class="{ more: !firstOfStep(index) }">
            <template v-if="firstOfStep(index)">
              <h3><span class="n">{{ data.steps[stop.step].number }}</span>{{ data.steps[stop.step].title }}</h3>
              <p v-html="data.steps[stop.step].text"></p>
            </template>
          </article>
          <div class="snap-exit end" aria-hidden="true"></div>
        </div>

        <div class="stage">
          <div class="code-column">
            <!-- the two ways the code is handled: the whole file (or back to the step), and Copy -->
            <div class="tools">
              <button v-if="reading" type="button" class="ring back" @click="exitReading">
                <Icon :icon="faChevronLeft" />
                <span>Back to step {{ step.number }}</span>
                <kbd>Esc</kbd>
              </button>
              <button v-else type="button" class="ring" @click="openFile">
                <Icon :icon="faUpRightAndDownLeftFromCenter" />
                <span>Open file</span>
              </button>
              <button type="button" class="ring" :class="{ done: copied === step.code }" @click="copy(step.code)">
                <Icon :icon="copied === step.code ? faCheck : faCopy" />
                <span>{{ copied === step.code ? "Copied" : "Copy" }}</span>
              </button>
            </div>

            <div ref="codeClip" class="code-clip">
              <div ref="flow" class="flow">
                <Gs2eCode class="live" :html="step.fineHtml" :notes="step.notes" :folds="step.folds" :reading="reading" @ready="onReady" @open="enterReading" />

                <div v-for="(note, index) of step.notes" :key="`${step.id}-${index}`" ref="cards" :data-index="index" class="card" :class="{ quiet: landing || step.notes.length > 1 && index !== noteIndex }" :style="{ transform: `translateY(${cardTops[index] ?? -9999}px)` }">
                  <div class="card-body">
                    <header class="card-head">
                      <span class="chapter">{{ chapterTitle }}</span>
                      <span class="count">{{ stepLabel(step, index) }} / {{ data.steps.length }}</span>
                    </header>
                    <div class="progress" role="progressbar" :aria-valuenow="step.number" aria-valuemin="1" :aria-valuemax="data.steps.length" :aria-label="`Step ${step.number} of ${data.steps.length}`">
                      <span :style="{ '--from': progressFrom, '--to': cardProgress(index) }"></span>
                    </div>
                    <div class="card-main">
                      <h3 v-if="index === 0">{{ step.title }}</h3>
                      <p v-html="note.text"></p>
                      <details v-if="note.sample" class="sample" @toggle="openGaps">
                        <summary>{{ note.sample.title }}</summary>
                        <pre>{{ note.sample.code }}</pre>
                      </details>
                    </div>
                  </div>
                </div>
              </div>

              <!-- every step laid out once, unseen, at the stage's size: the plan of the stops is measured on it -->
              <div ref="measureLayer" class="measure" aria-hidden="true" inert>
                <div v-for="(s, i) of data.steps" :key="s.id" :data-step="i" class="m-step">
                  <Gs2eCode :html="s.fineHtml" :notes="s.notes" :folds="s.folds" />
                  <div v-for="(note, n) of s.notes" :key="n" class="m-card">
                    <div class="card-body">
                      <header class="card-head">
                        <span class="chapter">{{ chapterOf(s) }}</span>
                        <span class="count">{{ stepLabel(s, n) }} / {{ data.steps.length }}</span>
                      </header>
                      <div class="progress"></div>
                      <div class="card-main">
                        <h3 v-if="n === 0">{{ s.title }}</h3>
                        <p v-html="note.text"></p>
                        <details v-if="note.sample" class="sample">
                          <summary>{{ note.sample.title }}</summary>
                        </details>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="paper">
            <PagePreview ref="preview" fit edge :pages="step.pages" :focus="step.focusPage" :marks="landing ? [] : step.marks" />
          </div>
        </div>
      </div>

      <!-- reading the whole file: under it the way back, or on to the next step; the closing and the setup wait, so
           the file's end is not a fall into the install section -->
      <div v-if="reading" class="reading-end">
        <button type="button" class="ring" @click="exitReading">
          <Icon :icon="faChevronLeft" />
          <span>Back to step {{ step.number }}</span>
          <kbd>Esc</kbd>
        </button>
        <button v-if="step.number < data.steps.length" type="button" class="ring" @click="continueReading">
          <span>Continue to step {{ step.number + 1 }}</span>
        </button>
      </div>

      <template v-else>
        <GsClosing />

        <GsSetup compact class="setup after" />
      </template>
    </div>
  </div>
</template>

<style scoped>
.track {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

.markers,
.stage {
  grid-area: 1 / 1;
}

.markers {
  position: relative;
  padding-top: calc(50vh - var(--vp-nav-height) - 16px);
}

.marker,
.snap-exit {
  scroll-snap-align: start;
  scroll-margin-top: calc(50vh - 2px);
}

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

/* the code, cut off at the column's edge and fading there, as the bare code pane does */
.code-clip {
  position: absolute;
  inset: 0;
  overflow: clip;
  -webkit-mask-image: linear-gradient(transparent, #000 40px, #000 calc(100% - 64px), transparent);
  mask-image: linear-gradient(transparent, #000 40px, #000 calc(100% - 64px), transparent);
}

.flow {
  position: relative;
  will-change: transform;
  transition: transform 0.5s cubic-bezier(0.25, 0.8, 0.3, 1);
}

.measure {
  position: absolute;
  inset: 0 0 auto 0;
  visibility: hidden;
  pointer-events: none;
}

.m-step {
  position: absolute;
  inset: 0 0 auto 0;
}

.m-card {
  max-width: 640px;
  margin: 0 32px 0 48px;
}

.m-card .card-body {
  animation: none;
}

/* the whole file: in the page's flow, every fold open, the page beside it sticky */
.track.reading .markers,
.track.reading .measure {
  display: none;
}

.track.reading .stage {
  position: static;
  height: auto;
  align-items: flex-start;
}

.track.reading .code-column {
  height: auto;
}

.track.reading .code-clip {
  position: relative;
  inset: auto;
  overflow: visible;
  -webkit-mask-image: none;
  mask-image: none;
}

.track.reading .flow {
  transform: none !important;
}

.track.reading .paper {
  position: sticky;
  top: calc(var(--vp-nav-height) + 16px + 24px);
  height: calc(100vh - var(--vp-nav-height) - 32px - 64px);
}

/* the controls over the code: delicate rings, blue on hover. On the stage at the top right; while reading they
   stay at the top as the file goes by, Back on the left, Copy on the right */
.tools {
  position: absolute;
  top: 8px;
  left: 48px;
  right: 24px;
  z-index: 4;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  height: 0;
  pointer-events: none;
}

.track.reading .tools {
  position: sticky;
  top: calc(var(--vp-nav-height) + 24px);
  justify-content: space-between;
}

/* under the whole file: back, or on to the next step */
.reading-end {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin: 32px 0 50vh;
}

.ring {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  padding: 0 12px;
  font-size: 0.8125rem;
  color: var(--vp-c-text-2);
  background-color: color-mix(in srgb, var(--vp-c-bg) 72%, transparent);
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  pointer-events: auto;
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}

.ring :deep(.icon) {
  width: 12px;
  height: 12px;
}

.ring:hover {
  border-color: #1976D2;
  color: #1976D2;
  background-color: color-mix(in srgb, #1976D2 8%, var(--vp-c-bg));
}

html.dark .ring:hover {
  border-color: #64B5F6;
  color: #64B5F6;
}

.ring.done {
  color: #43A047;
}

.ring kbd {
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  padding: 0 4px;
  font-family: var(--vp-font-family-base);
  font-size: 0.6875rem;
  line-height: 1rem;
  color: var(--vp-c-text-3);
}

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

.card.quiet .card-body {
  border-color: var(--vp-c-divider);
}

html.dark .card-body {
  border-color: color-mix(in srgb, #64B5F6 40%, var(--vp-c-divider));
  box-shadow: 0 12px 32px -14px rgba(0, 0, 0, 0.7);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 36px;
  padding: 6px 18px;
  background-color: var(--vp-c-bg-alt);
}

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
  transition: transform 0.5s ease, background-color 0.3s; /* within one bubble too: step "0" to step 1 */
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

.setup.after {
  margin: var(--section-gap, 72px) 0 48px;
}
</style>
