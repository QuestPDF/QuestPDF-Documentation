<script setup lang="ts">
import { computed, ref } from "vue";
import { useAgentSession } from "./agentSession";
import HomePageQuickStartCode from "./HomePageQuickStartCode.vue";
import HomePageQuickStartComposer from "./HomePageQuickStartComposer.vue";
import { data as session } from "./quickStart.data";

/* The quick start: a coding session (quickStart.data.ts, played by agentSession.ts) shown as code, a composer and
   the rendered page, always whole. */

const windowElement = ref<HTMLElement | null>(null);
const { frame, held, paused, scrolledDown } = useAgentSession(windowElement, session);

const prompts = session.rounds.map(round => round.prompt);
const file = "Invoice.cs";
const title = "Invoice.pdf";

/* the page after each request, rendered by codeExamples/render/render.mjs from the code in view; its size is in points */
const page = { width: 595, height: 842, src: (requests: number) => `/homepage/quick-start-${requests}.webp` };
const last = prompts.length;

/* only the page shown, the one under it and the next one are in the document; the last one's next is the first, as the
   session starts over */
const pages = computed(() => Array.from({ length: last + 1 }, (_, index) => index)
    .filter(index => Math.abs(index - frame.value.page) <= 1 || (frame.value.page === last && index === 0)));
</script>

<template>
  <div class="panel quick-start">
    <div ref="windowElement" class="window" :class="{ paused, preview: frame.stage === 'preview' }">
      <div class="window-header">
        <span class="dot red" />
        <span class="dot yellow" />
        <span class="dot green" />

        <span class="window-title">{{ file }}</span>
      </div>

      <div class="window-body" :class="{ resetting: frame.resetting }">
        <!-- the composer sticks within this part, so it never rides up over the code's title bar -->
        <div class="window-main">
          <HomePageQuickStartCode :session="session" :code="frame.code" :file="file" />
          <HomePageQuickStartComposer v-model:held="held" :frame="frame" :prompts="prompts" :paused="paused" :waiting="!scrolledDown" />
        </div>

        <div class="viewer">
          <div class="window-header">
            <span class="buttons">
              <span class="dot red" />
              <span class="dot yellow" />
              <span class="dot green" />
            </span>

            <span class="window-title">{{ title }}</span>
          </div>

          <div class="result">
            <div class="page" :style="{ '--ratio': page.width / page.height }">
              <img v-for="index of pages" :key="index" :src="page.src(index)" :alt="index === frame.page ? `${title} rendered by QuestPDF` : ''" :class="{ shown: index <= frame.page }" :width="page.width" :height="page.height" loading="lazy">
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

.quick-start {
  padding: 0;
  overflow: clip; /* the embedded window follows the panel's corners; clip, unlike hidden, lets the composer stick */
}

/* the panel's rim goes over both windows: the page's is positioned, so it would cover its half of the rim */
html.dark .quick-start::before {
  z-index: 1;
}


/* Windows */

/* the body has no box of its own here, so the page's window can reach up beside the title bar; the two
   halves are equal while the code has room for its longest line (68 characters); below that the page gives way */
.window {
  --code-width: 640px;

  display: grid;
  grid-template-columns: minmax(0, 1fr) min(50%, 100% - var(--code-width));
  grid-template-rows: auto 1fr;
  grid-template-areas:
      "header viewer"
      "main viewer";
  min-width: 0;
  background-color: var(--vp-c-bg);
}

.window-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px 8px 24px;
  border-bottom: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg);
}

/* the code's bar sits in the panel's top-left corner, so its lights start where the 32px rounding ends */
.window > .window-header {
  grid-area: header;
  padding-left: 32px;
}

/* the title bars wear the panel's own surface; it is see-through, so the canvas and its grain go under it */
html.dark .window-header {
  background-color: var(--custom-page-bg);
  background-image: var(--surface-sheen), linear-gradient(var(--surface) 0 0), var(--canvas-grain);
}

.window-body {
  display: contents;
}

