<script setup lang="ts">
import { ref } from "vue";
import { useData } from "vitepress";
import { useDotWings } from "../dotWings";
import { faCodeCommit } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import { data } from "./steps.data";
import { usePageKeys, useStepJumps } from "./useCopy";
import GsHero from "./GsHero.vue";
import GsSetup from "./GsSetup.vue";
import GsClosing from "./GsClosing.vue";
import GsKeyHint from "./GsKeyHint.vue";
import CodePane from "./CodePane.vue";
import PagePreview from "./PagePreview.vue";
import crops from "./crops.json";

/* PROTOTYPE 6 "Commit log": the tutorial as a project's history, in a form every developer already reads. Each step
   is a commit: message, +/− counts, the diff, the page it renders, and the whole file to copy. Tags mark where
   Quick start ends and where the invoice is done. Beside each diff only the pages that changed; the finished
   invoice, all pages side by side, closes the log. */
const open = ref<number>();
const chapterOf = (id: string) => data.chapters.find(chapter => chapter.id === id)!;

/* beside each diff only the part of the page that changed: a full-width band, cut out where the page differs from
   the previous step's (crops.json, measured from the page images). A click shows the whole page; a page that is new
   or changed almost everywhere is shown whole from the start. */
const bands = crops as Record<string, { top: number; height: number; hide?: boolean }>;
/* the fade at a cut edge: straight across the page, 12.5% of the width deep, eased (slow start, slow end), squared
   so it is faint soon; cubed on the dark theme, where a white page shows through even a faint fade. A straight fade
   looks as if it ran up into the corners (the page's sharp sides stay visible longer than its middle), so only the
   ends get a small counter-bend: at each cut corner the fade reaches a little lower. crops.json grows each cut side by the 12.5%, so
   the fade never covers the change. */
const ease = [0, 0.013, 0.049, 0.104, 0.175, 0.259, 0.352, 0.45, 0.55, 0.648, 0.741, 0.825, 0.896, 0.951, 0.987, 1];
const { isDark } = useData();

function fade(atBottom: boolean, curve: number[]) {
  const stops = curve.map((a, i) => `rgba(0, 0, 0, ${a.toFixed(4)}) ${(12.5 * i / (curve.length - 1)).toFixed(3)}cqw`);
  return `linear-gradient(${atBottom ? "to top" : "to bottom"}, ${stops.join(", ")})`;
}

/* the counter-bend: a soft, tall and narrow oval at each cut corner, centred 1% of the width outside the page so
   only its inner half reaches in; clear at its centre and opaque at its rim, so
   the side fades a little lower than the middle with no hard shape. It stays inside the page's side margin. */
const corner = (x: string, y: string) =>
  `radial-gradient(4cqw 16cqw at ${x} ${y}, rgba(0, 0, 0, 0.38), rgba(0, 0, 0, 0.6) 45%, rgba(0, 0, 0, 0.9) 75%, #000)`;

function maskFor(band: { top: number; height: number }) {
  const curve = ease.map(a => a ** (isDark.value ? 3 : 2));
  const top = band.top > 0;
  const bottom = band.top + band.height < 0.999;

  /* every layer multiplies the ones under it */
  const layers = [
    ...(top ? [fade(false, curve), corner("-1cqw", "0"), corner("calc(100% + 1cqw)", "0")] : []),
    ...(bottom ? [fade(true, curve), corner("-1cqw", "100%"), corner("calc(100% + 1cqw)", "100%")] : [])
  ];

  return layers.length
    ? { maskImage: layers.join(", "), maskComposite: layers.map(() => "intersect").join(", ") }
    : {};
}

/* a page left out on purpose: it only reflowed, the change worth seeing is on another page */
const shownPages = (s: typeof data.steps[number]) => s.changedPages.filter(url => !bands[url]?.hide);
const whole = ref(new Set<string>());
const toggleWhole = (url: string) => whole.value.has(url) ? whole.value.delete(url) : whole.value.add(url);
const pageNumber = (s: typeof data.steps[number], url: string) => s.pages.indexOf(url) + 1;

/* whole pages (no band to cut out): two or more stack up and take a lot of room, so they share one page that turns
   with its edge arrows or ← / → (the step across the middle of the window turns) */
const wholePages = (s: typeof data.steps[number]) => shownPages(s).filter(url => !bands[url]);
const bandPages = (s: typeof data.steps[number]) => wholePages(s).length > 1 ? shownPages(s).filter(url => bands[url]) : shownPages(s);
const previews: InstanceType<typeof PagePreview>[] = [];
usePageKeys(() => previews);

