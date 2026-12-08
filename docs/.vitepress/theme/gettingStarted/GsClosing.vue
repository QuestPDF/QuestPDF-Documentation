<script setup lang="ts">
import { data } from "./steps.data";
import { useCopy } from "./useCopy";

/* PROTOTYPE: the end of the tutorial: one quiet line, the whole program to copy and the way on, then the same dots
   as under the hero. The tutorial opened with them and closes with them; the setup follows. ↓ after the last step
   comes here (useStepScroll finds it by its class), ↑ from here goes back. */
/* `code`: the program a page ends with, when it is not the last step's (option 5 saves the PDF) */
const props = defineProps<{ code?: string }>();
const fullCode = props.code ?? data.steps[data.steps.length - 1].code;
const { copied, copy } = useCopy();
</script>

<template>
  <div class="gs-closing">
    <p class="line">
      That's the whole invoice.
      <button type="button" class="link" @click="copy(fullCode)">{{ copied === fullCode ? "Copied" : "Copy the full code" }}</button>
      <span class="sep">·</span>
      <a class="link" href="/features-overview">Next: Features overview →</a>
    </p>
    <div class="dotted-divider divider"></div>
  </div>
</template>

<style scoped>
.gs-closing {
  margin-top: 48px;
}

.line {
  margin: 0;
  text-align: center;
  font-size: 0.9375rem;
  color: var(--vp-c-text-2);
}

.link {
  margin-left: 6px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  text-decoration: none;
  transition: color 0.2s;
}

.sep {
  margin: 0 6px;
}

.sep + .link {
  margin-left: 0;
}

.link:hover {
  color: #1976D2;
}

html.dark .link:hover {
  color: #64B5F6;
}

/* as far from the line as the hero's dots are from the key hint; the setup under it sets its own distance */
.custom-page .divider {
  margin-top: var(--section-gap, 72px);
}
</style>
