<template>
  <div ref="root" class="custom-page home-page texture-dots">
    <HomePageHero />

    <div class="content sections">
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
import HomePageStatistics from "./HomePageStatistics.vue";
import HomePageQuickStart from "./HomePageQuickStart.vue";
import HomePageQuickStartCards from "./HomePageQuickStartCards.vue";
import HomePageCompanion from "./HomePageCompanion.vue";
import HomePageTrust from "./HomePageTrust.vue";
import HomePageEngine from "./HomePageEngine.vue";
import HomePageLicense from "./HomePageLicense.vue";
import { ref } from "vue";
import { useDotWings } from "../dotWings";
import "./figures/figure.css";

const root = ref<HTMLElement>();
useDotWings(root);

</script>

<style scoped>

.home-page {
  --vp-c-text-2: light-dark(#4E5861, #A9B6C1);
  --mark: light-dark(#2B86DE, #3D96EC); /* the figures' accent (figures/figure.css), unless a card has its own */
  --hero-title-size: clamp(2.5rem, 1.75rem + 3.2vw, 4.5rem);
  --dots-clear: calc(12.6 * var(--hero-title-size) + 32px); /* the one-line hero title is up to 12.6em wide */
  --dots-height: 576px; /* the top of the quick start window */
}

/* dark: the wings fade out as the corner glows do (CustomPages.css): the glows' ellipse, centred on the page's top
   corner, which is above the wing's top by the bleed less the navbar, and their curve as mask alpha. The last 64px fade
   out too, so the dots never end in a straight row above the quick start window. */
html.dark .home-page > :deep(.dot-wing) {
  --dots-glow-y: calc(var(--dots-bleed) - var(--vp-nav-height));
  --dots-fade: #000, rgba(0, 0, 0, 0.97) 10%, rgba(0, 0, 0, 0.882) 20%, rgba(0, 0, 0, 0.749) 30%,
      rgba(0, 0, 0, 0.589) 40%, rgba(0, 0, 0, 0.42) 50%, rgba(0, 0, 0, 0.265) 60%, rgba(0, 0, 0, 0.139) 70%,
      rgba(0, 0, 0, 0.053) 80%, rgba(0, 0, 0, 0.01) 90%, transparent;
  --dots-end: linear-gradient(#000 calc(100% - 64px), transparent);
  mask-composite: intersect;
}

html.dark .home-page > :deep(.dot-wing.left) {
  mask-image: radial-gradient(ellipse var(--canvas-glow-size) at 0% var(--dots-glow-y), var(--dots-fade)), var(--dots-end);
}

html.dark .home-page > :deep(.dot-wing.right) {
  mask-image: radial-gradient(ellipse var(--canvas-glow-size) at 100% var(--dots-glow-y), var(--dots-fade)), var(--dots-end);
}

/* light: the white dots (dotWings.ts) on the blue band, dimmed so they are as distinct from it as dark mode's from its
   canvas. They fade out over the inner 15% of the wing (which ends 18px from the title) and over their last 200px,
   gone by the quick start window's top. */
html:not(.dark) .home-page > :deep(.dot-wing) {
  opacity: 0.125;
  mask-composite: intersect;
}

html:not(.dark) .home-page > :deep(.dot-wing.left) {
  mask-image: linear-gradient(to right, #000 85%, transparent), linear-gradient(#000 calc(100% - 200px), transparent);
}

html:not(.dark) .home-page > :deep(.dot-wing.right) {
  mask-image: linear-gradient(to left, #000 85%, transparent), linear-gradient(#000 calc(100% - 200px), transparent);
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
