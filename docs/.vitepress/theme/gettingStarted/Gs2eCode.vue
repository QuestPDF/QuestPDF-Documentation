<script setup lang="ts">
import { nextTick, ref, watch } from "vue";
import { foldLabel, hiddenRanges, type Range } from "./Gs2eFit";

/* PROTOTYPE 2e: the step's Program.cs as it fits the stage (a variant of CodePane, bare, line numbers, no bar).
   Folded: everything but the bubbles' lines and the step's marked lines (Gs2eFit), each run one quiet row named by
   what it holds. The pane never scrolls itself: on the stage the page's own scrolling moves it (GsOption2f), and
   `reading` opens every fold for the whole file in the page's flow. A click on a row asks for the whole file there.
   The lines stay in the DOM, folded or not, so the n-th `.line` is always line n. */
const props = defineProps<{
  html: string;
  notes: Range[];
  reading?: boolean;
  folds?: Range[];   /* 2f: fold only these runs (the step's untouched method bodies), not everything around the change */
}>();

const emit = defineEmits<{
  ready: [];
  open: [line: number, top: number];
}>();

const body = ref<HTMLElement>();

function fold() {
  const lines = [...(body.value?.querySelectorAll<HTMLElement>(".line") ?? [])];

  if (!lines.length)
    return;

  for (const { from, to } of props.folds ?? hiddenRanges(lines, props.notes)) {
    const first = lines[from - 1];
    const last = lines[to - 1];
    const wrapper = document.createElement("span");
    wrapper.className = "fold";
    first.before(wrapper);

    /* the lines with the line breaks between them, the break after the last one too, so no empty row is left */
    while (wrapper.nextSibling) {
      const node = wrapper.nextSibling;
      wrapper.append(node);

      if (node === last) {
        if (wrapper.nextSibling?.nodeType === Node.TEXT_NODE)
          wrapper.append(wrapper.nextSibling);
        break;
      }
    }

    const hidden = to - from + 1;
    const label = foldLabel(lines.slice(from - 1, to).map(line => line.textContent ?? ""));
    const row = document.createElement("button");
    row.type = "button";
    row.className = "fold-row";
    row.style.counterIncrement = `line ${hidden}`;
    row.title = "Open the whole file here";
    row.innerHTML = `<span class="fold-pill"><span class="dots">⋯</span> ${hidden} lines${label ? ` <span class="what"></span>` : ""}</span>`;

    if (label)
      row.querySelector(".what")!.textContent = label;

    row.addEventListener("click", () => emit("open", from, row.getBoundingClientRect().top));
    wrapper.before(row);
  }
}

watch(() => props.html, async () => {
  await nextTick();
  fold();
  emit("ready");
}, { immediate: true, flush: "post" });

defineExpose({ body });
</script>

<template>
  <div class="code-pane">
    <div ref="body" class="body" :class="{ reading }">
      <pre class="shiki"><code v-html="html"></code></pre>
    </div>
  </div>
</template>

<style scoped>
.body {
  overflow-x: auto;
  overflow-y: hidden; /* the wheel goes on to the page: only the page scrolls */
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}

.code-pane:hover .body {
  scrollbar-color: color-mix(in srgb, var(--vp-c-text-3) 45%, transparent) transparent;
}

.body pre {
  margin: 0;
  padding: 56px 0 72px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.875rem;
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
  position: relative;
  width: 100%;
  min-height: round(calc(var(--line) * 1em), 1px);
  vertical-align: top;
  padding-inline: 48px 24px;
}

.body :deep(.line)::before {
  counter-increment: line;
  content: counter(line);
  position: absolute;
  left: 0;
  width: 32px;
  text-align: right;
  color: var(--vp-c-text-3);
  opacity: 0.6;
}

.body :deep(.added) {
  border-radius: 6px;
  background-color: #4CAF501C;
}

.body :deep(.added + .added) {
  border-top-left-radius: 0;
  border-top-right-radius: 0;
}

.body :deep(.added:has(+ .added)) {
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}

.body :deep(.word) {
  border-radius: 3px;
  background-color: #4CAF5038;
  box-shadow: 0 0 0 2px #4CAF5038;
}

/* a folded run: the lines hidden, one row in their place; the whole file opens them all */
.body :deep(.fold) {
  display: none;
}

/* .body.reading: weightier than the .body rules around, which otherwise kept the rows (and their line count) in the
   whole file */
.body.reading :deep(.fold) {
  display: contents;
}

.body.reading :deep(.fold-row) {
  display: none;
}

.body :deep(.fold-row) {
  display: block;
  width: 100%;
  padding: 2px 0 2px 48px;
  text-align: left;
  cursor: pointer;
}

.body :deep(.fold-pill) {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 6px;
  padding: 0 10px;
  font-family: var(--vp-font-family-base);
  font-size: 0.75rem;
  line-height: 1.375rem;
  color: var(--vp-c-text-3);
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}

.body :deep(.fold-pill .what) {
  font-family: var(--vp-font-family-mono);
  font-size: 0.6875rem;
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
</style>
