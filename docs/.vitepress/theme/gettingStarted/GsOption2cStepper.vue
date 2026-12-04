<script setup lang="ts">
import { computed, ref } from "vue";
import { faChevronDown } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import { useDotWings } from "../dotWings";
import { data } from "./steps.data";
import { useActiveIndex, usePageKeys, useStepScroll } from "./useCopy";
import GsHero from "./GsHero.vue";
import GsSetup from "./GsSetup.vue";
import GsClosing from "./GsClosing.vue";
import CodePane from "./CodePane.vue";
import PagePreview from "./PagePreview.vue";

/* PROTOTYPE 3b: a copy of option 3 "Code and page" with up/down buttons that scroll to the previous or next step.
   Option 3 itself stays as it was. */

/* PROTOTYPE 3 "Code and page": option 2 rearranged. One stage stays on screen while you scroll: on the left the
   step's description with a slightly smaller page under it; the whole file on the right, frameless. Scrolling moves
   through the steps behind the stage (an invisible track of one block per step); the text of every step stays in
   the page for search and llms.txt, and is what shows on a narrow screen. */
const stepEls = ref<HTMLElement[]>([]);
const active = useActiveIndex(stepEls, 0.5);
const step = computed(() => data.steps[active.value]);

/* the buttons, and ↑ / ↓ on the keyboard, move one step */
const track = ref<HTMLElement>();
const { current, go } = useStepScroll(stepEls, active, track);

/* ← and → turn the pages of a step with more than one */
const preview = ref<InstanceType<typeof PagePreview>>();
usePageKeys(() => [preview.value]);

/* the dot wings beside the header, as on the homepage and the Companion App page */
const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs2b texture-dots">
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
          <div class="side">
            <nav class="stepper" aria-label="Steps">
                <button type="button" class="ring" aria-label="Previous step" :disabled="current === 0" @click="go(current - 1)"><Icon class="up" :icon="faChevronDown" /></button>
                <button type="button" class="ring" aria-label="Next step" :disabled="current === data.steps.length - 1" @click="go(current + 1)"><Icon :icon="faChevronDown" /></button>
            </nav>

            <!-- every step's description in one grid cell, only the current one visible: the box is exactly as tall as
                 the longest description, so the page under it keeps one size and one place through all the steps -->
            <div class="descs">
              <div v-for="(s, i) of data.steps" :key="s.id" class="desc" :class="{ shown: i === current }" :aria-hidden="i !== current">
                <h3><span class="n">{{ s.number }}</span>{{ s.title }}</h3>
                <p v-html="s.text"></p>
                <p v-if="s.number === 2" class="milestone">Your first PDF is ready. Next: turn it into a real invoice.</p>
              </div>
            </div>

            <div class="paper-slot">
              <div class="paper">
                <PagePreview ref="preview" fit edge :pages="step.pages" :focus="step.focusPage" :marks="step.marks" />
              </div>
            </div>

            <!-- in the 64px of air under the page -->
            <p class="keys" aria-hidden="true">
              <kbd>↑</kbd><kbd>↓</kbd> steps<template v-if="step.pages.length > 1"> <span class="dot">·</span> <kbd>←</kbd><kbd>→</kbd> pages</template>
            </p>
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
  /* narrower than option 3 (44%), so the code gets more width; the page may reach out of this column (see .paper) */
  grid-template-columns: minmax(0, 37%) minmax(0, 1fr);
  gap: 40px;
  height: calc(100vh - var(--vp-nav-height) - 32px);
}

.code {
  position: relative;
  height: 100%;
}

/* the copy button sits on the code itself, in the top right corner of the first lines, not above them */
.code :deep(.bar) {
  position: absolute;
  top: 36px;
  right: 24px; /* clear of the code's scrollbar */
  z-index: 1;
  padding: 0;
}

/* lights up like the step buttons: the ring and the text turn blue over a faint blue tint */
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

.side {
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-height: 0;
  /* the title starts where the code is out of its fade, not level with the faded first lines */
  padding-top: 36px;
  /* with the key hint above it, 64px of air under the page, as before */
  padding-bottom: 28px;
  container-type: inline-size;
}

/* the page takes all the height the longest description and the key hint leave, as in option 3; it may reach
   into the 40px gap beside the column, but stops 8px short of the code */
.paper-slot {
  flex: 1;
  min-height: 0;
  display: flex;
  /* centred in the column while it fits; when it is wider, `safe` keeps its left edge on the column's and it
     reaches right, into the gap */
  justify-content: safe center;
}

.paper {
  flex: none;
  height: min(100%, (100cqw + 32px) * 297 / 210);
  /* exactly the page's shape, so the width follows the height (not the column) */
  aspect-ratio: 210 / 297;
  filter: drop-shadow(0 24px 40px rgba(0, 0, 0, 0.35));
}

.paper :deep(.page-preview) {
  height: 100%;
}

.paper :deep(.sheet) {
  box-shadow: none;
}

/* the descriptions share one cell, as tall as the longest; the 18px more between title and text than in
   option 3 come back out of the gap below */
.descs {
  flex: none;
  display: grid;
  margin-bottom: -18px;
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

/* the two step buttons on the right, level with the step's title */
.side {
  position: relative;
}

.stepper {
  position: absolute;
  top: calc(36px + 15px - 22px);
  right: 0;
  z-index: 1;
  display: flex;
  gap: 10px;
}

.desc h3 {
  padding-right: 120px;
}

.desc h3 + p {
  margin-top: 18px;
}

/* delicate, see-through, a ring that lights up blue on hover */
.ring {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 50%;
  font-size: 1rem;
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

/* the up arrow is the down arrow turned over: one icon fewer to load */
.ring .up {
  transform: rotate(180deg);
}

/* the keyboard tip under the page: quiet, the keys drawn as small rounded caps */
.keys {
  margin: -8px 0 0 !important;
  font-size: 0.8125rem;
  line-height: 1.25rem;
  text-align: center;
  color: var(--vp-c-text-3);
}

.keys kbd {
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

.keys .dot {
  margin: 0 6px;
}

.ring:disabled {
  opacity: 0.35;
  cursor: default;
}

.desc h3:first-child {
  margin-top: 0;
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
