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

/* PROTOTYPE 3 "Code and page": option 2 rearranged. One stage stays on screen while you scroll: on the left the
   step's description with a slightly smaller page under it; the whole file on the right, frameless. Scrolling moves
   through the steps behind the stage (an invisible track of one block per step); the text of every step stays in
   the page for search and llms.txt, and is what shows on a narrow screen. */
const stepEls = ref<HTMLElement[]>([]);
const active = useActiveIndex(stepEls, 0.5);
const chapterOf = (s: { chapter: string }) => data.chapters.find(each => each.id === s.chapter)!;
const step = computed(() => data.steps[active.value]);

/* ← and → turn the pages of a step with more than one */
const preview = ref<InstanceType<typeof PagePreview>>();
usePageKeys(() => [preview.value]);

/* ↑ / ↓ on the keyboard move one step */
const track = ref<HTMLElement>();
useStepScroll(stepEls, active, track);

/* the dot wings beside the header, as on the homepage and the Companion App page */
const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs2b texture-dots">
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
          <div class="side">
            <!-- every step's description in one grid cell, only the current one visible: the box is exactly as tall as
                 the longest description, so the page under it keeps one size and one place through all the steps -->
            <div class="descs">
              <div v-for="(s, i) of data.steps" :key="s.id" class="desc" :class="{ shown: i === active }" :aria-hidden="i !== active">
                <span class="chapter">{{ chapterOf(s).title }}</span>
                <h3><span class="n">{{ s.number }}</span>{{ s.title }}</h3>
                <p v-html="s.text"></p>
                <p v-if="s.number === 2" class="milestone">Your first PDF is ready. Next: turn it into a real invoice.</p>
              </div>
            </div>

            <div class="paper">
              <PagePreview ref="preview" fit edge :pages="step.pages" :focus="step.focusPage" :marks="step.marks" />
            </div>
          </div>

          <CodePane bare class="code" :html="step.html" :code="step.code" :folds="step.folds" :scroll-to="step.firstChange" />
        </div>
      </div>

      <GsClosing />

      <!-- the video and the code first; installing comes after, once the reader has seen what they get -->
      <GsSetup compact class="setup after" />
    </div>
  </div>
</template>

<style scoped>
.setup {
  margin: 56px 0 80px;
}

/* the stage and the markers share one grid cell: the markers give the height, the stage sticks inside it */
.track {
  display: grid;
  grid-template-columns: minmax(0, 1fr); /* as wide as the page, never as wide as the longest line of code */
}

.markers,
.stage {
  grid-area: 1 / 1;
}

/* step 1 starts with the stage settled at the top: the first marker reaches the band only once the stage sticks,
   so ↑ back to step 1 never scrolls up into the video */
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

.stage {
  position: sticky;
  top: calc(var(--vp-nav-height) + 16px);
  align-self: start;
  display: grid;
  grid-template-columns: minmax(0, 44%) minmax(0, 1fr);
  gap: 40px;
  height: calc(100vh - var(--vp-nav-height) - 32px);
}

.code {
  height: 100%;
}

.side {
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-height: 0;
  padding-top: 4px;
  container-type: inline-size;
}

/* the page takes all the height the longest description leaves, less 64px of air above the window's bottom edge;
   the page itself keeps A4's shape inside it (PagePreview `fit`) */
.paper {
  flex: 1;
  min-height: 0;
  margin-bottom: 64px;
  filter: drop-shadow(0 24px 40px rgba(0, 0, 0, 0.35));
}

.paper :deep(.page-preview) {
  height: 100%;
}

.paper :deep(.sheet) {
  box-shadow: none;
}

.descs {
  flex: none;
  display: grid;
}

.desc {
  grid-area: 1 / 1;
  visibility: hidden;
  opacity: 0;
  transition: opacity 0.2s ease, visibility 0s 0.2s;
}

.desc.shown {
  visibility: visible;
  opacity: 1;
  transition: opacity 0.2s ease 0.1s;
}

.chapter {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
}

.desc h3,
.marker h3 {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 6px 0 8px;
  font-size: 1.375rem;
  line-height: 1.875rem;
}

/* the step number as a tinted chip, like the code's labels */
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

.desc p {
  margin: 0;
  font-size: 1rem;
  line-height: 1.625rem;
}

.desc :deep(code) {
  border-radius: 4px;
  padding: 2px 5px;
  font-size: 0.85em;
  color: var(--vp-code-color);
  background-color: var(--vp-code-bg);
}

.milestone {
  margin-top: 10px !important;
  font-weight: 600;
  color: #7E57C2 !important;
}

/* narrow screens: no stage, the markers are the page */
@media (max-width: 959px) {
  .markers {
    padding-top: 0;
  }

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
</style>

<style scoped>
/* the setup under the tutorial, after the code */
.setup.after {
  margin: var(--section-gap, 72px) 0 48px; /* under the closing line's dots, as far as the hero's dots are from step 1 */
}
</style>
