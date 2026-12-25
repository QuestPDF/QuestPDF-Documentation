<script setup lang="ts">
import { faChevronDown } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";

import { faqCategories as categories } from "./faq";

</script>

<template>
  <article id="faq" class="content">
    <h2 class="section-title">Frequently asked questions</h2>

    <div class="faq-categories">
      <section v-for="category of categories" :key="category.title" class="faq-category">
        <div class="dotted-label">
          <div class="dotted-divider"></div>
          <h3 class="dotted-label-title">{{ category.title }}</h3>
          <div class="dotted-divider"></div>
        </div>

        <div class="panel faq-list">
          <details v-for="item of category.items" :key="item.question" class="faq-item">
            <summary class="faq-question">
              <span>{{ item.question }}</span>
              <Icon class="faq-chevron" :icon="faChevronDown" />
            </summary>
            <p class="faq-answer" v-html="item.answer"></p>
          </details>
        </div>
      </section>
    </div>
  </article>
</template>

<style scoped>

/* #faq is a link target: keep the section padding visible under the fixed navbar */
.content {
  scroll-margin-top: var(--vp-nav-height);
}

/* the size, weight and tracking are the shared h2's, as the homepage's section titles */
.section-title {
  margin: 0 0 var(--title-below);
  text-align: center;
}

.faq-categories {
  display: flex;
  flex-direction: column;
  gap: 64px;

  width: 100%;
  max-width: 860px;
  margin: 0 auto;
}

.faq-category {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

/* a ruled list: the lines stay in every state */
.faq-list {
  --pad-x: 36px;

  padding: 0;
}

.faq-item + .faq-item {
  border-top: 1px solid var(--vp-c-divider);
}

.faq-question {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 26px var(--pad-x);
  cursor: pointer;
  list-style: none;
  font-size: var(--text-lead);
  line-height: var(--leading-lead);
  /* a row one can press, as the Contact page's topics: medium in the title colour, so the list scans as questions
     and the answers under them as text */
  font-weight: 500;
  color: var(--vp-c-text-1);
}

/* older Safari draws its disclosure triangle through this pseudo-element, whatever the display */
.faq-question::-webkit-details-marker {
  display: none;
}

/* the ring sits 8px inside the card and follows its corners, as on the legal documents list */
.faq-question:focus-visible {
  outline: var(--focus-ring);
  outline-offset: -10px;
  border-radius: var(--radius-panel);
}

.faq-chevron {
  flex-shrink: 0;
  font-size: 1rem;
  color: var(--vp-c-text-3);
}

.faq-item[open] .faq-question {
  padding-bottom: 22px;
  font-weight: 600;
}

.faq-item[open] .faq-chevron {
  color: var(--vp-c-text-1);
  transform: rotate(180deg);
}

@media (hover: hover) {
  /* fainter than the shared --surface-hover: these rows are wide and sit edge to edge */
  .faq-question:hover {
    background-color: light-dark(color-mix(in srgb, var(--vp-c-text-1) 2.5%, transparent), rgba(255, 255, 255, 0.025));
  }

  .faq-question:hover .faq-chevron {
    color: var(--vp-c-text-1);
  }
}

/* the hover band follows the card's rounded corners on the first and last rows */
.faq-item:first-child .faq-question {
  border-top-left-radius: var(--radius-panel);
  border-top-right-radius: var(--radius-panel);
}

.faq-item:last-child:not([open]) .faq-question {
  border-bottom-left-radius: var(--radius-panel);
  border-bottom-right-radius: var(--radius-panel);
}

/* the answers in faq.ts separate their paragraphs with a blank line, which is kept */
.faq-answer {
  max-width: calc(68ch + 2 * var(--pad-x));
  padding: 0 var(--pad-x) 32px;
  font-size: 1rem;
  line-height: var(--leading-prose);
  color: var(--vp-c-text-2);
  white-space: pre-line;
}

/* the part of an answer that settles the question, marked in faq.ts */
.faq-answer :deep(strong) {
  font-weight: 600;
  color: var(--vp-c-text-1);
}

/* the colour is the pages' link ink (CustomPages.css) */
.faq-answer :deep(a:hover) {
  text-decoration: underline;
}

@media screen and (max-width: 700px) {
  .faq-categories {
    gap: 48px;
  }

  .faq-list {
    --pad-x: 20px;
  }

  .faq-question {
    padding-block: 20px;
  }

  .faq-item[open] .faq-question {
    padding-bottom: 16px;
  }

  .faq-answer {
    padding-bottom: 24px;
  }
}

</style>
