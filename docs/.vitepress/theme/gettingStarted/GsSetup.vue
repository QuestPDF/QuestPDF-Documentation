<script setup lang="ts">
import { faCheck, faCircleCheck, faCopy, faTag } from "@fortawesome/pro-regular-svg-icons";
import { VERSION } from "../companionDownloads";
import Icon from "../Icon.vue";
import CompanionDownload from "../CompanionDownload.vue";
import { useCopy } from "./useCopy";
import { data as commands } from "./setup.data";

/* PROTOTYPE: what Quick start's installation was, now the shared start of the tutorial: a project, the Companion App,
   hot reload, and the two files the invoice needs later. `compact` lays the three in one row without the panel. */
defineProps<{ compact?: boolean }>();

const create = commands.create.text;
const watchCommand = commands.watch.text;
const { copied, copy } = useCopy();
</script>

<template>
  <section id="setup" class="gs-setup" :class="{ compact, panel: !compact }">
    <div class="item">
      <div class="heading"><span class="number">1</span><h3 class="row-title">Create a project</h3></div>
      <div class="cmd">
        <pre class="shiki"><code v-html="commands.create.html"></code></pre>
        <button type="button" class="copy" :aria-label="'Copy'" @click="copy(create)"><Icon :icon="copied === create ? faCheck : faCopy" /></button>
      </div>
      <p class="note">Already have one? Run only <code>dotnet add package QuestPDF</code> in its folder.</p>
    </div>

    <div class="item">
      <div class="centered">
        <div class="heading"><span class="number">2</span><h3 class="row-title">Get the Companion App</h3></div>
        <p class="note">It shows your document while you write it. Free, for Windows, macOS and Linux.</p>
        <CompanionDownload class="download" primary />
        <ul class="facts">
          <li><Icon :icon="faTag" /><span>Version <span class="value">{{ VERSION }}</span></span></li>
          <li><Icon :icon="faCircleCheck" /><span>QuestPDF <span class="value">2024.10</span> and newer</span></li>
        </ul>
      </div>
    </div>

    <div class="item">
      <div class="heading"><span class="number">3</span><h3 class="row-title">Run with hot reload</h3></div>
      <div class="cmd">
        <pre class="shiki"><code v-html="commands.watch.html"></code></pre>
        <button type="button" class="copy" :aria-label="'Copy'" @click="copy(watchCommand)"><Icon :icon="copied === watchCommand ? faCheck : faCopy" /></button>
      </div>
      <p class="note">Every save refreshes the preview in the Companion App.</p>
    </div>
  </section>
</template>

<style scoped>
.gs-setup {
  scroll-margin-top: calc(var(--vp-nav-height) + 24px); /* the "↓" link above the tutorial lands here, clear of the navbar */
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0;
}

.gs-setup.panel {
  padding: 0;
}

.item {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 32px;
}

.item + .item {
  border-left: 1px solid var(--vp-c-divider);
}

.compact .item {
  padding: 0 24px;
}

.compact .item:first-child {
  padding-left: 0;
}

@media (max-width: 959px) {
  .gs-setup {
    grid-template-columns: minmax(0, 1fr);
  }

  .item + .item {
    border-left: none;
    border-top: 1px solid var(--vp-c-divider);
  }

  .compact .item {
    padding: 20px 0;
  }
}

/* the middle step's block sits in the middle of its column, its lines still starting on the left */
.centered {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 320px;
  margin-inline: auto;
}

.compact .centered {
  margin-inline: 0;
}

@media (max-width: 959px) {
  .centered {
    max-width: none;
    margin-inline: 0;
  }
}

/* version facts under the download button, as on the Companion App page */
.facts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 20px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.8125rem;
  color: var(--vp-c-text-2);
}

.facts li {
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.facts .icon {
  width: auto;
  height: 0.875rem;
  color: color-mix(in srgb, var(--vp-c-text-1), var(--vp-c-text-3));
}

.facts .value {
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.heading {
  display: flex;
  align-items: center;
  gap: 12px;
}

.number {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  font-size: 0.875rem;
  font-weight: 700;
  color: #FFF;
  background-color: #1976D2;
}

.cmd {
  position: relative;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background-color: var(--vp-c-bg);
}

html.dark .cmd {
  border-color: transparent;
  background-color: var(--surface-inner);
}

.cmd pre {
  margin: 0;
  padding: 12px 48px 12px 16px;
  overflow-x: auto;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8125rem;
  line-height: 1.6;
  color: var(--vp-c-text-1);
}

.copy {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  color: var(--vp-c-text-3);
}

.copy:hover {
  color: var(--vp-c-text-1);
}

.note {
  margin: 0;
  font-size: 0.875rem !important;
  line-height: 1.4rem !important;
}

.note code {
  white-space: nowrap;
  border-radius: 4px;
  padding: 2px 5px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8125rem;
  color: var(--vp-code-color);
  background-color: var(--vp-code-bg);
}

.note a {
  color: var(--vp-c-brand-1);
  font-weight: 500;
  white-space: nowrap;
}
</style>

<style>
/* PROTOTYPE: the dot wings keep clear of the header (as the Companion App page) */
.gs-page {
  --dots-clear: 888px;
}
</style>
