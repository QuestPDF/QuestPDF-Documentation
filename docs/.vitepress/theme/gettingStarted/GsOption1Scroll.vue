<script setup lang="ts">
import { computed, ref } from "vue";
import { useDotWings } from "../dotWings";
import { data } from "./steps.data";
import { useActiveIndex } from "./useCopy";
import GsHero from "./GsHero.vue";
import GsSetup from "./GsSetup.vue";
import CodePane from "./CodePane.vue";
import PagePreview from "./PagePreview.vue";

/* PROTOTYPE 1 "Scroll and build": text on the left, the whole Program.cs in a sticky editor on the right. Scrolling
   to a step swaps the file for that step's version and scrolls the editor to the new lines. The editor is a card:
   "Preview" in its corner turns it over like a playing card to the page the code renders (with page arrows), and
   "Code" turns it back. The side stays as it is while you scroll on. */
const stepEls = ref<HTMLElement[]>([]);
const active = useActiveIndex(stepEls, 0.45);
const step = computed(() => data.steps[active.value]);
const chapterOf = (id: string) => data.chapters.find(chapter => chapter.id === id)!;
/* every turn goes the same way: the angle only grows, a half turn per click */
const turns = ref(0);
const flipped = computed(() => turns.value % 2 === 1);
const turn = () => turns.value++;

/* the dot wings beside the header, as on the homepage and the Companion App page */
const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs1 texture-dots">
    <div class="content">
      <GsHero />
      <GsSetup class="setup" />

      <div class="split">
        <div class="steps">
          <template v-for="(s, index) of data.steps" :key="s.id">
            <div v-if="index === 0 || data.steps[index - 1].chapter !== s.chapter" class="chapter">
              <span class="chapter-no">Chapter {{ data.chapters.findIndex(c => c.id === s.chapter) + 1 }}</span>
              <h2>{{ chapterOf(s.chapter).title }}</h2>
              <p>{{ chapterOf(s.chapter).lead }}</p>
            </div>
            <article :id="s.id" ref="stepEls" :data-index="index" class="step" :class="{ current: index === active }">
              <span class="step-no">{{ s.number }}</span>
              <div>
                <h3>{{ s.title }}</h3>
                <p v-html="s.text"></p>
                <p class="delta">+{{ s.added }} <span v-if="s.removed">−{{ s.removed }}</span> lines</p>
              </div>
            </article>
            <div v-if="s.number === 2" class="milestone">That is the whole Quick start: a styled page, live in the Companion App. Keep going for a real invoice.</div>
          </template>
        </div>

        <div class="sticky">
          <div class="card">
           <div class="spinner" :style="{ transform: `rotateY(${turns * -180}deg)` }">
            <div class="face front" :inert="flipped">
              <CodePane class="pane" :html="step.html" :code="step.code" :scroll-to="step.firstChange" :label="`Step ${step.number} of ${data.steps.length}`" />
              <button type="button" class="flip" @click="turn">Preview <span aria-hidden="true">→</span></button>
            </div>
            <div class="face back" :inert="!flipped">
              <div class="back-bar">
                <span>{{ step.samePage ? `The page after steps ${step.pageSteps}` : `The page after step ${step.number}` }}</span>
              </div>
              <PagePreview class="preview" fit edge :pages="step.pages" :focus="step.focusPage" />
              <button type="button" class="flip" @click="turn">Code <span aria-hidden="true">→</span></button>
            </div>
           </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.setup {
  margin: 48px 0 80px;
}

.split {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 56px;
}

.chapter {
  padding: 48px 0 8px;
}

.chapter:first-child {
  padding-top: 0;
}

.chapter-no {
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #1976D2;
}

.chapter h2 {
  margin: 4px 0 8px;
}

.step {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr);
  gap: 16px;
  min-height: 46vh;
  padding: 24px 0;
  opacity: 0.4;
  transition: opacity 0.3s;
}

.step.current {
  opacity: 1;
}

.step:last-of-type {
  min-height: 70vh;
}

.step-no {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--vp-c-text-2);
  border: 1px solid var(--vp-c-divider);
}

.current .step-no {
  color: #FFF;
  border-color: #1976D2;
  background-color: #1976D2;
}

.step h3 {
  margin: 4px 0 8px;
}

.step p {
  margin: 0;
}

.step :deep(code) {
  border-radius: 4px;
  padding: 2px 5px;
  font-size: 0.875em;
  color: var(--vp-code-color);
  background-color: var(--vp-code-bg);
}

.delta {
  margin-top: 12px !important;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8125rem !important;
  color: #43A047 !important;
}

.delta span {
  color: #E53935;
}

.milestone {
  margin: 8px 0 24px 48px;
  border-radius: 12px;
  padding: 16px 20px;
  font-size: 0.9375rem;
  color: var(--vp-c-text-1);
  background-color: color-mix(in srgb, #1976D2 10%, transparent);
}

.sticky {
  position: sticky;
  top: calc(var(--vp-nav-height) + 24px);
  height: calc(100vh - var(--vp-nav-height) - 48px);
}

/* the card turns over on its vertical axis; each face hides its back */
.card {
  position: relative;
  height: 100%;
  perspective: 2000px;
}

.spinner {
  position: relative;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.7s cubic-bezier(0.4, 0.15, 0.2, 1);
}

.face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
}

.back {
  transform: rotateY(180deg);
  display: flex;
  flex-direction: column;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 0 24px 64px;
  background-color: var(--vp-c-bg-soft);
}

html.dark .back {
  border-color: rgba(255, 255, 255, 0.06);
  background-color: #16181D;
}

.pane {
  height: 100%;
}

.back-bar {
  padding: 14px 0;
  font-size: 0.8125rem;
  color: var(--vp-c-text-2);
}

.preview {
  flex: 1;
  min-height: 0;
}

.preview :deep(.sheets) {
  justify-content: center;
}

.flip {
  position: absolute;
  right: 16px;
  bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  border-radius: 999px;
  padding: 10px 18px;
  font-size: 0.9375rem;
  font-weight: 600;
  color: #FFF;
  background-color: #1976D2;
  box-shadow: 0 8px 24px -8px rgba(25, 118, 210, 0.6);
  transition: background-color 0.2s;
}

.flip:hover {
  background-color: #1565C0;
}


@media (max-width: 959px) {
  .split {
    grid-template-columns: minmax(0, 1fr);
  }

  .sticky {
    display: none;
  }

  .step {
    opacity: 1;
    min-height: 0;
  }
}
</style>
