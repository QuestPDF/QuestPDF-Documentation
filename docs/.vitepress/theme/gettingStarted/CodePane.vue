<script setup lang="ts">
import { nextTick, ref, watch } from "vue";
import { faCheck, faCopy } from "@fortawesome/pro-regular-svg-icons";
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
}>();

const { copied, copy } = useCopy();
const body = ref<HTMLElement>();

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
  <div class="code-pane" :class="{ bare }">
    <div class="bar">
      <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <span v-if="!bare" class="filename">{{ filename ?? "Program.cs" }}</span>
      <span v-if="label" class="label">{{ label }}</span>
      <span v-if="added !== undefined" class="stat"><b class="plus">+{{ added }}</b><b v-if="removed" class="minus">−{{ removed }}</b></span>
      <button type="button" class="copy" :class="{ done: copied === code }" @click="copy(code)">
        <Icon :icon="copied === code ? faCheck : faCopy" />
        <span>{{ copied === code ? "Copied" : "Copy" }}</span>
      </button>
    </div>
    <div ref="body" class="body" :class="{ numbers: !noNumbers }">
      <pre class="shiki"><code v-html="html"></code></pre>
    </div>
  </div>
</template>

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

.copy.done {
  color: #43A047;
}

.body {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.body pre {
  margin: 0;
  padding: 14px 0;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8125rem;
  line-height: 1.55;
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
  min-height: 1.55em;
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

.body :deep(.gap) {
  height: 1.55em;
  background: repeating-linear-gradient(90deg, var(--vp-c-divider) 0 4px, transparent 4px 8px) center / 100% 1px no-repeat;
}

.body :deep(.gap)::before {
  content: "" !important;
  counter-increment: none !important;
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
</style>
