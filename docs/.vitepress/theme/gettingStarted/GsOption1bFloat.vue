<script setup lang="ts">
import { computed, ref } from "vue";
import { useDotWings } from "../dotWings";
import { data } from "./steps.data";
import { useActiveIndex } from "./useCopy";
import GsHero from "./GsHero.vue";
import GsSetup from "./GsSetup.vue";
import CodePane from "./CodePane.vue";
import PagePreview from "./PagePreview.vue";

/* PROTOTYPE 2 "Scroll and build, frameless": option 1 without frames. The code sits on the page itself and fades
   out at the top and bottom; the page floats beside it, as tall as the window, on a shadow. The text column has no
   number badges, only a thin progress line that fills as you read. */
const stepEls = ref<HTMLElement[]>([]);
const active = useActiveIndex(stepEls, 0.45);
const step = computed(() => data.steps[active.value]);
const chapterOf = (id: string) => data.chapters.find(chapter => chapter.id === id)!;
/* the blue line ends level with the middle of the step being read */
const progress = computed(() => {
  const element = stepEls.value.find(each => Number(each.dataset.index) === active.value);
  return element ? `${element.offsetTop + Math.min(element.offsetHeight / 2, 120)}px` : "0px";
});

/* the dot wings beside the header, as on the homepage and the Companion App page */
const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs1b texture-dots">
    <div class="content">
      <GsHero />
      <GsSetup compact class="setup" />

      <div class="split">
        <div class="steps" :style="{ '--progress': progress }">
          <template v-for="(s, index) of data.steps" :key="s.id">
            <div v-if="index === 0 || data.steps[index - 1].chapter !== s.chapter" class="chapter">
              <span class="chapter-no">Chapter {{ data.chapters.findIndex(c => c.id === s.chapter) + 1 }}</span>
              <h2>{{ chapterOf(s.chapter).title }}</h2>
            </div>
            <article :id="s.id" ref="stepEls" :data-index="index" class="step" :class="{ current: index === active, past: index < active }">
              <span class="step-no">{{ String(s.number).padStart(2, "0") }}</span>
              <h3>{{ s.title }}</h3>
              <p v-html="s.text"></p>
            </article>
            <p v-if="s.number === 2" class="milestone">Your first PDF is ready. Next: turn it into a real invoice.</p>
          </template>
        </div>

        <div class="sticky">
          <CodePane bare class="code" :html="step.html" :code="step.code" :scroll-to="step.firstChange" :label="`Step ${step.number} of ${data.steps.length}`" />
          <div class="float">
            <PagePreview fit :pages="step.pages" :focus="step.focusPage" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.setup {
  margin: 56px 0 96px;
}

.split {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 7fr);
  gap: 64px;
}

.steps {
  position: relative;
  padding-left: 28px;
}

/* the reading line: grey track, blue as far as you have read */
.steps::before,
.steps::after {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  width: 2px;
  border-radius: 1px;
}

.steps::before {
  bottom: 0;
  background-color: var(--vp-c-divider);
}

.steps::after {
  height: var(--progress);
  background-color: #1976D2;
  transition: height 0.4s ease;
}

.chapter {
  padding: 56px 0 0;
}

.chapter:first-child {
  padding-top: 0;
}

.chapter-no {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
}

.chapter h2 {
  margin: 4px 0 0;
}

.step {
  min-height: 52vh;
  padding: 32px 0;
  opacity: 0.28;
  transform: translateX(-6px);
  transition: opacity 0.4s, transform 0.4s;
}

.step.current {
  opacity: 1;
  transform: none;
}

.step.past {
  opacity: 0.45;
}

.step:last-of-type {
  min-height: 75vh;
}

.step-no {
  font-family: var(--vp-font-family-mono);
  font-size: 0.8125rem;
  color: #1976D2;
}

.step h3 {
  margin: 4px 0 10px;
  font-size: 1.5rem;
  line-height: 2rem;
}

.step p {
  margin: 0;
  font-size: 1.0625rem;
  line-height: 1.75rem;
}

.step :deep(code) {
  border-radius: 4px;
  padding: 2px 5px;
  font-size: 0.85em;
  color: var(--vp-code-color);
  background-color: var(--vp-code-bg);
}

.milestone {
  margin: 0 0 16px;
  font-size: 0.9375rem !important;
  font-weight: 600;
  color: #7E57C2 !important;
}

.sticky {
  position: sticky;
  top: calc(var(--vp-nav-height) + 16px);
  height: calc(100vh - var(--vp-nav-height) - 32px);
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 46%);
  gap: 32px;
}

.code {
  height: 100%;
}

/* the page beside the code, as tall as the window allows, floating on its shadow */
.float {
  height: 100%;
  padding: 36px 8px 24px;
  filter: drop-shadow(0 24px 40px rgba(0, 0, 0, 0.35));
}

.float :deep(.sheet) {
  box-shadow: none;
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
    transform: none;
  }
}
</style>
