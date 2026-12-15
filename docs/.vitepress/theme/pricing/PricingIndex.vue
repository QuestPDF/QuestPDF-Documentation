<template>
  <div ref="root" class="custom-page pricing-page texture-dots">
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
import { ref } from "vue";
import { useDotWings } from "../dotWings";
import "../homepage/figures/figure.css";

const root = ref<HTMLElement>();
useDotWings(root);

</script>

<style>

.pricing-page {
  --mark: light-dark(#2B86DE, #3D96EC); /* the figures' accent, as on the homepage (figures/figure.css) */
  --dots-height: 320px; /* the cards span the page: the dots fade out just inside the Community and Enterprise cards (224px) */
}

/* the page padding stays at the top and the bottom (adjacency, not :first-child, because the dot wings are prepended
   to the page) */
.pricing-page > .container:not(:last-child) > .content {
  padding-bottom: 0;
}

.pricing-page > .container + .container > .content {
  padding-top: calc(var(--title-space) + 24px); /* more than the homepage's: the Professional card's glow reaches into it */
}

</style>
