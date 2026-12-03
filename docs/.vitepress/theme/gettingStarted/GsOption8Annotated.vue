<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { faChevronDown } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import { useDotWings } from "../dotWings";
import { data } from "./steps.data";
import { useActiveIndex, usePageKeys, useStepScroll } from "./useCopy";
import GsHero from "./GsHero.vue";
import GsSetup from "./GsSetup.vue";
import CodePane from "./CodePane.vue";
import PagePreview from "./PagePreview.vue";

/* PROTOTYPE 2 "Annotated code": two columns, the whole file wide and frameless, the page beside it. The step's
   description is a speech bubble under the lines the step added, like a comment in a code review, and it rides
   along while the code scrolls to them: the eye goes from the text straight to its code, never across columns.
   Scrolling the page moves through the steps (an invisible track of one block per step, as in option 3); the text
   of every step stays in the page for search and llms.txt, and is what shows on a narrow screen. */
const stepEls = ref<HTMLElement[]>([]);
const active = useActiveIndex(stepEls, 0.5);
const step = computed(() => data.steps[active.value]);

/* ↑ / ↓ on the keyboard, and the two buttons in the bubble, move one step */
const track = ref<HTMLElement>();
const { current, go } = useStepScroll(stepEls, active, track);

/* ← and → turn the pages of a step with more than one */
const preview = ref<InstanceType<typeof PagePreview>>();
usePageKeys(() => [preview.value]);

/* the card is a speech bubble under the step's main change (its biggest block of added lines), as an inline
   comment in a code review: the code scrolls to that block, opens a gap after its last line (a margin on that line),
   the bubble sits in the gap with its arrow pointing up at the change, and it rides along while the code scrolls.
   Nothing of the code is covered. The first step adds nothing marked, so its bubble follows the last line. */
const codeColumn = ref<HTMLElement>();
const card = ref<HTMLElement>();
const cardTop = ref(0);
let anchor: HTMLElement | null = null;
let body: HTMLElement | null = null;
let frame = 0;

/* the last line of the step's main change (steps.data.ts: its biggest block of added lines, using lines aside); the
   code scrolls to the block's start, or for a long block to its last lines, so the bubble under it is in view */
function findAnchor(column: HTMLElement) {
  const lines = column.querySelectorAll<HTMLElement>(".body .line");
  return lines[Math.min(step.value.mainChange.to, lines.length) - 1] ?? null;
}

function openGap() {
  const column = codeColumn.value;

  if (!column || !card.value)
    return;

  anchor?.style.removeProperty("margin-bottom");
  anchor = findAnchor(column);
  anchor?.style.setProperty("margin-bottom", `${card.value.offsetHeight + 28}px`);
  place();
}

function place() {
  frame = 0;
  const column = codeColumn.value;

  if (!column || !anchor)
    return;

  cardTop.value = anchor.getBoundingClientRect().bottom - column.getBoundingClientRect().top + 14;
}

const schedule = () => frame ||= requestAnimationFrame(place);

/* a new step re-renders the code (the old gap goes with it): open the gap again once the new card is measured */
watch(step, async () => {
  anchor = null;
  await nextTick();
  openGap();
}, { flush: "post" });

onMounted(() => {
  body = codeColumn.value?.querySelector(".body") ?? null;
  body?.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", openGap);
  openGap();
});

onBeforeUnmount(() => {
  body?.removeEventListener("scroll", schedule);
  window.removeEventListener("resize", openGap);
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
            <CodePane bare class="code" :html="step.html" :code="step.code" :folds="step.folds" no-fold-toggle :scroll-to="Math.max(step.mainChange.from, step.mainChange.to - 8)" />

            <div ref="card" class="card" :style="{ transform: `translateY(${cardTop}px)` }">
              <div :key="step.id" class="card-body">
                <!-- where you are, and the way to the next and the previous step, in the bubble's top right corner -->
                <nav class="bubble-nav" aria-label="Steps">
                  <span class="count">{{ step.number }} / {{ data.steps.length }}</span>
                  <button type="button" class="mini" aria-label="Previous step" :disabled="current === 0" @click="go(current - 1)"><Icon class="up" :icon="faChevronDown" /></button>
                  <button type="button" class="mini" aria-label="Next step" :disabled="current === data.steps.length - 1" @click="go(current + 1)"><Icon :icon="faChevronDown" /></button>
                </nav>
                <h3>{{ step.title }}</h3>
                <p v-html="step.text"></p>
                <p v-if="step.number === 2" class="milestone">Your first PDF is ready. Next: turn it into a real invoice.</p>
              </div>
            </div>
          </div>

          <div class="paper">
            <PagePreview ref="preview" fit edge :pages="step.pages" :focus="step.focusPage" :marks="step.marks" />
          </div>
        </div>
      </div>

      <!-- the video and the code first; installing comes after, once the reader has seen what they get -->
      <GsSetup compact class="setup after" />
    </div>
  </div>
</template>

<style scoped>
/* the stage and the markers share one grid cell: the markers give the height, the stage sticks inside it */
.track {
  display: grid;
}

.markers,
.stage {
  grid-area: 1 / 1;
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
  border: 1px solid color-mix(in srgb, #1976D2 45%, var(--vp-c-divider));
  border-radius: 12px;
  padding: 14px 18px;
  background-color: var(--vp-c-bg-soft);
  box-shadow: 0 12px 32px -14px rgba(16, 24, 40, 0.3);
  animation: bubble-in 0.3s ease;
}

/* the arrow, a small square turned on its corner, sharing the bubble's border: it points up at the change */
.card-body::before {
  content: "";
  position: absolute;
  top: -7px;
  left: 28px;
  width: 12px;
  height: 12px;
  rotate: 45deg;
  border-top: 1px solid color-mix(in srgb, #1976D2 45%, var(--vp-c-divider));
  border-left: 1px solid color-mix(in srgb, #1976D2 45%, var(--vp-c-divider));
  background-color: var(--vp-c-bg-soft);
}

html.dark .card-body {
  border-color: color-mix(in srgb, #64B5F6 40%, var(--vp-c-divider));
  box-shadow: 0 12px 32px -14px rgba(0, 0, 0, 0.7);
}

html.dark .card-body::before {
  border-color: color-mix(in srgb, #64B5F6 40%, var(--vp-c-divider));
}

.bubble-nav {
  position: absolute;
  top: 10px;
  right: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.card-body h3 {
  padding-right: 130px;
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

.milestone {
  margin-top: 8px !important;
  font-weight: 600;
  color: #7E57C2 !important;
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

  .marker {
    height: auto;
    padding: 24px 0;
    opacity: 1;
    pointer-events: auto;
  }
}

/* the setup under the tutorial, after the code */
.setup.after {
  margin: 120px 0 48px;
}
</style>
