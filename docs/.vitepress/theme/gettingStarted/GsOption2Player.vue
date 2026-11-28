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

      <GsSetup compact class="setup" />

      <section class="bench panel">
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

        <div class="work">
          <CodePane class="code" :html="step.html" :code="step.code" :scroll-to="step.firstChange" />
          <PagePreview class="page" stack :pages="step.pages" :focus="step.focusPage" />
        </div>

        <div class="caption">
          <div class="controls">
            <button type="button" class="ctl" aria-label="Previous step" :disabled="index === 0" @click="playing = false; go(index - 1)"><Icon :icon="faChevronLeft" /></button>
            <button type="button" class="ctl play" :aria-label="playing ? 'Pause' : 'Play'" @click="playing = !playing"><Icon :icon="playing ? faPause : faPlay" /></button>
            <button type="button" class="ctl" aria-label="Next step" :disabled="index === data.steps.length - 1" @click="playing = false; go(index + 1)"><Icon :icon="faChevronRight" /></button>
          </div>
          <div class="text">
            <span class="eyebrow">Step {{ step.number }} of {{ data.steps.length }} · {{ data.chapters[chapterIndex].title }}</span>
            <h3>{{ step.title }}</h3>
            <p v-html="step.text"></p>
          </div>
        </div>
      </section>

      <p class="hint">Tip: ← and → move between steps.</p>
    </div>
  </div>
</template>

<style scoped>
.setup {
  margin: 48px 0;
}

.bench {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
}

.timeline {
  display: flex;
  gap: 12px;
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

.work {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  gap: 24px;
  /* the window less the navbar, the timeline and the step text below, so the bench fits on one screen */
  height: max(520px, calc(100vh - var(--vp-nav-height) - 240px));
}

.code {
  height: 100%;
}

.page {
  height: 100%;
  justify-content: center;
}


.caption {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

.controls {
  display: flex;
  gap: 8px;
  flex: none;
}

.ctl {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-1);
}

.ctl:disabled {
  opacity: 0.35;
}

.ctl.play {
  color: #FFF;
  border-color: #1976D2;
  background-color: #1976D2;
}

.eyebrow {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #1976D2;
}

.text h3 {
  margin: 2px 0 6px;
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
  .work {
    grid-template-columns: minmax(0, 1fr);
    height: auto;
  }

  .code {
    height: 60vh;
  }

  .page {
    height: 70vh;
  }

  .group-title {
    display: none;
  }
}
</style>