/* ↑ and ↓ jump to the previous and the next commit */
const log = ref<HTMLElement>();
useStepJumps(() => [...log.value?.querySelectorAll<HTMLElement>(".commit") ?? []]);

/* the dot wings beside the header, as on the homepage and the Companion App page */
const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs5 texture-dots">
    <div class="content">
      <GsHero lead="The invoice, built commit by commit. Copy any of them and continue from there." />

      <GsKeyHint pages />

      <ol ref="log" class="log">
        <template v-for="(s, index) of data.steps" :key="s.id">
          <li v-if="index === 0 || data.steps[index - 1].chapter !== s.chapter" class="chapter">
            <span class="branch">{{ chapterOf(s.chapter).title }}</span>
            <span class="lead">{{ chapterOf(s.chapter).lead }}</span>
          </li>

          <li :id="s.id" class="commit">
            <span class="node"><Icon :icon="faCodeCommit" /></span>
            <div class="card panel">
              <header class="head">
                <code class="sha">step-{{ String(s.number).padStart(2, "0") }}</code>
                <h3>{{ s.title }}</h3>
                <span class="stat"><b class="plus">+{{ s.added }}</b> <b v-if="s.removed" class="minus">−{{ s.removed }}</b></span>
              </header>
              <p class="msg" v-html="s.text"></p>
              <div class="body" :class="{ wide: !s.changedPages.length }">
                <CodePane v-if="open !== index" :html="s.diffHtml" :code="s.code" no-numbers :filename="s.number === 1 ? 'Program.cs' : 'Program.cs (diff)'" class="diff" :expandable="index > 0" @expand="open = index" />
                <CodePane v-else :html="s.html" :code="s.code" :scroll-to="s.firstChange" class="full" expandable expanded @expand="open = undefined" />
                <div v-if="s.changedPages.length" class="shots">
                  <figure v-if="wholePages(s).length > 1" class="shot turning">
                    <PagePreview :ref="el => previews[index] = el as any" edge :pages="wholePages(s)" />
                    <figcaption class="keys"><kbd>←</kbd><kbd>→</kbd> pages</figcaption>
                  </figure>
                  <figure v-for="url of bandPages(s)" :key="url" class="shot">
                    <div class="frame">
                    <button type="button" class="sheet" :class="bands[url] && !whole.has(url) ? {
                              cropped: true,
                              'fade-top': bands[url].top > 0,
                              'fade-bottom': bands[url].top + bands[url].height < 0.999
                            } : undefined"
                            :style="bands[url] && !whole.has(url) ? {
                              aspectRatio: `909 / ${Math.round(1286 * bands[url].height)}`,
                              ...maskFor(bands[url])
                            } : undefined"
                            :disabled="!bands[url]" :aria-label="whole.has(url) ? 'Show only the changed part' : 'Show the whole page'"
                            @click="toggleWhole(url)">
                      <!-- not lazy: in a band the image sits mostly outside the clipped box, and the browser would never see it to load it -->
                      <img :src="url" alt=""
                           :style="bands[url] && !whole.has(url) ? { top: `${-bands[url].top / bands[url].height * 100}%` } : undefined" />
                    </button>
                    </div>
                    <figcaption>
                      <span>Page {{ pageNumber(s, url) }}<template v-if="s.pages.length > 1"> of {{ s.pages.length }}</template></span>
                      <span v-if="bands[url]" class="hint">{{ whole.has(url) ? "whole page · click for the change" : "the changed part · click for the whole page" }}</span>
                    </figcaption>
                  </figure>
                </div>
              </div>
            </div>
          </li>

          <li v-if="s.number === 2" class="tag">
            <span class="tag-pill">quick-start</span>
            <span>Your first PDF, styled and live. Stop here, or keep going for a real invoice.</span>
          </li>
        </template>
        <li class="tag done">
          <span class="tag-pill">invoice ✓</span>
          <span>A three-page invoice from JSON: header, table, totals, addresses, comments and payment.</span>
        </li>
        <li class="result">
          <PagePreview spread :pages="data.steps[data.steps.length - 1].pages" />
        </li>
      </ol>

      <GsClosing />

      <!-- the video and the code first; installing comes after, once the reader has seen what they get -->
      <GsSetup class="setup after" />
    </div>
  </div>
