<script setup lang="ts">
import { data as featureCount } from "../features/featureCount.data";
import HomePageCtaButton from "./HomePageCtaButton.vue";
</script>

<template>
  <div class="hero">
    <section class="content">
      <h1>
        <span class="highlight-foreground">Code-first</span> PDF library for C#
      </h1>

      <p class="lead">
        Confidently generate documents with reviewable code, <span class="no-break">hot-reload</span> preview and your favorite AI coding agents.
      </p>

      <div class="actions">
        <HomePageCtaButton
            primary
            icon="book"
            title="Get started in 15 minutes"
            href="/getting-started.html" />

        <HomePageCtaButton
            icon="layouts"
            :title="`Explore ${featureCount}+ features`"
            href="/features-overview.html" />
      </div>
    </section>
  </div>
</template>


<style scoped>

/* Layout */

/* the bottom is the page column's gap: what follows the hero is that column */
.content {
  padding-block: 80px var(--section-gap);
  text-align: center;
}

/* two buttons of one width, the wider label's */
.actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  width: fit-content;
  max-width: 100%;
  margin: 64px auto 0;
}

/* side by side the pair is 652px wide: with the 24px gutters and a classic scrollbar it would wrap its labels below
   this (HomePageCtaButton.vue stacks at the same width) */
@media screen and (max-width: 719px) {
  .content {
    padding-top: 72px;
  }

  .actions {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    width: 100%;
    max-width: 22rem;
    margin-top: 40px;
  }
}


/* Text */

h1 {
  margin: 0 0 40px;
  font-size: var(--hero-title-size);
  font-weight: 500;
  line-height: 1.05;
  letter-spacing: -0.03em;
  word-spacing: 0.1em;
  color: var(--ink-title);
}

@media screen and (max-width: 719px) {
  h1 {
    margin-bottom: 28px;
  }
}

h1 .highlight-foreground {
  display: inline-block; /* so the gradient box ends at the word, not the full line */
  padding-right: 0.05em; /* keeps the gradient clip from shaving the last letter's edge */
  font-weight: 700;

  background-image: linear-gradient(100deg, #1AA3FF 0%, #0A7CFF 55%, #3D5BFF 100%);
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}

html.dark h1 .highlight-foreground {
  background-image: linear-gradient(100deg, #4ED4FF 0%, #2FAEFA 50%, #5C8DFF 100%);
}

.lead {
  max-width: 30em;
  margin: 0 auto;
  font-size: clamp(1.25rem, 1.05rem + 0.92vw, 1.875rem);
  line-height: 1.6;
  font-weight: 450;
  text-wrap: balance;
  color: var(--vp-c-text-1);
}

html.dark .lead {
  font-weight: 400;
  color: color-mix(in srgb, var(--vp-c-text-1) 60%, var(--vp-c-text-2));
}

.no-break {
  white-space: nowrap;
}

</style>
