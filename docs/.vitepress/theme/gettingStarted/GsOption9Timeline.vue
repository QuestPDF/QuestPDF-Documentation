<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { faChevronLeft, faChevronRight } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import { useDotWings } from "../dotWings";
import { data } from "./steps.data";
import GsHero from "./GsHero.vue";
import GsSetup from "./GsSetup.vue";
import CodePane from "./CodePane.vue";
import PagePreview from "./PagePreview.vue";

/* PROTOTYPE 1 "Timeline": no long scroll. Across the top, the 19 steps as dots on a line, grouped by chapter; under
   it, full width, the step's title and text (always as tall as the longest, so nothing below jumps); then the code
   (60%) and the page (40%). The dots, the arrows beside the line and ← / → move between the steps. */
const index = ref(0);
const step = computed(() => data.steps[index.value]);
const chapterIndex = computed(() => data.chapters.findIndex(chapter => chapter.id === step.value.chapter));
const go = (to: number) => index.value = Math.max(0, Math.min(data.steps.length - 1, to));

/* how much of a chapter's line is filled: up to the current step's dot; a chapter behind it is full, one ahead empty */
function fill(steps: number[]) {
  const first = steps[0], last = steps[steps.length - 1], n = index.value + 1;
  return last === first ? (n >= first ? 1 : 0) : Math.max(0, Math.min(1, (n - first) / (last - first)));
}

/* the keys act while the bench is in view, and never inside a text field */
const bench = ref<HTMLElement>();

function onKey(event: KeyboardEvent) {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
    return;

  if ((event.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]"))
    return;

  const box = bench.value?.getBoundingClientRect();

  if (!box || box.bottom < window.innerHeight * 0.3 || box.top > window.innerHeight * 0.7)
    return;

  event.preventDefault();
  go(index.value + (event.key === "ArrowRight" ? 1 : -1));
}

onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => window.removeEventListener("keydown", onKey));

/* the dot wings beside the header, as on the homepage and the Companion App page */
const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs9 texture-dots">
    <div class="content">
      <GsHero />

      <section ref="bench" class="bench">
        <!-- the steps as dots on one line, the chapters named over their stretch -->
        <nav class="timeline" aria-label="Steps">
          <button type="button" class="ring" aria-label="Previous step" :disabled="index === 0" @click="go(index - 1)"><Icon :icon="faChevronLeft" /></button>

          <div class="line">
            <div v-for="(chapter, c) of data.chapters" :key="chapter.id" class="chapter" :class="{ current: c === chapterIndex }" :style="{ flexGrow: chapter.steps.length }">
              <span class="chapter-title">{{ chapter.title }}</span>
              <div class="dots" :style="{ '--fill': fill(chapter.steps) }">
                <button v-for="n of chapter.steps" :key="n" type="button" class="dot"
                        :class="{ done: n - 1 < index, current: n - 1 === index }"
                        :aria-label="`Step ${n}: ${data.steps[n - 1].title}`" :title="`${n}. ${data.steps[n - 1].title}`"
                        @click="go(n - 1)"></button>
              </div>
            </div>
          </div>

          <button type="button" class="ring" aria-label="Next step" :disabled="index === data.steps.length - 1" @click="go(index + 1)"><Icon :icon="faChevronRight" /></button>
        </nav>

        <div class="work">
          <!-- every step's text in one grid cell, only the current one visible: as tall as the longest, and all the
               text stays in the page -->
          <div class="caption">
            <div v-for="(s, i) of data.steps" :key="s.id" class="text" :class="{ shown: i === index }" :aria-hidden="i !== index">
              <h3><span class="n">{{ s.number }}</span>{{ s.title }}</h3>
              <p v-html="s.text"></p>
            </div>
          </div>

          <CodePane barless class="code" :html="step.html" :code="step.code" :folds="step.folds" :scroll-to="step.firstChange" />
          <div class="page">
            <PagePreview fit edge :pages="step.pages" :focus="step.focusPage" :marks="step.marks" />
          </div>
        </div>
      </section>

      <p class="hint"><kbd>←</kbd><kbd>→</kbd> move between the steps</p>

      <!-- the video and the code first; installing comes after, once the reader has seen what they get -->
      <GsSetup compact class="setup after" />
    </div>
  </div>
</template>

<style scoped>
/* the bench fills the window below the navbar; the code and the page take what the timeline and the text leave */
.bench {
  display: flex;
  flex-direction: column;
  gap: 24px;
  height: calc(100vh - var(--vp-nav-height) - 64px);
  min-height: 640px;
}

.timeline {
  display: flex;
  align-items: flex-end;
  gap: 20px;
}

