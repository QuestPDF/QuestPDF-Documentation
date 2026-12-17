<template>
  <div class="custom-page pricing-page">
    <div class="container">
      <pricing-tiers />
    </div>

    <div class="container">
      <pricing-buying />
    </div>

    <div class="container">
      <pricing-faq />
    </div>

    <div class="container">
      <pricing-contact />
    </div>
  </div>
</template>

<script setup lang="ts">

import PricingTiers from "./PricingTiers.vue";
import PricingBuying from "./PricingBuying.vue";
import PricingFaq from "./PricingFaq.vue";
import PricingContact from "./PricingContact.vue";
import "../homepage/figures/figure.css";
</script>

<style>

.pricing-page {
  --mark: light-dark(#2B86DE, #3D96EC); /* the figures' accent, as on the homepage (figures/figure.css) */
}

/* the page padding stays at the top and the bottom */
.pricing-page > .container:not(:last-child) > .content {
  padding-bottom: 0;
}

.pricing-page > .container + .container > .content {
  padding-top: calc(var(--title-space) + 24px); /* more than the homepage's: the Professional card's glow reaches into it */
}

</style>
