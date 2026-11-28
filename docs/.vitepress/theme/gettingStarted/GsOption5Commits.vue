<script setup lang="ts">
import { ref } from "vue";
import { useDotWings } from "../dotWings";
import { faCheck, faCodeCommit, faCopy } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import { data } from "./steps.data";
import { useCopy } from "./useCopy";
import GsHero from "./GsHero.vue";
import GsSetup from "./GsSetup.vue";
import CodePane from "./CodePane.vue";
import PagePreview from "./PagePreview.vue";

/* PROTOTYPE 6 "Commit log": the tutorial as a project's history, in a form every developer already reads. Each step
   is a commit: message, +/− counts, the diff, the page it renders, and the whole file to copy. Tags mark where
   Quick start ends and where the invoice is done. Beside each diff only the pages that changed; the finished
   invoice, all pages side by side, closes the log. */
const { copied, copy } = useCopy();
const open = ref<number>();
const chapterOf = (id: string) => data.chapters.find(chapter => chapter.id === id)!;

/* the dot wings beside the header, as on the homepage and the Companion App page */
const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page gs-page gs5 texture-dots">
    <div class="content">
      <GsHero lead="The invoice, built commit by commit. Copy any of them and continue from there." />
      <GsSetup class="setup" />

      <ol class="log">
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
                <CodePane v-if="open !== index" :html="s.diffHtml" :code="s.code" no-numbers :filename="s.number === 1 ? 'Program.cs' : 'Program.cs (diff)'" class="diff" />
                <CodePane v-else :html="s.html" :code="s.code" :scroll-to="s.firstChange" class="full" />
                <PagePreview v-if="s.changedPages.length" class="thumb" column :pages="s.changedPages" />
              </div>
              <footer class="actions">
                <button type="button" @click="copy(s.code)"><Icon :icon="copied === s.code ? faCheck : faCopy" /> {{ copied === s.code ? "Copied" : "Copy Program.cs at this step" }}</button>
                <button v-if="index" type="button" @click="open = open === index ? undefined : index">{{ open === index ? "Show the diff" : "Browse the whole file" }}</button>
              </footer>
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
  grid-template-columns: minmax(0, 1fr) 260px;
  gap: 20px;
  align-items: start;
}

.body.wide {
  grid-template-columns: minmax(0, 1fr);
}

.result {
  padding: 8px 0 24px;
}

.full {
  height: 480px;
}

.actions {
  display: flex;
  gap: 20px;
  margin-top: 14px;
}

.actions button {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--vp-c-brand-1);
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

  .thumb {
    max-width: 200px;
  }
}
</style>
