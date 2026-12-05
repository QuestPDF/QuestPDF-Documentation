<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { faCheck, faChevronDown, faCopy } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import { useCopy } from "./useCopy";

/* PROTOTYPE: a whole Program.cs (or a diff) with line numbers, the step's lines marked, a copy button.
   `scrollTo` scrolls the pane itself (never the page) so that line sits near the top third. */
const props = defineProps<{
  html: string;
  code: string;
  scrollTo?: number;
  filename?: string;
  noNumbers?: boolean;
  label?: string;
  bare?: boolean;
  added?: number;
  removed?: number;
  barless?: boolean;
  expandable?: boolean; /* an Expand / Collapse button beside Copy; the page swaps the diff for the whole file */
  expanded?: boolean;
  folds?: { from: number; to: number }[]; /* method bodies to fold: the lines between "{" (from) and "}" (to) */
  noFoldToggle?: boolean; /* fold, but without the Expand / Collapse button (each method still opens on a click) */
}>();

const emit = defineEmits<{ expand: [] }>();

/* panes with folded methods get their own Expand / Collapse: all methods open, or all folded again */
const foldsOpen = ref(false);
const canFold = computed(() => !props.expandable && !props.noFoldToggle && !!props.folds?.length);

function toggleFolds() {
  foldsOpen.value = !foldsOpen.value;

  if (!foldsOpen.value)
    body.value?.querySelectorAll(".fold.open").forEach(fold => fold.classList.remove("open"));
}

const { copied, copy } = useCopy();
const body = ref<HTMLElement>();

/* folding: the lines between a method's "{" and "}" go into a hidden wrapper (with the line breaks between them,
   so no empty rows are left), and a quiet row "⋯ 30 lines" stands in their place; clicking it unfolds the method.
   The row adds the hidden lines to the line counter, so the numbers after it stay right. The lines stay in the DOM,
   so `scrollTo` and anything else counting `.line` elements still finds the same line. */
function fold() {
  const lines = body.value?.querySelectorAll<HTMLElement>(".line");

  if (!lines)
    return;

  for (const { from, to } of props.folds ?? []) {
    const first = lines[from];      /* the first line after "{" */
    const close = lines[to - 1];    /* the "}" line, which stays */

    if (!first || !close || first === close || first.closest(".fold"))
      continue;

    const hidden = to - 1 - from;
    const wrapper = document.createElement("span");
    wrapper.className = "fold";
    first.before(wrapper);

    while (wrapper.nextSibling && wrapper.nextSibling !== close)
      wrapper.append(wrapper.nextSibling);

    const row = document.createElement("button");
    row.type = "button";
    row.className = "fold-row";
    row.style.counterIncrement = `line ${hidden}`;
    row.innerHTML = `<span class="fold-pill">⋯ ${hidden} lines unchanged</span>`;
    row.addEventListener("click", () => wrapper.classList.add("open"));
    wrapper.before(row);
  }
}

watch(() => [props.html, props.scrollTo], async () => {
  foldsOpen.value = false;
  await nextTick();
  fold();

  if (!body.value || !props.scrollTo)
    return;

  const line = body.value.querySelectorAll<HTMLElement>(".line")[props.scrollTo - 1];

  if (line)
    body.value.scrollTo({ top: Math.max(0, line.offsetTop - body.value.clientHeight / 3), behavior: "smooth" });
}, { immediate: true, flush: "post" });
</script>

<template>
  <div class="code-pane" :class="{ bare, barless }">
    <div class="bar">
      <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <span v-if="!bare" class="filename">{{ filename ?? "Program.cs" }}</span>
      <span v-if="label" class="label">{{ label }}</span>
      <span v-if="added !== undefined" class="stat"><b class="plus">+{{ added }}</b><b v-if="removed" class="minus">−{{ removed }}</b></span>
      <button v-if="expandable" type="button" class="copy expand" :aria-expanded="expanded" @click="emit('expand')">
        <Icon :class="{ flipped: expanded }" :icon="faChevronDown" />
        <span>{{ expanded ? "Collapse" : "Expand" }}</span>
      </button>
      <button v-if="canFold" type="button" class="copy expand" :aria-expanded="foldsOpen" @click="toggleFolds">
        <Icon :class="{ flipped: foldsOpen }" :icon="faChevronDown" />
        <span>{{ foldsOpen ? "Collapse" : "Expand" }}</span>
      </button>
      <button type="button" class="copy" :class="{ done: copied === code }" @click="copy(code)">
        <Icon :icon="copied === code ? faCheck : faCopy" />
        <span>{{ copied === code ? "Copied" : "Copy" }}</span>
      </button>
    </div>
    <div ref="body" class="body" :class="{ numbers: !noNumbers, 'folds-open': foldsOpen }">
      <pre class="shiki"><code v-html="html"></code></pre>
    </div>
  </div>
</template>

<style>
/* registered so that it can be transitioned (the fading scrollbar of the code) */
@property --gs-thumb {
  syntax: "<color>";
  inherits: true;
  initial-value: transparent;
}
</style>

<style scoped>
.code-pane {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background-color: var(--vp-c-bg);
  overflow: hidden;
}

html.dark .code-pane {
  border-color: rgba(255, 255, 255, 0.06);
  background-color: #16181D;
}

.bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 8px 8px 16px;
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: 0.8125rem;
  color: var(--vp-c-text-2);
}

.dots {
  display: flex;
  gap: 6px;
}

.dots i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: var(--vp-c-divider);
}

.filename {
  font-family: var(--vp-font-family-mono);
}

