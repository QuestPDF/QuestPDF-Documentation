<script setup lang="ts">
import { computed, ref } from "vue";
import { useDotWings } from "../dotWings";
import { data } from "./steps.data";
import { useActiveIndex, usePageKeys, useStepScroll } from "./useCopy";
import GsHero from "./GsHero.vue";
import GsSetup from "./GsSetup.vue";
import GsClosing from "./GsClosing.vue";
import GsKeyHint from "./GsKeyHint.vue";
import CodePane from "./CodePane.vue";
import PagePreview from "./PagePreview.vue";

/* PROTOTYPE 4 "Document first": the page is the star. A large sticky page on the left crossfades from step to step
   as you scroll, with a thin line under it filling up as you go. The right column holds the text and only the
   changed code. */
const stepEls = ref<HTMLElement[]>([]);
const active = useActiveIndex(stepEls, 0.4);

/* ↑ and ↓ jump to the previous and the next step */
const track = ref<HTMLElement>();
useStepScroll(stepEls, active, track, 0.4);
const shownIndex = active;
const step = computed(() => data.steps[shownIndex.value]);
const progress = computed(() => (shownIndex.value + 1) / data.steps.length);

/* Expand in a diff's bar swaps it for the whole Program.cs of that step, Collapse swaps back */
const open = ref<Set<number>>(new Set());
const toggle = (n: number) => open.value.has(n) ? open.value.delete(n) : open.value.add(n);

/* ← and → turn the pages of a step with more than one */
const preview = ref<InstanceType<typeof PagePreview>>();
usePageKeys(() => [preview.value]);

/* the dot wings beside the header, as on the homepage and the Companion App page */
const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs4 texture-dots">
    <div class="content">
      <GsHero lead="Watch the invoice grow, one step at a time. Each step changes a few lines; the page on the left shows what they do." />

      <GsKeyHint pages />

      <div ref="track" class="split">
        <div class="stage">
          <div class="paper">
            <PagePreview ref="preview" fit edge :pages="step.pages" :focus="step.focusPage" :marks="step.marks" />
          </div>
          <div class="progress" role="progressbar" :aria-valuenow="step.number" aria-valuemin="1" :aria-valuemax="data.steps.length" :aria-label="`Step ${step.number} of ${data.steps.length}`">
            <span :style="{ transform: `scaleX(${progress})` }"></span>
          </div>
        </div>

        <div class="steps">
          <article v-for="(s, index) of data.steps" :id="s.id" :key="s.id" ref="stepEls" :data-index="index" class="step" :class="{ current: index === shownIndex }">
            <h3><span class="n">{{ s.number }}</span>{{ s.title }}</h3>
            <p v-html="s.text"></p>
            <CodePane v-if="!open.has(s.number)" class="diff" :html="s.diffHtml" :code="s.code" no-numbers :label="s.number === 1 ? 'Whole file' : 'Changes'" :expandable="s.number > 1" @expand="toggle(s.number)" />
            <CodePane v-else class="diff full" :html="s.html" :code="s.code" :folds="s.folds" :scroll-to="s.firstChange" label="Whole file" expandable expanded @expand="toggle(s.number)" />
          </article>
        </div>
      </div>

      <GsClosing />

      <!-- the video and the code first; installing comes after, once the reader has seen what they get -->
      <GsSetup class="setup after" />
    </div>
  </div>
</template>

<style scoped>
/* the whole file, opened with Expand: nearly the window's height, its untouched methods folded */
.full {
  height: calc(100vh - var(--vp-nav-height) - 96px);
  min-height: 480px;
}

.setup {
  margin: 48px 0 72px;
}

.split {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 64px;
}

.stage {
  position: sticky;
  top: calc(var(--vp-nav-height) + 24px);
  align-self: start;
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: calc(100vh - var(--vp-nav-height) - 48px);
}

.paper {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  justify-content: center;
}

.paper :deep(.page-preview) {
  width: 100%;
}

/* a hairline under the page, filling up as you read; no handle, scrolling is the control */
.progress {
  flex: none;
  height: 2px;
  margin: 0 auto;
  width: min(100%, 320px);
  border-radius: 1px;
  background-color: var(--vp-c-divider);
  overflow: hidden;
}

.progress span {
  display: block;
  height: 100%;
  background-color: #1976D2;
  transform-origin: left;
  transition: transform 0.4s ease;
}

/* the same gap between every two steps, whatever their length; room after the last one so it can reach the
   reading line */
.steps {
  display: flex;
  flex-direction: column;
  gap: 120px;
  padding-bottom: 45vh;
}

.step {
  display: flex;
  flex-direction: column;
  gap: 12px;
  opacity: 0.35;
  transition: opacity 0.3s;
}

.step.current {
  opacity: 1;
}

/* the step number as a tinted chip in the title, as in the other options */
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

.step h3 {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
  font-size: 1.5rem;
  line-height: 2rem;
}

.step p {
  margin: 0;
}

.step p :deep(code) {
  border-radius: 4px;
  padding: 2px 5px;
  font-size: 0.875em;
  color: var(--vp-code-color);
  background-color: var(--vp-code-bg);
}

.diff :deep(.body) {
  max-height: 360px;
}

@media (max-width: 959px) {
  .split {
    grid-template-columns: minmax(0, 1fr);
  }

  .stage {
    position: static;
    height: 70vh;
  }

  .steps {
    gap: 64px;
    padding-bottom: 0;
  }

  .step {
    opacity: 1;
  }
}

/* the setup under the tutorial, after the code */
.setup.after {
  margin: var(--section-gap, 72px) 0 48px; /* under the closing line's dots, as far as the hero's dots are from step 1 */
}
</style>