</template>

<style scoped>
.setup {
  margin: 48px 0 64px;
}

.log {
  position: relative;
  margin: 0;
  padding: 0 0 0 48px;
  list-style: none;
}

.log::before {
  content: "";
  position: absolute;
  left: 15px;
  top: 8px;
  bottom: 8px;
  width: 2px;
  background-color: var(--vp-c-divider);
}

.chapter {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 40px 0 16px;
}

.branch {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.lead {
  color: var(--vp-c-text-2);
}

.commit {
  position: relative;
  padding: 10px 0;
}

.node {
  position: absolute;
  left: -48px;
  top: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  color: #1976D2;
  background-color: var(--vp-c-bg);
  border: 2px solid #1976D2;
  font-size: 0.875rem;
}

.card {
  padding: 20px 24px;
}

.head {
  display: flex;
  align-items: baseline;
  gap: 12px;
  flex-wrap: wrap;
}

.sha {
  font-family: var(--vp-font-family-mono);
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
}

.head h3 {
  margin: 0;
}

.stat {
  margin-left: auto;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8125rem;
}

.plus { color: #43A047; }
.minus { color: #E53935; }

.msg {
  margin: 8px 0 16px !important;
}

.msg :deep(code) {
  border-radius: 4px;
  padding: 2px 5px;
  font-size: 0.875em;
  color: var(--vp-code-color);
  background-color: var(--vp-code-bg);
}

.body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.55fr);
  gap: 20px;
  align-items: start;
}

.body.wide {
  grid-template-columns: minmax(0, 1fr);
}

.shots {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.shot {
  margin: 0;
}

/* several whole pages in one, as on the other pages, turned with its arrows or the keys */
.keys {
  justify-content: center;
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

.sheet {
  position: relative;
  display: block;
  width: 100%;
  overflow: hidden;
  border-radius: 6px;
  background-color: #FFF;
  cursor: zoom-in;
}

/* the paper's thin edge and shadow come from the frame, so they follow the fades of a cut-out band */
.frame {
  container-type: inline-size;
  filter: drop-shadow(0 0 0.5px rgba(16, 24, 40, 0.35)) drop-shadow(0 10px 14px rgba(16, 24, 40, 0.18));
}

/* a cut-out band has no shadow and no edge: only the fade sets it apart */
.frame:has(.cropped) {
  filter: none;
}

.sheet:not(.cropped) {
  cursor: zoom-out;
}

.sheet:disabled {
  cursor: default;
}

.sheet img {
  display: block;
  width: 100%;
}

.sheet.cropped img {
  position: absolute;
  left: 0;
}

/* where the page goes on above or below the band, that edge fades out into the background (about a centimetre);
   an edge that is the page's own top or bottom stays sharp */
/* on the light theme the paper keeps thin sides, drawn over the image and fading out with it */
.sheet.cropped::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  box-shadow: inset 0 0 0 1px rgba(16, 24, 40, 0.16);
}

html.dark .sheet.cropped::after {
  display: none;
}

.sheet.cropped.fade-top {
  border-top-left-radius: 0;
  border-top-right-radius: 0;
}

.sheet.cropped.fade-bottom {
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}

figcaption {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
  font-size: 0.8125rem;
  color: var(--vp-c-text-2);
}

figcaption .hint {
  color: var(--vp-c-text-3);
}

.result {
  padding: 8px 0 24px;
}

.full {
  height: 480px;
}

.tag {
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 16px 0;
  color: var(--vp-c-text-1);
}

.tag::before {
  content: "";
  position: absolute;
  left: -40px;
  width: 16px;
  height: 16px;
  border-radius: 4px;
  transform: rotate(45deg);
  background-color: #7E57C2;
}

.tag-pill {
  flex: none;
  border-radius: 999px;
  padding: 4px 12px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8125rem;
  font-weight: 600;
  color: #FFF;
  background-color: #7E57C2;
}

.tag.done::before, .tag.done .tag-pill {
  background-color: #43A047;
}

@media (max-width: 767px) {
  .body {
    grid-template-columns: minmax(0, 1fr);
  }

  .shots {
    max-width: 420px;
  }
}
</style>

<style scoped>
/* the setup under the tutorial, after the code */
.setup.after {
  margin: var(--section-gap, 72px) 0 48px; /* under the closing line's dots, as far as the hero's dots are from step 1 */
}
</style>