.label {
  border-radius: 6px;
  padding: 1px 8px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #1976D2;
  background-color: color-mix(in srgb, #1976D2 12%, transparent);
}

html.dark .label {
  color: #64B5F6;
}

/* the change counts as GitHub shows them: green additions, red deletions, no chip */
.stat {
  display: flex;
  gap: 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8125rem;
}

.plus {
  color: #43A047;
}

.minus {
  color: #E53935;
}

.copy {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
  border-radius: 8px;
  padding: 4px 10px;
  color: var(--vp-c-text-2);
}

.copy:hover {
  color: var(--vp-c-text-1);
  background-color: var(--surface-hover);
}

/* Expand comes first and takes the push to the right; Copy sits right beside it */
.expand + .copy {
  margin-left: -8px;
}

.expand .flipped {
  transform: rotate(180deg);
}

.copy.done {
  color: #43A047;
}

.body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  /* the scrollbar fades in while the pointer is over the code and out after it leaves: the thumb's colour is a
     registered custom property (below), so it can be transitioned, and scrollbar-color follows it */
  --gs-thumb: transparent;
  scrollbar-width: thin;
  scrollbar-color: var(--gs-thumb) transparent;
  transition: --gs-thumb 0.3s;
}

.code-pane:hover .body {
  --gs-thumb: color-mix(in srgb, var(--vp-c-text-3) 45%, transparent);
}

.body pre {
  margin: 0;
  padding: 14px 0;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8125rem;
  /* a line's height in whole pixels: with a fraction (1.55 × 13px = 20.15px) the coloured backgrounds of
     neighbouring lines leave hairline seams. A page sets --line to change the spacing */
  --line: 1.55;
  line-height: round(calc(var(--line) * 1em), 1px);
}

.body code {
  display: block;
  width: fit-content;
  min-width: 100%;
  counter-reset: line;
}

.body :deep(.line) {
  display: inline-block;
  width: 100%;
  min-height: round(calc(var(--line) * 1em), 1px);
  vertical-align: top;
  padding-inline: 20px 24px;
  transition: background-color 0.4s;
}

.numbers :deep(.line) {
  padding-left: 56px;
  position: relative;
}

.numbers :deep(.line)::before {
  counter-increment: line;
  content: counter(line);
  position: absolute;
  left: 0;
  width: 40px;
  text-align: right;
  color: var(--vp-c-text-3);
  opacity: 0.6;
}

.body :deep(.added) {
  background-color: #4CAF5024;
  box-shadow: inset 3px 0 0 #4CAF50AA;
}

/* in an edited line, only the new part, in the green of the added lines (option 2) */
.body :deep(.word) {
  border-radius: 3px;
  background-color: #4CAF5038;
  box-shadow: 0 0 0 2px #4CAF5038;
}

.body :deep(.removed) {
  background-color: #F4433620;
  box-shadow: inset 3px 0 0 #F44336AA;
  opacity: 0.75;
  user-select: none;
}

.body :deep(.removed)::before {
  content: "" !important;
  counter-increment: none !important;
}

/* a folded method: the lines hidden, a quiet row in their place, unfolded for good on a click */
.body :deep(.fold) {
  display: none;
}

.body :deep(.fold.open) {
  display: contents;
}

.body :deep(.fold-row) {
  display: block;
  width: 100%;
  padding: 2px 0 2px 76px;
  text-align: left;
  cursor: pointer;
}

.bare .body :deep(.fold-row) {
  padding-left: 68px;
}

.folds-open :deep(.fold) {
  display: contents;
}

.folds-open :deep(.fold-row),
.body :deep(.fold-row:has(+ .fold.open)) {
  display: none;
}

.body :deep(.fold-pill) {
  display: inline-block;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 6px;
  padding: 0 10px;
  font-family: var(--vp-font-family-base);
  font-size: 0.75rem;
  line-height: 1.375rem;
  color: var(--vp-c-text-3);
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}

.body :deep(.fold-row:hover .fold-pill) {
  border-style: solid;
  border-color: #1976D2;
  color: #1976D2;
  background-color: color-mix(in srgb, #1976D2 8%, transparent);
}

html.dark .body :deep(.fold-row:hover .fold-pill) {
  border-color: #64B5F6;
  color: #64B5F6;
}

.body :deep(.gap) {
  height: round(calc(var(--line) * 1em), 1px);
  background: repeating-linear-gradient(90deg, var(--vp-c-divider) 0 4px, transparent 4px 8px) center / 100% 1px no-repeat;
}

.body :deep(.gap)::before {
  content: "" !important;
  counter-increment: none !important;
}
/* no bar: the frame stays, the copy button floats in the top right corner and the code gets the bar's height */
.barless {
  position: relative;
}

.barless .bar {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 1;
  padding: 0;
  border-bottom: none;
}

.barless .dots,
.barless .filename {
  display: none;
}

.barless .copy {
  border: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg);
}

html.dark .barless .copy {
  background-color: #16181D;
}

/* no window: the code sits on the page itself, fading out at the top and bottom */
.code-pane.bare,
html.dark .code-pane.bare {
  border: none;
  border-radius: 0;
  background: none;
}

.bare .bar {
  padding: 0 0 12px;
  border-bottom: none;
}

.bare .dots {
  display: none;
}

.bare .body {
  mask-image: linear-gradient(transparent, #000 48px, #000 calc(100% - 96px), transparent);
}

.bare .body pre {
  padding: 40px 0 120px;
  font-size: 0.875rem;
}

.bare .numbers :deep(.line) {
  padding-left: 48px;
}

.bare .body :deep(.added) {
  border-radius: 6px;
  box-shadow: none;
  background-color: #4CAF501C;
}

/* a run of added lines is one block: only its first line keeps the top corners, only its last the bottom ones */
.bare .body :deep(.added + .added) {
  border-top-left-radius: 0;
  border-top-right-radius: 0;
}

.bare .body :deep(.added:has(+ .added)) {
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}
</style>
