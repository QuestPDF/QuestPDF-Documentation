<template>
  <div ref="root" class="custom-page home-page texture-dots">
    <HomePageHero />

    <div class="content sections">
      <div class="card-pair">
        <!-- the planned cards, once the video tutorial and the sample gallery exist (see roadmap.md) -->
        <template v-if="plannedCardsReady">
          <HomePageCtaCard
              title="Invoice in 10 minutes"
              description="Learn the core concepts step by step, from blank page to finished PDF in under 250 lines of C# code."
              href="/getting-started.html">
            <template #visual="{ active, visible }">
              <HomePageCtaBuildVisual :active="active" :visible="visible" />
            </template>
          </HomePageCtaCard>

          <HomePageCtaCard
              title="230+ real-world examples"
              description="Get inspired by our catalog of predesigned components, then reuse them and adjust them to your needs."
              href="/sample-gallery.html"
              accent="#5C6BC0"
              accent-secondary="#3F51B5">
            <template #visual="{ active, visible }">
              <HomePageCtaDeckVisual :active="active" :visible="visible" />
            </template>
          </HomePageCtaCard>
        </template>

        <!-- the interim cards until then -->
        <template v-else>
          <HomePageCtaCard
              title="Read the tutorial"
              description="Learn the library and build a professional invoice under 250 lines of C# code"
              href="/getting-started.html">
            <template #visual="{ active, visible }">
              <HomePageCtaBuildVisual :active="active" :visible="visible" />
            </template>
          </HomePageCtaCard>

          <HomePageCtaCard
              :title="`Explore ${featureCount}+ features`"
              description="Explore QuestPDF features and learn to create documents that match your needs."
              href="/features-overview.html"
              accent="#5C6BC0"
              accent-secondary="#3F51B5">
            <template #visual="{ active, visible }">
              <HomePageCtaDeckVisual :active="active" :visible="visible" />
            </template>
          </HomePageCtaCard>
        </template>
      </div>

      <HomePageStatistics />

      <HomePageQuickStart />

      <section class="titled-section">
        <h2 class="section-title">Built for Developers</h2>
        <div class="card-rows">
          <HomePageQuickStartCards />
          <HomePageCompanion />
        </div>
      </section>

      <section class="titled-section">
        <h2 class="section-title">Built for Production</h2>
        <div class="card-rows">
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
import HomePageCtaCard from "./HomePageCtaCard.vue";
import HomePageCtaBuildVisual from "./HomePageCtaBuildVisual.vue";
import HomePageCtaDeckVisual from "./HomePageCtaDeckVisual.vue";
import HomePageStatistics from "./HomePageStatistics.vue";
import HomePageQuickStart from "./HomePageQuickStart.vue";
import HomePageQuickStartCards from "./HomePageQuickStartCards.vue";
import HomePageCompanion from "./HomePageCompanion.vue";
import HomePageTrust from "./HomePageTrust.vue";
import HomePageEngine from "./HomePageEngine.vue";
import HomePageLicense from "./HomePageLicense.vue";
import { ref } from "vue";
import { useDotWings } from "../dotWings";
import { data as featureCount } from "../features/featureCount.data";

/* flip once the video tutorial and the sample gallery are live; the footer's "Sample gallery" link goes with it */
const plannedCardsReady = false;

const root = ref<HTMLElement>();
useDotWings(root);

</script>

<style src="./figures/figure.css"></style>

<style scoped>

.home-page {
  --vp-c-text-2: light-dark(#56565C, #B3B3B9);
  --hero-title-size: clamp(2.5rem, 1.75rem + 3.2vw, 4.5rem);
  --dots-clear: calc(12.5 * var(--hero-title-size) + 96px); /* the one-line hero title is 12.5em wide */
}

/* below this the wings beside the hero title would be under 150px wide */
@media screen and (max-width: 1239px) {
  .home-page > :deep(.dot-wing) {
    display: none;
  }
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

.card-rows {
  display: flex;
  flex-direction: column;
  gap: var(--section-gap);
}

.card-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--section-gap);
}

@media screen and (max-width: 1180px) {
  .card-pair {
    grid-template-columns: minmax(0, 1fr);
  }
}

</style>