.result {
  transition: opacity 0.45s ease;
}

/* the composer stays as the session first starts: it already holds the first request */
.window-body.resetting :is(.code-source, .result),
.window:not(.preview) .window-body.resetting .composer {
  opacity: 0;
}

/* the composer sticks within this column, so this padding keeps it clear of the title bar */
.window-main {
  grid-area: main;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding-top: 12px;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 6px;
  background-color: #8883;
  transition: background-color 100ms ease-in-out;
}

.dot.red {
  --lit: #F44336CC;
}

.dot.yellow {
  --lit: #FFC107CC;
}

.dot.green {
  --lit: #4CAF50CC;
}

.window:has(> .window-header:hover, .window-main:hover) > .window-header .dot,
.viewer:hover .dot {
  background-color: var(--lit);
}


/* Result */

/* the desk is the viewer's, not the result's, so it stays while the session fades out and starts over */
.viewer {
  position: relative;
  grid-area: viewer;
  display: flex;
  flex-direction: column;
  min-width: 0;
  border-left: 1px solid var(--vp-c-divider);
  background-color: light-dark(#E3E7EE, var(--surface-inner));
}

.buttons {
  display: flex;
  gap: 6px;
}

.window-title {
  margin-left: 12px;
  padding: 4px 10px;
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1.25rem;
  color: var(--vp-c-text-2);
}

/* the page is as large as fits, whole, with the padding around it */
.result {
  flex-grow: 1;
  container-type: size;
  display: grid;
  place-items: center;
  padding: 24px;
}

.page {
  position: relative;
  width: min(100cqw, 100cqh * var(--ratio));
  aspect-ratio: var(--ratio);
  overflow: hidden;
  border-radius: 2px;
  background-color: white;
  box-shadow:
      0 0 0 1px light-dark(rgba(16, 24, 40, 0.1), rgba(255, 255, 255, 0.1)),
      0 6px 18px -8px light-dark(rgba(16, 24, 40, 0.25), rgba(0, 0, 0, 0.6));
  transition: opacity 0.5s ease;
}

/* a little see-through, so the white page does not glare on the dark desk */
html.dark .page {
  opacity: 0.9;
}

/* dimmed with the composer while the session is not playing, and until it first plays, so neither pulls the eye from the
   hero's buttons */
.window:is(.paused, .preview) .page {
  opacity: 0.6;
}

html.dark .window:is(.paused, .preview) .page {
  opacity: 0.5;
}

/* each new page fades in over the last one, which stays whole under it, so only what changed is seen to change */
.page img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
}

.page img.shown {
  opacity: 1;
  transition: opacity 0.25s ease;
}

@media (prefers-reduced-motion: reduce) {
  .page img.shown {
    transition: none;
  }
}


/* the code and the page stay side by side down to 1024px; smaller code keeps the halves equal on a 13" laptop */
@media screen and (max-width: 1343px) {
  .window {
    --code-width: 600px;
  }
}

/* below 1024px the page's window goes under the code, with the composer between them */
@media screen and (max-width: 1023px) {
  .window {
    display: flex;
    flex-direction: column;
  }

  .window-body {
    display: flex;
    flex-direction: column;
  }

  .window-main {
    display: contents;
  }

  .viewer {
    border-left: none;
    border-top: 1px solid var(--vp-c-divider);
  }

  /* mid-panel here, where the panel has no sheen */
  html.dark .viewer .window-header {
    background-image: linear-gradient(var(--surface) 0 0), var(--canvas-grain);
  }

  .result {
    aspect-ratio: 1;
    max-height: 600px;
  }
}

@media screen and (max-width: 760px) {
  .window-header {
    padding: 8px 16px;
  }

  .result {
    padding: 16px;
  }
}

/* phones: the section runs edge to edge, with no title bars */
@media screen and (max-width: 600px) {
  .quick-start {
    margin-inline: calc(var(--custom-page-gutter) * -1);
    border-radius: 0;
  }

  .window-header {
    display: none;
  }
}

</style>
