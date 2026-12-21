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
        <div class="panel card-grid">
          <HomePageTrust class="card-pair" />
          <HomePageEngine class="card-pair" />
        </div>
      </section>

      <section class="titled-section">
        <h2 class="section-title">Licensing and Pricing</h2>
        <HomePageLicense />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">

import HomePageHero from "./HomePageHero.vue";
import HomePageQuickStart from "./HomePageQuickStart.vue";
import HomePageQuickStartCards from "./HomePageQuickStartCards.vue";
import HomePageCompanion from "./HomePageCompanion.vue";
import HomePageTrust from "./HomePageTrust.vue";
import HomePageEngine from "./HomePageEngine.vue";
import HomePageLicense from "./HomePageLicense.vue";
import "./figures/figure.css";

</script>

<style scoped>

.home-page {
  --vp-c-text-2: light-dark(#4E5861, #A9B6C1);
  --mark: light-dark(#2B86DE, #3D96EC); /* the figures' accent (figures/figure.css), unless a card has its own */
}

.sections {
  display: flex;
  flex-direction: column;
  gap: var(--section-gap);
  padding-top: 0;
  padding-bottom: 72px;
}

.titled-section {
  display: flex;
  flex-direction: column;
  gap: 36px;
  margin-top: calc(var(--title-space) - var(--section-gap)); /* on top of the column's gap */
}

/* the size, weight and tracking are the shared h2's */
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

/* One panel holds the four production cards, two by two with dividers between them; each component's two cards
   are a row, its own box set aside so the cards share the panel's grid. */
.card-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: 0;
  overflow: clip;
}

.card-pair {
  display: contents;
}

.card-grid :deep(.panel-cell:nth-child(even)) {
  border-left: 1px solid var(--vp-c-divider);
}

.card-grid .card-pair + .card-pair :deep(.panel-cell) {
  border-top: 1px solid var(--vp-c-divider);
}

@media screen and (max-width: 1180px) {
  .card-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .card-grid :deep(.panel-cell:nth-child(even)) {
    border-left: none;
  }

  .card-grid :deep(.panel-cell:not(:first-child)) {
    border-top: 1px solid var(--vp-c-divider);
  }
}

</style>
