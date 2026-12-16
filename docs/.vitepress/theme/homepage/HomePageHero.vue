<script setup lang="ts">
import { data as featureCount } from "../features/featureCount.data";
import HomePageCtaButton from "./HomePageCtaButton.vue";
</script>

<template>
  <div class="hero">
    <section class="content">
      <h1>Code-first PDF library for C#</h1>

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
  padding-block: 72px var(--section-gap);
  text-align: center;
}

/* two buttons of one width, the wider label's */
.actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  width: fit-content;
  max-width: 100%;
  margin: 48px auto 0;
}

/* side by side the pair is 652px wide: with the 24px gutters and a classic scrollbar it would wrap its labels below
   this (HomePageCtaButton.vue stacks at the same width) */
@media screen and (max-width: 719px) {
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
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: -0.125rem;
  word-spacing: 0.5rem;
  color: var(--ink-title);
}

@media screen and (max-width: 719px) {
  h1 {
    margin-bottom: 28px;
  }
}

/* light: white on the homepage's blue band (CustomPages.css) */
html:not(.dark) h1 {
  color: #FFF;
  text-shadow: var(--band-text-shadow);
}

.lead {
  max-width: 30em;
  margin: 0 auto;
  font-size: clamp(1.25rem, 1.05rem + 0.92vw, 1.875rem);
  line-height: 1.6;
  font-weight: 500;
  text-wrap: balance;
  color: var(--vp-c-text-1);
}

html:not(.dark) .lead {
  color: var(--band-ink-2);
  text-shadow: var(--band-text-shadow);
}

html.dark .lead {
  font-weight: 450;
  color: color-mix(in srgb, var(--vp-c-text-1) 60%, var(--vp-c-text-2));
}

.no-break {
  white-space: nowrap;
}

</style>
