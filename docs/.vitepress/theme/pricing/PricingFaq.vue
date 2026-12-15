<script setup lang="ts">
import { faChevronDown } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";

import { faqCategories as categories } from "./faq";

</script>

<template>
  <article id="faq" class="content">
    <h2 class="section-title">Frequently Asked Questions</h2>

    <div class="faq-categories">
      <section v-for="category of categories" :key="category.title" class="faq-category">
        <div class="faq-category-head">
          <div class="dotted-divider"></div>
          <h3 class="faq-category-title">{{ category.title }}</h3>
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
  margin: 0 0 48px;
  text-align: center;
}

.faq-categories {
  --accent: var(--ink-accent);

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

/* a label set into a dotted line, as the footer's column titles, in a soft tint of the accent */
.faq-category-head {
  --dotted-divider-dot: color-mix(in srgb, var(--accent) 45%, transparent);

  display: flex;
  align-items: center;
  gap: 24px;
}

.faq-category-head > .dotted-divider {
  flex: 1;
  margin: 0;
}

/* the Contact page's group blue; in light a shade darker, as #1976D2 on this canvas is 4.35:1 (#0E70CB: 4.73) */
.faq-category-title {
  margin: 0;
  font-size: 0.9375rem;
  line-height: 1.375rem;
  font-weight: 650;
  letter-spacing: var(--tracking-label);
  word-spacing: 0.1em;
  text-transform: uppercase;
  text-align: center;
  color: light-dark(#0E70CB, oklch(0.78 0.10 245));
}

/* up to 700px the longest titles leave the lines a stray dot or two each */
@media screen and (max-width: 700px) {
  .faq-category-head {
    justify-content: center;
  }

  .faq-category-head > .dotted-divider {
    display: none;
  }

  .faq-category-title {
    text-wrap: balance;
  }
}

/* a ruled list without fills: the lines stay in every state */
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
  font-weight: 400;
  color: var(--vp-c-text-1);
}

/* dark text on white reads lighter than light on dark */
html:not(.dark) .faq-question {
  font-weight: 450;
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

/* an open question keeps the hover colour */
.faq-item[open] .faq-question {
  padding-bottom: 22px;
  font-weight: 600;
  color: var(--accent);
}

.faq-item[open] .faq-chevron {
  color: var(--accent);
  transform: rotate(180deg);
}

@media (hover: hover) {
  .faq-question:hover,
  .faq-question:hover .faq-chevron {
    color: var(--accent);
  }
}

/* the answers in faq.ts separate their paragraphs with a blank line, which is kept */
.faq-answer {
  max-width: calc(68ch + 2 * var(--pad-x));
  padding: 0 var(--pad-x) 32px;
  font-size: 1rem;
  line-height: 1.875rem;
  color: color-mix(in srgb, var(--vp-c-text-1), var(--vp-c-text-2));
  white-space: pre-line;
}

/* the part of an answer that settles the question, marked in faq.ts */
.faq-answer :deep(strong) {
  font-weight: 600;
  color: var(--vp-c-text-1);
}

/* the brand colour is under 4.5:1 in the light theme, and the pages' hover colour is lighter still;
   :any-link outranks that hover rule */
.faq-answer :deep(a:any-link) {
  color: color-mix(in srgb, var(--vp-c-brand-1), var(--vp-c-text-1) 20%);
}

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
