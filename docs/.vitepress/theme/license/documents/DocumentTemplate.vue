<template>
  <section class="custom-page document-page legal-page">
    <div class="content">
      <header class="section-header document-header">
        <a class="document-back" href="/license">
          <Icon :icon="faArrowLeft" />
          View all licensing documents
        </a>

        <h1>{{ doc.title }}</h1>
      </header>

      <div class="panel document-card">
        <dl v-if="doc.meta.length" class="document-meta">
          <div v-for="item in doc.meta" :key="item.label">
            <dt>{{ item.label }}:</dt>
            <dd>{{ item.value }}</dd>
          </div>
        </dl>

        <article class="document-body vp-doc" v-html="doc.html"></article>

        <footer class="links">
          <a class="action" href="/license">
            View all licensing documents
          </a>

          <a class="action primary" href="/license/QuestPDF%20License%20Terms.pdf" download>
            Download (PDF)
          </a>
        </footer>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { faArrowLeft } from "@fortawesome/pro-solid-svg-icons";
import Icon from "../../Icon.vue";
import { data } from "./licenseDocuments.data";

const props = defineProps<{ id: string }>();

const doc = data[props.id];
</script>

<style>

.document-page .content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
  max-width: calc(820px + 2 * var(--custom-page-gutter));
}

.document-page .document-header h1 {
  margin-bottom: 0;
}

.document-page .document-back {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
  font-weight: 500;
  white-space: nowrap;
  color: light-dark(#0A63B5, var(--ink-link)); /* as the dotted labels: 4.5:1 on the blue */
  transition: color 0.2s ease;
}

.document-page .document-back .icon {
  font-size: 1rem;
}

.document-page .document-back:hover {
  color: var(--ink-link-hover);
}

.document-page .document-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 40px;
  padding-bottom: 40px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.document-page .document-meta div {
  display: flex;
  gap: 8px;
}

.document-page .document-meta dt {
  color: var(--vp-c-text-2);
}

.document-page .document-meta dd {
  font-weight: 600;
  color: var(--vp-c-text-1);
}


.document-page .document-card {
  /* one column of text, so it reaches 64px on a tablet already */
  --panel-padding-y: clamp(32px, 8.47vw - 1px, 64px);
  --panel-padding-x: clamp(24px, 10.6vw - 17px, 64px);

  width: 100%;
}

@media screen and (max-width: 700px) {
  .document-page .links .action {
    flex-grow: 1;
  }
}

/* prefixed with .document-page to outrank VitePress's `.vp-doc h2` and its offset for `.vp-doc [id]` */
.document-page .document-body h2 {
  margin: 40px 0 16px;
  padding-top: 40px;
  border-top: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-1);
  font-size: 1.375rem; /* as an area's name on the Features overview: a heading inside a column of text */
  line-height: 2rem;
  letter-spacing: var(--tracking-title);
  scroll-margin-top: calc(var(--vp-nav-height) + 16px);
}

.document-page .document-body > h2:first-child {
  margin-top: 0;
  padding-top: 0;
  border-top: none;
  scroll-margin-top: calc(var(--vp-nav-height) + 57px);
}

.document-page .links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16px;
  margin-top: 64px;
}


/* one line height for the paragraphs and the lists of a document, the pages' prose (the documentation sets them
   apart); the card in the selector outranks DocPages.css */
.document-page .document-card .document-body :is(p, li) {
  line-height: var(--leading-prose);
}

/* inside the text, which also takes VitePress's .vp-doc styles: unprefixed, so they do not outrank them */

.document-body * {
  color: var(--vp-c-text-2);
}

.document-body > :first-child {
  margin-top: 0;
}

.document-body > :last-child {
  margin-bottom: 0;
}

.document-body strong {
  color: var(--vp-c-text-1);
}

</style>