.line {
  flex: 1;
  display: flex;
  gap: 14px;
  min-width: 0;
}

.chapter {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.chapter-title {
  overflow: hidden;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: var(--vp-c-text-3);
  transition: color 0.2s;
}

.chapter.current .chapter-title {
  color: #1976D2;
}

html.dark .chapter.current .chapter-title {
  color: #64B5F6;
}

/* the dots sit on a thin line that runs through the chapter */
.dots {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 22px;
}

.dots::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 2px;
  margin-top: -1px;
  border-radius: 1px;
  background-color: var(--vp-c-divider);
}

/* the filled part of the line, in the blue of the dots behind */
.dots::after {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  width: calc(var(--fill) * 100%);
  height: 2px;
  margin-top: -1px;
  border-radius: 1px;
  background-color: #1976D2;
  transition: width 0.35s ease;
}

html.dark .dots::after {
  background-color: #64B5F6;
}

.dot {
  position: relative;
  z-index: 1;
  width: 12px;
  height: 12px;
  border: 2px solid var(--vp-c-divider);
  border-radius: 50%;
  background-color: var(--vp-c-bg);
  transition: transform 0.2s, border-color 0.2s, background-color 0.2s;
}

.dot.done {
  border-color: #1976D2;
  background-color: #1976D2;
}

html.dark .dot.done {
  border-color: #64B5F6;
  background-color: #64B5F6;
}

.dot.current {
  transform: scale(1.6);
  border-color: #1976D2;
  background-color: var(--vp-c-bg);
  box-shadow: 0 0 0 4px color-mix(in srgb, #1976D2 16%, transparent);
}

.dot:hover:not(.current) {
  transform: scale(1.3);
  border-color: #1976D2;
}

/* delicate, see-through, a ring that lights up blue on hover */
.ring {
  flex: none;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 50%;
  font-size: 0.9375rem;
  color: var(--vp-c-text-2);
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}

.ring:hover:not(:disabled) {
  border-color: #1976D2;
  color: #1976D2;
  background-color: color-mix(in srgb, #1976D2 8%, transparent);
}

html.dark .ring:hover:not(:disabled) {
  border-color: #64B5F6;
  color: #64B5F6;
}

.ring:disabled {
  opacity: 0.35;
  cursor: default;
}

.caption {
  flex: none;
  display: grid;
}

.caption .text {
  grid-area: 1 / 1;
  visibility: hidden;
}

.caption .text.shown {
  visibility: visible;
}

.text h3 {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 8px;
  font-size: 1.375rem;
  line-height: 1.875rem;
}

.text p {
  margin: 0;
  max-width: 80ch;
}

.text :deep(code) {
  border-radius: 4px;
  padding: 2px 5px;
  font-size: 0.875em;
  color: var(--vp-code-color);
  background-color: var(--vp-code-bg);
}

/* the step number as a tinted chip, as in option 3 */
.n {
  flex: none;
  border-radius: 6px;
  padding: 2px 10px;
  font-size: 0.9375rem;
  font-weight: 700;
  line-height: 1.5rem;
  color: #1976D2;
  background-color: color-mix(in srgb, #1976D2 12%, transparent);
}

html.dark .n {
  color: #64B5F6;
}

/* the text over the code (60%); the page (40%) beside both, from the text's top to the code's bottom, its right
   edge on the timeline's right button, as the code's left edge is on the left one */
.work {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  grid-template-rows: auto minmax(0, 1fr);
  grid-template-areas: "caption page" "code page";
  gap: 24px 32px;
}

.caption {
  grid-area: caption;
}

.code {
  grid-area: code;
  height: 100%;
}

.page {
  grid-area: page;
  min-height: 0;
}

.page :deep(.page-preview) {
  height: 100%;
}

.page :deep(.sheets) {
  justify-content: flex-end;
}

.hint {
  margin-top: 20px;
  text-align: center;
  font-size: 0.8125rem !important;
  color: var(--vp-c-text-3);
}

.hint kbd {
  display: inline-grid;
  place-items: center;
  min-width: 22px;
  height: 22px;
  margin-right: 3px;
  border: 1px solid var(--vp-c-divider);
  border-bottom-width: 2px;
  border-radius: 5px;
  font-family: var(--vp-font-family-base);
  font-size: 0.75rem;
  color: var(--vp-c-text-2);
}

@media (max-width: 959px) {
  .bench {
    height: auto;
  }

  .work {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: none;
    grid-template-areas: "caption" "code" "page";
  }

  .code {
    height: 60vh;
  }

  .page {
    height: 70vh;
  }

  .chapter-title {
    display: none;
  }
}

/* the setup under the tutorial, after the code */
.setup.after {
  margin: 120px 0 48px;
}
</style>
