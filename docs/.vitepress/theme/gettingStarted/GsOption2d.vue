<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { faCheck, faCopy } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import { useDotWings } from "../dotWings";
import "./GsBubbleGlow.css";
import { data } from "./steps.data";
import { useCopy, usePageKeys } from "./useCopy";
import GsHero from "./GsHero.vue";
import GsSetup from "./GsSetup.vue";
import GsKeyHint from "./GsKeyHint.vue";
import GsClosing from "./GsClosing.vue";
import PagePreview from "./PagePreview.vue";
import Gs2dFrame from "./Gs2dFrame.vue";
import { buildRope, evaluate, locate, type FrameMetrics, type Rope, type RopeState } from "./Gs2dRope";

/* PROTOTYPE 2d "Camera on a rope" (2026-12-05): one scroll for everything. The stage sticks as in 2b/2c (the whole
   Program.cs on the left, the page on the right), but the code has no scrollbar of its own: the window's scroll moves
   it, one pixel for one pixel, wherever the pointer is. Each step pans its whole file from top to bottom, pausing
   (the code still) where each bubble is in view; that bubble lights up. At the bottom of a file the next step's file
   rises in from below as the old one rises out, both still moving 1:1, so the code never jumps. The track is as tall
   as all those pans and pauses together (Gs2dRope.ts); it is measured from the files themselves and measured again
   when a method is opened, keeping the code in view where it was. No snapping, no wheel handling. */
const steps = data.steps;
const notesPerStep = steps.map(step => step.notes.length);

const current = ref(0);
const note = ref(0);
const step = computed(() => steps[current.value]);

function chapterOf(index: number) {
  return data.chapters.find(chapter => chapter.id === steps[index].chapter)?.title;
}

/* how long the code rests on a bubble, and how long a handover takes, in pixels of scroll */
const DWELL = 220;
const HAND = 260;

const root = ref<HTMLElement>();
const track = ref<HTMLElement>();
const stage = ref<HTMLElement>();
const clip = ref<HTMLElement>();
const frames = ref<InstanceType<typeof Gs2dFrame>[]>([]);
const trackHeight = ref(0);
const anchorTops = ref<number[]>([]);

const metrics: (FrameMetrics | undefined)[] = [];
let rope: Rope | undefined;
let state: RopeState | undefined;
let stickyTop = 0;
let shown = new Set<number>();
let rebuildFrame = 0;

/* the track position: 0 the moment the stage sticks */
function position() {
  return track.value ? stickyTop - track.value.getBoundingClientRect().top : 0;
}

function frameElement(index: number) {
  return (frames.value.find(each => each.$props.index === index)?.$el ?? null) as HTMLElement | null;
}

/* the camera: written straight into the styles in the scroll event, so the code moves in the same frame as the page */
function apply() {
  if (!rope)
    return;

  state = evaluate(rope, notesPerStep, position());
  const now = new Set<number>();
  const top = state.frames.reduce((best, each) => each.opacity > best.opacity ? each : best, state.frames[0]);

  for (const view of state.frames) {
    const element = frameElement(view.index);

    if (!element)
      continue;

    now.add(view.index);
    element.style.visibility = view.opacity > 0 ? "visible" : "hidden";
    element.style.opacity = String(view.opacity);
    element.style.transform = `translate3d(0, ${-view.cam}px, 0)`;
    element.style.pointerEvents = view === top ? "auto" : "none";
    element.style.zIndex = view === top ? "2" : "1";
  }

  for (const index of shown) {
    if (now.has(index))
      continue;

    const element = frameElement(index);
    element?.style.setProperty("visibility", "hidden");
    element?.style.setProperty("pointer-events", "none");
  }

  shown = now;
  current.value = state.step;
  note.value = state.note;
}

/* the files' sizes changed (mounting, a method opened, a sample unfolded, a new window): lay the track out again, and
   move the window by what changed above, so the code stays where the reader is looking */
function rebuild() {
  rebuildFrame = 0;
  const height = clip.value?.clientHeight ?? 0;

  if (!height || !stage.value)
    return;

  stickyTop = parseFloat(getComputedStyle(stage.value).top) || 0;
  const before = rope;
  const was = state;
  const p = position();
  rope = buildRope(metrics, notesPerStep, height, DWELL, HAND);
  trackHeight.value = rope.total + stage.value.offsetHeight;
  anchorTops.value = rope.stepStarts;

  if (before && was && p > 0 && p < before.total) {
    const target = locate(before, was, rope);

    if (target !== undefined && Math.abs(target - p) > 0.5)
      window.scrollBy({ top: target - p, behavior: "instant" });
  }

  apply();
}

const scheduleRebuild = () => rebuildFrame ||= requestAnimationFrame(rebuild);

function onMetrics(index: number, value: FrameMetrics) {
  metrics[index] = value;
  scheduleRebuild();
}

