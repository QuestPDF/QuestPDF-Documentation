<script setup lang="ts">
import { nextTick, ref, watch } from "vue";
import { faAnglesUpDown, faClipboard, faClipboardCheck } from "@fortawesome/pro-regular-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-common-types";
import Icon from "../Icon.vue";

/* Highlighted code with Copy, and Expand / Collapse when the page has a whole file to swap in. `scrollTo` scrolls the
   pane itself (never the page) so that line sits near the top third. */
const props = defineProps<{
  html: string;
  code: string;
  scrollTo?: number;
  numbers?: boolean;
  expandable?: boolean;
  expanded?: boolean;
}>();

const emit = defineEmits<{ expand: [] }>();

/* Font Awesome has no inward pair of angles for Collapse: this is its angles-up-down with the two angles swapped */
const faAnglesDownUp = {
  prefix: "far",
  iconName: "angles-up-down",
  icon: [384, 512, [], "", "M361.5 41c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-135 135-135-135c-9.4-9.4-24.6-9.4-33.9 0s-9.4 24.6 0 33.9l152 152c9.4 9.4 24.6 9.4 33.9 0l152-152zM209.5 319c-9.4-9.4-24.6-9.4-33.9 0L23.5 471c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l135-135 135 135c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9L209.5 319z"],
} as IconDefinition;

const copied = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;

async function copy() {
  try {
    await navigator.clipboard.writeText(props.code);
  } catch {
    return;
  }

  copied.value = true;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => copied.value = false, 1500);
}

const body = ref<HTMLElement>();

/* a folded part (steps.data.ts `outlineHtml`) opens in place on a click on its pill */
function openFold(event: MouseEvent) {
  const toggle = (event.target as Element).closest<HTMLElement>(".fold-toggle");

  if (!toggle || !body.value)
    return;

  body.value.querySelector<HTMLElement>(`.fold-lines[data-fold="${toggle.dataset.fold}"]`)?.removeAttribute("hidden");
  toggle.nextElementSibling?.classList.contains("fold-tail") && toggle.nextElementSibling.setAttribute("hidden", "");
  toggle.hidden = true;

  /* a pill on a line of its own (invoice.json's products) takes its line with it */
  toggle.closest(".fold-only")?.setAttribute("hidden", "");
}

watch(() => [props.html, props.scrollTo], async () => {
  await nextTick();

  if (!body.value || !props.scrollTo)
    return;

  const line = body.value.querySelectorAll<HTMLElement>(".line")[props.scrollTo - 1];

  if (line)
    body.value.scrollTo({ top: Math.max(0, line.offsetTop - body.value.clientHeight / 3), behavior: "smooth" });
}, { immediate: true, flush: "post" });
</script>

<template>
  <div class="code-pane">
    <div class="bar">
      <button v-if="expandable" type="button" class="pane-button expand" :aria-expanded="expanded" @click="emit('expand')">
        <Icon :icon="expanded ? faAnglesDownUp : faAnglesUpDown" />
        <span>{{ expanded ? "Collapse" : "Expand" }}</span>
      </button>
      <button type="button" class="pane-button" :class="{ done: copied }" @click="copy">
        <Icon :icon="copied ? faClipboardCheck : faClipboard" />
        <span>{{ copied ? "Copied" : "Copy" }}</span>
      </button>
    </div>
    <div ref="body" class="body" :class="{ numbers }" @click="openFold">
      <pre class="shiki"><code v-html="html"></code></pre>
    </div>
  </div>
</template>

<style>
/* registered so that it can be transitioned (the fading scrollbar of the code) */
@property --code-thumb {
  syntax: "<color>";
  inherits: true;
  initial-value: transparent;
}
</style>

<style scoped>
/* the code blocks' background of the documentation pages (DocPages.css) */
.code-pane {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background-color: var(--doc-code-bg);
  overflow: hidden;
}

html.dark .code-pane {
  border-color: rgba(255, 255, 255, 0.06);
}

/* no title bar: Expand and Copy sit over the code's top right corner, on the pane's colour, and show only while the
   pointer is over the code or a button has focus. Always shown where there is no hover (touch) */
.bar {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  border-radius: 8px;
  font-size: 0.8125rem;
  color: var(--vp-c-text-2);
  background-color: var(--doc-code-bg);
}

@media (hover: hover) {
  .code-pane:not(:hover, :focus-within) .bar {
    opacity: 0;
  }
}

.pane-button {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
  border-radius: 8px;
  padding: 4px 10px;
  color: var(--vp-c-text-2);
}

.pane-button:hover {
  color: var(--vp-c-text-1);
  background-color: var(--surface-hover);
}

/* the buttons' text is 13px, the icons never under 16px */
.pane-button .icon {
  width: 1rem;
  height: 1rem;
}

/* Expand comes first and takes the push to the right; Copy sits right beside it */
.expand + .pane-button {
  margin-left: -8px;
}

.pane-button.done {
  color: #43A047;
}

.body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  /* the scrollbar fades in while the pointer is over the code and out after it leaves: the thumb's colour is a
     registered custom property (above), so it can be transitioned, and scrollbar-color follows it */
  --code-thumb: transparent;
  scrollbar-width: thin;
  scrollbar-color: var(--code-thumb) transparent;
  transition: --code-thumb 0.3s;
}

.code-pane:hover .body {
  --code-thumb: color-mix(in srgb, var(--vp-c-text-3) 45%, transparent);
}

.body pre {
  margin: 0;
  padding: 14px 0;
  font-family: var(--vp-font-family-mono);
  font-size: 0.9375rem;
  /* a line's height in whole pixels: with a fraction the coloured backgrounds of neighbouring lines leave hairline
     seams */
  --line: 1.6;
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


/* Changes: red and green where the old code tells the story, a grey block for new code shown alone, light blue on
   the few lines that need the reader's eye (steps.data.ts `marking`) */

.body :deep(.added) {
  background-color: #4CAF5024;
  box-shadow: inset 3px 0 0 #4CAF50AA;
}

.body :deep(.removed) {
  background-color: #F4433620;
  box-shadow: inset 3px 0 0 #F44336AA;
  opacity: 0.75;
  user-select: none;
}

.body :deep(.changed) {
  background-color: rgba(15, 23, 42, 0.05);
}

html.dark .body :deep(.changed) {
  background-color: rgba(255, 255, 255, 0.055);
}

.body :deep(.focus) {
  background-color: rgba(25, 118, 210, 0.12);
}

html.dark .body :deep(.focus) {
  background-color: rgba(100, 181, 246, 0.22);
}


/* Folds: the homepage code window's "{ … }" chip at the end of a folded part's first line */

.body :deep(.fold-toggle) {
  margin-left: 6px;
  border-radius: 4px;
  padding: 0 6px;
  font: inherit;
  line-height: inherit;
  color: var(--code-gutter);
  background-color: var(--surface-inner);
  cursor: pointer;
  user-select: none;
}

.body :deep(.fold-toggle:hover),
.body :deep(.fold-toggle:focus-visible) {
  color: #1976D2;
  background-color: color-mix(in srgb, #1976D2 12%, transparent);
}

html.dark .body :deep(.fold-toggle:hover),
html.dark .body :deep(.fold-toggle:focus-visible) {
  color: #64B5F6;
}

.body :deep(.fold-tail) {
  user-select: none;
}
</style>
