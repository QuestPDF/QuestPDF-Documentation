<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { data, type Step } from "./steps.data";
import CodePane from "./CodePane.vue";
import type { FrameMetrics } from "./Gs2dRope";

/* PROTOTYPE 2d: one step's whole Program.cs at its full height (no scrollbar of its own), with its bubbles in the gaps
   the code opens under the lines each is about, as in 2b/2c. The page moves it as a whole (a transform: the camera),
   so the bubbles sit in the file's own coordinates and never need placing while scrolling. It reports its height and
   where each bubble is whenever that changes (folding on mount, a method opened, a sample unfolded, a new width). */
const props = defineProps<{
  step: Step;
  index: number;
  total: number;
  chapterTitle?: string;
  note: number;         /* the bubble in focus, −1 when the step is not the current one */
}>();

const emit = defineEmits<{ metrics: [index: number, metrics: FrameMetrics] }>();

const root = ref<HTMLElement>();
const cards = ref<HTMLElement[]>([]);
const cardTops = ref<number[]>([]);
let anchors: HTMLElement[] = [];
let observer: ResizeObserver | undefined;
let frame = 0;

/* the bar counts bubbles, not steps (33 in all): 2b is further on than 2a; each bubble's bar grows from the place
   before it to its own */
const totalBubbles = data.steps.reduce((sum, s) => sum + s.notes.length, 0);
const bubblesBefore = computed(() => data.steps.slice(0, props.step.number - 1).reduce((sum, s) => sum + s.notes.length, 0));
const cardProgress = (index: number) => (bubblesBefore.value + index + 1) / totalBubbles;

function stepLabel(index: number) {
  return props.step.notes.length > 1 ? `${props.step.number}${String.fromCharCode(97 + index)}` : String(props.step.number);
}

function measure() {
  frame = 0;
  const element = root.value;

  if (!element || element.offsetWidth === 0)
    return;

  /* the gaps: a margin under the last line of each note, as tall as its bubble and some air */
  anchors.forEach(anchor => anchor.style.removeProperty("margin-bottom"));
  const lines = element.querySelectorAll<HTMLElement>(".body .line");

  anchors = props.step.notes.map((note, index) => {
    const anchor = lines[Math.min(note.to, lines.length) - 1];
    const card = cards.value.find(each => Number(each.dataset.index) === index);
    anchor?.style.setProperty("margin-bottom", `${(card?.offsetHeight ?? 0) + 28}px`);
    return anchor;
  });

  const top = element.getBoundingClientRect().top;
  cardTops.value = anchors.map(anchor => anchor ? anchor.getBoundingClientRect().bottom - top + 14 : 0);

  const tops = props.step.notes.map((note, index) => {
    const line = lines[Math.max(0, Math.min(note.from, lines.length) - 1)];
    const box = line?.getBoundingClientRect();
    return box && box.height > 0 ? box.top - top : cardTops.value[index] - 40;
  });

  const bottoms = props.step.notes.map((_, index) => {
    const card = cards.value.find(each => Number(each.dataset.index) === index);
    return cardTops.value[index] + (card?.offsetHeight ?? 0);
  });

  emit("metrics", props.index, { height: element.offsetHeight, tops, bottoms });
}

const schedule = () => frame ||= requestAnimationFrame(measure);

onMounted(() => {
  /* the code folds itself a moment after mounting, and opening a method or a sample changes the height: watch the
     code itself (the bubbles are absolute, so the gaps are what makes room for them) */
  observer = new ResizeObserver(schedule);
  const code = root.value?.querySelector(".code-pane");

  if (code)
    observer.observe(code);

  cards.value.forEach(card => observer?.observe(card));
  schedule();
});

onBeforeUnmount(() => {
  observer?.disconnect();
  cancelAnimationFrame(frame);
});

defineExpose({ measure: schedule });
</script>

<template>
  <div ref="root" class="gs2d-frame" :class="{ current: note >= 0 }">
    <CodePane bare class="code" :html="step.fineHtml" :code="step.code" :folds="step.folds" no-fold-toggle />

    <div v-for="(text, index) of step.notes" :key="index" ref="cards" :data-index="index" class="card" :class="{ quiet: note >= 0 && step.notes.length > 1 && index !== note, lit: index === note }" :style="{ transform: `translateY(${cardTops[index] ?? 0}px)` }">
      <div class="card-body">
        <header class="card-head">
          <span class="chapter">{{ chapterTitle }}</span>
          <span class="count">{{ stepLabel(index) }} / {{ total }}</span>
        </header>
        <div class="progress" role="progressbar" :aria-valuenow="step.number" aria-valuemin="1" :aria-valuemax="total" :aria-label="`Step ${step.number} of ${total}`">
          <!-- keyed on the focus, so the hairline grows again from the last step's share when this step comes in -->
          <span :key="String(note >= 0)" :style="{ '--from': cardProgress(index - 1), '--to': cardProgress(index) }"></span>
        </div>
        <div class="card-main">
          <h3 v-if="index === 0">{{ step.title }}</h3>
          <p v-html="text.text"></p>
          <details v-if="text.sample" class="sample">
            <summary>{{ text.sample.title }}</summary>
            <pre>{{ text.sample.code }}</pre>
          </details>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gs2d-frame {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  visibility: hidden;
  pointer-events: none;
  will-change: transform, opacity;
}

/* the whole file, unclipped: the pane around it does the clipping and the fading at its edges */
.code :deep(.body) {
  overflow: visible;
  mask-image: none;
}

.code :deep(.bar) {
  display: none;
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
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background-color: var(--vp-c-bg-soft);
  box-shadow: 0 12px 32px -14px rgba(16, 24, 40, 0.3);
  transition: border-color 0.25s;
}

/* the bubble in focus: the blue border of 2b/2c; the others of its step step back */
.card.lit .card-body {
  border-color: color-mix(in srgb, #1976D2 45%, var(--vp-c-divider));
}

html.dark .card-body {
  box-shadow: 0 12px 32px -14px rgba(0, 0, 0, 0.7);
}

html.dark .card.lit .card-body {
  border-color: color-mix(in srgb, #64B5F6 40%, var(--vp-c-divider));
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
  background-color: var(--vp-c-text-3);
  transform-origin: left;
  transform: scaleX(var(--to));
  transition: background-color 0.25s;
}

.card.lit .progress span {
  background-color: #1976D2;
  animation: progress-grow 0.5s ease;
}

html.dark .card.lit .progress span {
  background-color: #64B5F6;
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
  color: var(--vp-c-text-3);
  transition: color 0.25s;
}

.card.lit .chapter {
  color: var(--vp-c-text-2);
}

.count {
  font-size: 0.75rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-3);
}

.card-body h3 {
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
</style>