/* ↑ and ↓ go from bubble to bubble (the pauses), with a smooth scroll; outside the track they are left alone */
function onKey(event: KeyboardEvent) {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !rope)
    return;

  if ((event.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]") || window.innerWidth < 960)
    return;

  const p = position();
  const down = event.key === "ArrowDown";

  if (p < -window.innerHeight / 2 || p > rope.total + 8)
    return;

  const target = down ? rope.stops.find(stop => stop > p + 4) : [...rope.stops].reverse().find(stop => stop < p - 4);

  if (target === undefined)
    return;

  event.preventDefault();
  window.scrollBy({ top: target - p, behavior: "smooth" });
}

/* the copy button floats on the pane, for the file in view */
const { copied, copy } = useCopy();

/* ← and → turn the pages of a step with more than one */
const preview = ref<InstanceType<typeof PagePreview>>();
usePageKeys(() => [preview.value]);

let resizeObserver: ResizeObserver | undefined;

onMounted(() => {
  window.addEventListener("scroll", apply, { passive: true });
  window.addEventListener("keydown", onKey);
  resizeObserver = new ResizeObserver(() => {
    scheduleRebuild();
    frames.value.forEach(each => each.measure());
  });

  if (clip.value)
    resizeObserver.observe(clip.value);
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", apply);
  window.removeEventListener("keydown", onKey);
  resizeObserver?.disconnect();
  cancelAnimationFrame(rebuildFrame);
});

useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs8 gs2b gs2d texture-dots">
    <div class="content">
      <GsHero />

      <GsKeyHint pages />

      <div ref="track" class="track" :style="{ '--track': `${trackHeight}px` }">
        <!-- one block per step: on a wide screen an invisible anchor at the step's first pause (for links to a step), on a
             narrow one the step's text, which is the page there -->
        <div class="markers">
          <article v-for="(each, index) of steps" :id="each.id" :key="each.id" class="marker" :style="{ '--at': `${anchorTops[index] ?? 0}px` }">
            <h3><span class="n">{{ each.number }}</span>{{ each.title }}</h3>
            <p v-html="each.text"></p>
          </article>
        </div>

        <div ref="stage" class="stage">
          <div class="code-column">
            <div ref="clip" class="code-clip">
              <Gs2dFrame v-for="(each, index) of steps" :key="each.id" ref="frames" :step="each" :index="index" :total="steps.length" :chapter-title="chapterOf(index)" :note="index === current ? note : -1" @metrics="onMetrics" />
            </div>

            <button type="button" class="copy" :class="{ done: copied === step.code }" @click="copy(step.code)">
              <Icon :icon="copied === step.code ? faCheck : faCopy" />
              <span>{{ copied === step.code ? "Copied" : "Copy" }}</span>
            </button>
          </div>

          <div class="paper">
            <PagePreview ref="preview" fit edge :pages="step.pages" :focus="step.focusPage" :marks="step.marks" />
          </div>
        </div>
      </div>

      <GsClosing />

      <GsSetup compact class="setup after" />
    </div>
  </div>
</template>

<style scoped>
/* the stage and the markers share one grid cell: the track is as tall as the rope, the stage sticks inside it */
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
  height: var(--track);
}

/* an anchor: a link to a step lands on its first pause */
.marker {
  position: absolute;
  top: var(--at);
  left: 0;
  height: 0;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
  scroll-margin-top: calc(var(--vp-nav-height) + 16px);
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

/* the window onto the file: no scrollbar, the code fading out at the top and the bottom as in 2b/2c */
.code-clip {
  position: absolute;
  inset: 0;
  overflow: clip;
  -webkit-mask-image: linear-gradient(transparent, #000 40px, #000 calc(100% - 88px), transparent);
  mask-image: linear-gradient(transparent, #000 40px, #000 calc(100% - 88px), transparent);
}

.copy {
  position: absolute;
  top: 20px;
  right: 24px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 4px 10px;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--vp-c-text-2);
  background-color: var(--vp-c-bg);
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}

.copy:hover {
  border-color: #1976D2;
  color: #1976D2;
  background-color: color-mix(in srgb, #1976D2 8%, var(--vp-c-bg));
}

html.dark .copy:hover {
  border-color: #64B5F6;
  color: #64B5F6;
}

.copy.done {
  color: #43A047;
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

.marker h3 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 8px;
  font-size: 1.0625rem;
  line-height: 1.5rem;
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

/* narrow screens: no stage, the steps' text is the page */
@media (max-width: 959px) {
  .stage {
    display: none;
  }

  .markers {
    height: auto;
  }

  .marker {
    position: static;
    height: auto;
    overflow: visible;
    padding: 24px 0;
    opacity: 1;
    pointer-events: auto;
    scroll-margin-top: var(--vp-nav-height);
  }
}

.setup.after {
  margin: var(--section-gap, 72px) 0 48px;
}
</style>
