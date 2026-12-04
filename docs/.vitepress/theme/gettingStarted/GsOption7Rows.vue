<script setup lang="ts">
import { ref } from "vue";
import { usePageKeys, useStepJumps } from "./useCopy";
import { useDotWings } from "../dotWings";
import { data } from "./steps.data";
import GsHero from "./GsHero.vue";
import GsSetup from "./GsSetup.vue";
import GsClosing from "./GsClosing.vue";
import GsKeyHint from "./GsKeyHint.vue";
import CodePane from "./CodePane.vue";
import PagePreview from "./PagePreview.vue";

/* PROTOTYPE 7 "Rows": every step is a row of its own, read top to bottom with plain scrolling. The description runs
   across the width on its own line (title on the left, text beside it), and under it the code and the page sit side
   by side like option 3's bench. Nothing is sticky across steps; the page only stays in view beside a long diff. */
const open = ref<Set<number>>(new Set());
const toggle = (n: number) => open.value.has(n) ? open.value.delete(n) : open.value.add(n);

/* ← and → turn the pages of the row across the middle of the window, when its step has more than one */
const previews: InstanceType<typeof PagePreview>[] = [];
usePageKeys(() => previews);

/* ↑ and ↓ jump to the previous and the next step (root: the page, set below for the dot wings) */
useStepJumps(() => [...root.value?.querySelectorAll<HTMLElement>(".step") ?? []]);

/* the dot wings beside the header, as on the homepage and the Companion App page */
const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs7 texture-dots">
    <div class="content">
      <GsHero />

      <GsKeyHint pages />

      <section v-for="chapter of data.chapters" :id="chapter.id" :key="chapter.id" class="chapter">
        <h2 class="chapter-title">{{ chapter.title }}</h2>

        <template v-for="n of chapter.steps" :key="n">
          <article :id="data.steps[n - 1].id" class="step">
            <header class="desc">
              <h3><span class="n">{{ n }}</span>{{ data.steps[n - 1].title }}</h3>
              <p v-html="data.steps[n - 1].text"></p>
            </header>

            <div class="bench">
              <div class="code">
                <CodePane v-if="!open.has(n)" :html="data.steps[n - 1].diffHtml" :code="data.steps[n - 1].code" no-numbers :label="n === 1 ? 'Whole file' : undefined" :added="n === 1 ? undefined : data.steps[n - 1].added" :removed="data.steps[n - 1].removed" :expandable="n > 1" @expand="toggle(n)" />
                <CodePane v-else class="full" :html="data.steps[n - 1].html" :code="data.steps[n - 1].code" :scroll-to="data.steps[n - 1].firstChange" label="Whole file" expandable expanded @expand="toggle(n)" />
              </div>
              <div class="paper">
                <PagePreview :ref="el => previews[n - 1] = el as any" fit edge :pages="data.steps[n - 1].pages" :focus="data.steps[n - 1].focusPage" :marks="data.steps[n - 1].marks" />
              </div>
            </div>
          </article>
          <p v-if="n === 2" class="milestone">Your first PDF is ready. Next: turn it into a real invoice.</p>
        </template>
      </section>

      <GsClosing />

      <!-- the video and the code first; installing comes after, once the reader has seen what they get -->
      <GsSetup class="setup after" />
    </div>
  </div>
</template>

<style scoped>
.setup {
  margin: 48px 0 24px;
}

.chapter {
  padding-top: 72px;
  scroll-margin-top: var(--vp-nav-height);
}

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
  padding: 48px 0;
  scroll-margin-top: var(--vp-nav-height);
}

.step + .step {
  border-top: 1px dashed var(--vp-c-divider);
}

/* the description on a line of its own: title on the left, the text beside it */
.desc {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  gap: 40px;
  align-items: baseline;
  margin-bottom: 28px;
}

.desc h3 {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 0;
  font-size: 1.375rem;
  line-height: 1.875rem;
}

/* the step number as a tinted chip, like the +/− label on the code */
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
  font-size: 1.0625rem;
  line-height: 1.75rem;
}

.desc :deep(code) {
  border-radius: 4px;
  padding: 2px 5px;
  font-size: 0.85em;
  color: var(--vp-code-color);
  background-color: var(--vp-code-bg);
}

/* code and page side by side; the page stays in view beside a long diff */
.bench {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  gap: 32px;
  align-items: start;
}

.code {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.code :deep(.body pre) {
  font-size: 0.875rem;
  --line: 1.6;
}

.full {
  height: 620px;
}

.paper {
  position: sticky;
  top: calc(var(--vp-nav-height) + 24px);
  height: min(680px, calc(100vh - var(--vp-nav-height) - 48px));
}

.milestone {
  margin: 0 0 8px;
  font-weight: 600;
  color: #7E57C2 !important;
}

@media (max-width: 959px) {
  .desc, .bench {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }

  .paper {
    position: static;
    height: auto;
    max-width: 360px;
  }
}
</style>

<style scoped>
/* the setup under the tutorial, after the code */
.setup.after {
  margin: var(--section-gap, 72px) 0 48px; /* under the closing line's dots, as far as the hero's dots are from step 1 */
}
</style>
