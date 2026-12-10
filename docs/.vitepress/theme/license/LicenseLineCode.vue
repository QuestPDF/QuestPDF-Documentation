<script setup lang="ts">
import { ref } from "vue";
import { faCheck, faCopy } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";

/* the line of code that sets a license (type: a LicenseType value), with a copy button */
const props = defineProps<{ type: string }>();

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

async function copy() {
  try {
    await navigator.clipboard.writeText(`QuestPDF.Settings.License = LicenseType.${props.type};`);
  } catch {
    return;
  }

  copied.value = true;
  clearTimeout(timer);
  timer = setTimeout(() => copied.value = false, 1500);
}
</script>

<template>
  <div class="license-line">
    <!-- the non-breaking space keeps the "=" on the first line when the code wraps -->
    <pre tabindex="0"><code><span class="name">QuestPDF</span>.<span class="name">Settings</span>.<span class="name">License</span>&nbsp;= <span class="name">LicenseType</span>.<span class="type">{{ type }}</span>;</code></pre>
    <button type="button" class="copy" :class="{ done: copied }" aria-label="Copy the code" @click="copy">
      <Icon :icon="copied ? faCheck : faCopy" />
    </button>
    <span class="visually-hidden" aria-live="polite">{{ copied ? "Copied" : "" }}</span>
  </div>
</template>

<style scoped>
.license-line {
  container-type: inline-size;
  position: relative;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background-color: var(--vp-c-bg);
}

html.dark .license-line {
  border-color: transparent;
  background-color: var(--surface-inner);
}

/* the code wraps after the "="; on the narrowest phones it scrolls, left of the button */
pre {
  overflow-x: auto;
  margin-right: 52px;
  border-radius: inherit;
  padding: 18px 0 18px 16px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.875rem;
  line-height: 1.5;
  white-space: pre-wrap;
  color: light-dark(#000000, #D4D4D4);
}

/* the longest line needs 515px at that size: a box with hardly more sets the code a step smaller before it wraps */
@container (max-width: 517px) {
  pre {
    font-size: 0.8125rem;
  }
}

/* The colours of the documentation's code blocks (light-plus, dark-plus). The license's name is the one part that
   differs between the lines, so it takes the yellow of method names; in light a stronger amber, as light-plus's own
   (#795E26) is too close to the navy to be noticed. */

.name {
  color: light-dark(#001080, #9CDCFE);
}

.type {
  color: light-dark(#9A6700, #DCDCAA);
}

.copy {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  font-size: 1rem;
  color: var(--vp-c-text-3);
}

.copy:is(:hover, :focus-visible) {
  color: var(--vp-c-text-1);
  background-color: var(--surface-hover);
}

.copy.done {
  color: light-dark(#00855F, #39CC8F);
}
</style>
