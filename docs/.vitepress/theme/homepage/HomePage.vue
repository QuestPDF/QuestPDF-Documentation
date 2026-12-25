<template>
  <div class="custom-page home-page">
    <HomePageHero />

    <div class="content sections">
      <HomePageQuickStart />

      <section class="titled-section">
        <h2 class="section-title">Built for Developers</h2>
        <div class="panel card-stack">
          <HomePageQuickStartCards />
          <HomePageCompanion />
        </div>
      </section>

      <section class="titled-section">
        <h2 class="section-title">Built for Production</h2>
        <HomePageProduction />
      </section>

      <section class="titled-section">
        <h2 class="section-title">Licensing and Pricing</h2>
        <HomePageLicense />
      </section>

      <section class="titled-section">
        <h2 class="section-title">Getting Started</h2>
        <HomePageTutorial />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">

import HomePageHero from "./HomePageHero.vue";
import HomePageQuickStart from "./HomePageQuickStart.vue";
import HomePageQuickStartCards from "./HomePageQuickStartCards.vue";
import HomePageCompanion from "./HomePageCompanion.vue";
import HomePageProduction from "./HomePageProduction.vue";
import HomePageLicense from "./HomePageLicense.vue";
import HomePageTutorial from "./HomePageTutorial.vue";
import "./figures/figure.css";

</script>

<style scoped>

.home-page {
  --vp-c-text-2: light-dark(#4E5861, #A9B6C1);
  --mark: light-dark(#2B86DE, #3D96EC); /* the figures' accent (figures/figure.css), unless a card has its own */

  /* a card's title is a step larger than on the other pages (CustomPages.css), and its text and buttons stand further apart */
  --text-title: 1.625rem;
  --title-gap: 24px;
  --actions-gap: 36px;
}

.sections {
  display: flex;
  flex-direction: column;
  gap: var(--section-gap);
  padding-top: 0;
  padding-bottom: var(--title-space);
}

.titled-section {
  display: flex;
  flex-direction: column;
  gap: var(--title-below);
  margin-top: calc(var(--title-space) - var(--section-gap)); /* on top of the column's gap */
}

/* the type is the shared h2's */
.section-title {
  margin: 0;
  text-align: center;
}

/* one panel: the C# and AI cards side by side, the Companion App under them, dividers between */
.card-stack {
  padding: 0;
  overflow: clip;
}

.card-stack > * + * {
  border-top: 1px solid var(--vp-c-divider);
}

</style>
