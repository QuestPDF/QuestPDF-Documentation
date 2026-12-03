<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useDotWings } from "../dotWings";
import { faChevronLeft, faChevronRight, faPause, faPlay } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import { data } from "./steps.data";
import GsHero from "./GsHero.vue";
import GsSetup from "./GsSetup.vue";
import CodePane from "./CodePane.vue";
import PagePreview from "./PagePreview.vue";

/* PROTOTYPE 2 "Checkpoint player": no long scroll. One workbench, the editor and the page side by side, and a
   timeline of the 19 checkpoints grouped by chapter. Arrows, the timeline or Play move through the steps; Play is
   the animation: each checkpoint holds for a few seconds, the new lines light up, the page crossfades. */
const index = ref(0);
const step = computed(() => data.steps[index.value]);
const chapterIndex = computed(() => data.chapters.findIndex(chapter => chapter.id === step.value.chapter));
const playing = ref(false);
let timer: ReturnType<typeof setInterval> | undefined;

const go = (to: number) => index.value = Math.max(0, Math.min(data.steps.length - 1, to));

watch(playing, on => {
  clearInterval(timer);

  if (on) {
    if (index.value === data.steps.length - 1)
      index.value = 0;

    timer = setInterval(() => {
      if (index.value === data.steps.length - 1)
        playing.value = false;
      else
        index.value++;
    }, 3500);
  }
});

const onKey = (event: KeyboardEvent) => {
  if ((event.target as HTMLElement).closest("input, textarea"))
    return;

  if (event.key === "ArrowRight") { playing.value = false; go(index.value + 1); }
  if (event.key === "ArrowLeft") { playing.value = false; go(index.value - 1); }
};

onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => { window.removeEventListener("keydown", onKey); clearInterval(timer); });

/* the dot wings beside the header, as on the homepage and the Companion App page */
const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs2 texture-dots">
    <div class="content">
      <GsHero lead="From an empty page to a finished invoice. Step through it at your own pace, or press Play and watch it being built." />

      <section class="bench panel">
        <div class="top">
          <div class="controls">
            <button type="button" class="ctl" aria-label="Previous step" :disabled="index === 0" @click="playing = false; go(index - 1)"><Icon :icon="faChevronLeft" /></button>
            <button type="button" class="ctl play" :class="{ on: playing }" :aria-label="playing ? 'Pause' : 'Play'" @click="playing = !playing"><Icon :icon="playing ? faPause : faPlay" /></button>
            <button type="button" class="ctl" aria-label="Next step" :disabled="index === data.steps.length - 1" @click="playing = false; go(index + 1)"><Icon :icon="faChevronRight" /></button>
          </div>

        <nav class="timeline" aria-label="Steps">
          <div v-for="(chapter, c) of data.chapters" :key="chapter.id" class="group" :style="{ flexGrow: chapter.steps.length }">
            <span class="group-title" :class="{ current: c === chapterIndex }">{{ chapter.title }}</span>
            <div class="ticks">
              <button v-for="n of chapter.steps" :key="n" type="button" class="tick"
                      :class="{ done: n - 1 < index, current: n - 1 === index }"
                      :aria-label="`Step ${n}: ${data.steps[n - 1].title}`" :title="`${n}. ${data.steps[n - 1].title}`"
                      @click="playing = false; go(n - 1)"></button>
            </div>
          </div>
        </nav>
        </div>

        <div class="work">
          <CodePane barless class="code" :html="step.html" :code="step.code" :folds="step.folds" :scroll-to="step.firstChange" />
          <div class="page">
            <PagePreview fit edge :pages="step.pages" :focus="step.focusPage" :marks="step.marks" />
          </div>
        </div>

        <!-- every step's text in one grid cell, only the current one visible: the caption is as tall as the longest
             text and never changes size, and all the text stays in the page -->
        <div class="caption">
          <div v-for="(s, i) of data.steps" :key="s.id" class="text" :class="{ shown: i === index }" :aria-hidden="i !== index">
            <h3><span class="n">{{ s.number }}</span>{{ s.title }}</h3>
            <p v-html="s.text"></p>
          </div>
        </div>
      </section>

      <p class="hint">Tip: ← and → move between steps.</p>

      <!-- the video and the code first; installing comes after, once the reader has seen what they get -->
      <GsSetup compact class="setup after" />
    </div>
  </div>
</template>

<style scoped>
.setup {
  margin: 48px 0;
}

/* the bench fills the window below the navbar; the editor and the page take what the timeline and the caption leave */
.bench {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: calc(100vh - var(--vp-nav-height) - 32px);
  min-height: 640px;
  padding: 20px 24px 24px;
}

/* the buttons and the timeline share one row */
.top {
  display: flex;
  align-items: flex-end;
  gap: 24px;
}

.timeline {
  flex: 1;
  display: flex;
  gap: 12px;
  min-width: 0;
}

.group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.group-title {
  overflow: hidden;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: var(--vp-c-text-3);
}

.group-title.current {
  color: #1976D2;
}

.ticks {
  display: flex;
  gap: 4px;
}

.tick {
  flex: 1;
  height: 8px;
  border-radius: 4px;
  background-color: var(--vp-c-divider);
  transition: background-color 0.3s;
}

.tick.done {
  background-color: color-mix(in srgb, #1976D2 45%, var(--vp-c-divider));
}

.tick.current {
  background-color: #1976D2;
}

.tick:hover {
  background-color: color-mix(in srgb, #1976D2 70%, transparent);
}

/* the page as tall as the code, its right edge level with the end of the timeline; between the code and the page
   the same 24px as between the page and the bench's edge. The code takes all the rest */
.work {
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 24px;
}

.code {
  flex: 1;
  min-width: 0;
  height: 100%;
}

.page {
  flex: none;
  height: 100%;
  aspect-ratio: 210 / 297;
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

.controls {
  display: flex;
  gap: 8px;
  flex: none;
}

/* delicate, see-through, a ring that lights up blue on hover; Play stays blue-ringed so it is the one to press */
.ctl {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid var(--vp-c-divider);
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}

.ctl:hover:not(:disabled),
.ctl.play {
  border-color: #1976D2;
  color: #1976D2;
  background-color: color-mix(in srgb, #1976D2 8%, transparent);
}

html.dark .ctl:hover:not(:disabled),
html.dark .ctl.play {
  border-color: #64B5F6;
  color: #64B5F6;
}

.ctl:disabled {
  opacity: 0.35;
  cursor: default;
}

.text h3 {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 8px;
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

.text p {
  margin: 0;
  max-width: 70ch;
}

.text :deep(code) {
  border-radius: 4px;
  padding: 2px 5px;
  font-size: 0.875em;
  color: var(--vp-code-color);
  background-color: var(--vp-code-bg);
}

.hint {
  margin-top: 16px;
  text-align: center;
  font-size: 0.875rem !important;
}

@media (max-width: 959px) {
  .bench {
    height: auto;
  }

  .work {
    flex-direction: column;
    height: auto;
  }

  .code {
    height: 60vh;
  }

  .page {
    height: 70vh;
    align-self: center;
  }

  .group-title {
    display: none;
  }
}
</style>

<style scoped>
/* the setup under the tutorial, after the code */
.setup.after {
  margin: 120px 0 48px;
}
</style>
