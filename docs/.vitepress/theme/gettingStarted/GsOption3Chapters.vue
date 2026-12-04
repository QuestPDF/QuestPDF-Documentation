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

/* PROTOTYPE 4 "Chapters": the classic tutorial, rebuilt in the page style. Chapters are quiet headings, the steps
   carry the only numbering; every step shows only what changed (a diff), and "Whole file" opens the complete Program.cs of that step. One page
   on the right, sticky, follows the step being read. Reads like documentation and keeps all text in the page
   (search, llms.txt). */
const open = ref<Set<number>>(new Set());
const toggle = (n: number) => open.value.has(n) ? open.value.delete(n) : open.value.add(n);

const stepEls = ref<HTMLElement[]>([]);
const active = useActiveIndex(stepEls, 0.45);

/* ↑ and ↓ jump to the previous and the next step */
const track = ref<HTMLElement>();
useStepScroll(stepEls, active, track, 0.45);
const step = computed(() => data.steps[active.value]);

/* ← and → turn the pages of a step with more than one */
const preview = ref<InstanceType<typeof PagePreview>>();
usePageKeys(() => [preview.value]);

/* the dot wings beside the header, as on the homepage and the Companion App page */
const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs3 texture-dots">
    <div class="content">
      <GsHero />

      <GsKeyHint pages />

      <div ref="track" class="split">
        <div class="steps">
          <section v-for="chapter of data.chapters" :id="chapter.id" :key="chapter.id" class="chapter">
            <h2 class="chapter-title">{{ chapter.title }}</h2>

            <template v-for="n of chapter.steps" :key="n">
              <article :id="data.steps[n - 1].id" ref="stepEls" :data-index="n - 1" class="step" :class="{ current: n - 1 === active }">
                <h3><span class="n">{{ n }}.</span> {{ data.steps[n - 1].title }}</h3>
                <p v-html="data.steps[n - 1].text"></p>
                <CodePane v-if="!open.has(n)" class="diff" :html="data.steps[n - 1].diffHtml" :code="data.steps[n - 1].code" no-numbers :label="n === 1 ? 'Whole file' : undefined" :added="n === 1 ? undefined : data.steps[n - 1].added" :removed="data.steps[n - 1].removed" :expandable="n > 1" @expand="toggle(n)" />
                <CodePane v-else class="full" :html="data.steps[n - 1].html" :code="data.steps[n - 1].code" :scroll-to="data.steps[n - 1].firstChange" label="Whole file" expandable expanded @expand="toggle(n)" />
              </article>
              <aside v-if="n === 2" class="milestone panel">
                <strong>Quick start done.</strong> You have a styled page and a live preview. The next chapters turn it into a real, multi-page invoice.
              </aside>
            </template>
          </section>
        </div>

        <div class="paper">
          <PagePreview ref="preview" fit edge :pages="step.pages" :focus="step.focusPage" :marks="step.marks" />
        </div>
      </div>

      <GsClosing />

      <!-- the video and the code first; installing comes after, once the reader has seen what they get -->
      <GsSetup class="setup after" />
    </div>
  </div>
</template>

<style scoped>
.setup {
  margin: 48px 0 16px;
}

.split {
  display: grid;
  grid-template-columns: minmax(0, 11fr) minmax(0, 9fr);
  gap: 56px;
}

.chapter {
  padding-top: 64px;
  scroll-margin-top: var(--vp-nav-height);
}

/* a chapter is only a quiet heading over its steps; the steps carry the one numbering */
.chapter-title {
  margin: 0;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: 0.875rem !important;
  line-height: 1.25rem !important;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
}

.step {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 32px 0;
  scroll-margin-top: var(--vp-nav-height);
}

.step + .step {
  border-top: 1px dashed var(--vp-c-divider);
}

.step h3 {
  margin: 0;
}

.n {
  color: var(--vp-c-text-3);
}

.current .n {
  color: #1976D2;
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

/* a size up from the other options: the code here has the column to itself */
.step :deep(.body pre) {
  font-size: 0.9375rem;
  --line: 1.6;
}

.full {
  height: 560px;
}

.paper {
  position: sticky;
  top: calc(var(--vp-nav-height) + 24px);
  align-self: start;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: calc(100vh - var(--vp-nav-height) - 48px);
  margin-top: 64px;
}

.paper :deep(.page-preview) {
  flex: 1;
  min-height: 0;
}

.milestone {
  margin: 16px 0;
  padding: 20px 28px;
  color: var(--vp-c-text-1);
}

@media (max-width: 959px) {
  .split {
    grid-template-columns: minmax(0, 1fr);
  }

  .paper {
    display: none;
  }
}
</style>

<style scoped>
/* the setup under the tutorial, after the code */
.setup.after {
  margin: var(--section-gap, 72px) 0 48px; /* under the closing line's dots, as far as the hero's dots are from step 1 */
}
</style>
