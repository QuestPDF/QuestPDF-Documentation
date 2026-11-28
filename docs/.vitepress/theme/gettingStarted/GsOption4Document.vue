<script setup lang="ts">
import { computed, ref } from "vue";
import { useDotWings } from "../dotWings";
import { data } from "./steps.data";
import { useActiveIndex } from "./useCopy";
import GsHero from "./GsHero.vue";
import GsSetup from "./GsSetup.vue";
import CodePane from "./CodePane.vue";
import PagePreview from "./PagePreview.vue";

/* PROTOTYPE 4 "Document first": the page is the star. A large sticky page on the left crossfades from step to step
   as you scroll, with a thin line under it filling up as you go. The right column holds the text and only the
   changed code. */
const stepEls = ref<HTMLElement[]>([]);
const active = useActiveIndex(stepEls, 0.4);
const shownIndex = active;
const step = computed(() => data.steps[shownIndex.value]);
const progress = computed(() => (shownIndex.value + 1) / data.steps.length);

/* the dot wings beside the header, as on the homepage and the Companion App page */
const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs4 texture-dots">
    <div class="content">
      <GsHero lead="Watch the invoice grow, one step at a time. Each step changes a few lines; the page on the left shows what they do." />
      <GsSetup class="setup" />

      <div class="split">
        <div class="stage">
          <div class="paper">
            <PagePreview fit edge :pages="step.pages" :focus="step.focusPage" />
          </div>
          <div class="progress" role="progressbar" :aria-valuenow="step.number" aria-valuemin="1" :aria-valuemax="data.steps.length" :aria-label="`Step ${step.number} of ${data.steps.length}`">
            <span :style="{ transform: `scaleX(${progress})` }"></span>
          </div>
        </div>

        <div class="steps">
          <article v-for="(s, index) of data.steps" :id="s.id" :key="s.id" ref="stepEls" :data-index="index" class="step" :class="{ current: index === shownIndex }">
            <span class="eyebrow">{{ data.chapters.find(c => c.id === s.chapter)!.title }} · Step {{ s.number }}</span>
            <h3>{{ s.title }}</h3>
            <p v-html="s.text"></p>
            <CodePane class="diff" :html="s.diffHtml" :code="s.code" no-numbers :label="s.number === 1 ? 'Whole file' : 'Changes'" />
          </article>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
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

.eyebrow {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #1976D2;
}

.step h3 {
  margin: 0;
  font-size: 1.5rem;
  line-height: 2rem;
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
</style>
