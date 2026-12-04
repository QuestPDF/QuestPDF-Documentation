<script setup lang="ts">
import { faCheck, faCopy } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import { useCopy } from "./useCopy";

/* PROTOTYPE: one line between the video and the tutorial: the only thing step 1 needs, and a way down to the full
   setup (a new project, the Companion App, hot reload), which stands under the tutorial: a ringed blue button,
   "Full setup ↓". A reader who is only looking reads past it; one who follows along has the package before the
   first step. */
const command = "dotnet add package QuestPDF";
const { copied, copy } = useCopy();
</script>

<template>
  <div class="gs-quick-install">
    <span class="lead">Add QuestPDF to your project</span>
    <button type="button" class="command" :class="{ done: copied === command }" :aria-label="`Copy: ${command}`" @click="copy(command)">
      <code>{{ command }}</code>
      <Icon :icon="copied === command ? faCheck : faCopy" />
    </button>
    <a class="more" href="#setup">Full setup <span aria-hidden="true">↓</span></a>
  </div>
</template>

<style scoped>
.gs-quick-install {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px 20px;
  font-size: 0.9375rem;
  color: var(--vp-c-text-2);
}

/* the command is the copy button: a delicate ring that lights up blue, as the other buttons */
.command {
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  padding: 8px 14px;
  color: var(--vp-c-text-2);
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}

.command code {
  font-family: var(--vp-font-family-mono);
  font-size: 0.875rem;
  color: var(--vp-c-text-1);
}

.command:hover {
  border-color: #1976D2;
  color: #1976D2;
  background-color: color-mix(in srgb, #1976D2 8%, transparent);
}

html.dark .command:hover {
  border-color: #64B5F6;
  color: #64B5F6;
}

.command.done {
  color: #43A047;
}

/* the way down to the full setup: a delicate blue ring that fills lightly on hover */
.more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid #1976D2;
  border-radius: 10px;
  padding: 8px 16px;
  font-weight: 600;
  color: #1976D2;
  text-decoration: none;
  transition: background-color 0.2s;
}

.more:hover {
  background-color: color-mix(in srgb, #1976D2 10%, transparent);
}

html.dark .more {
  border-color: #64B5F6;
  color: #64B5F6;
}

html.dark .more:hover {
  background-color: color-mix(in srgb, #64B5F6 12%, transparent);
}
</style>
