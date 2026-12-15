<template>
  <div ref="root" class="custom-page pricing-page texture-dots">
    <div class="container">
      <pricing-tiers />
    </div>

    <div class="dotted-divider"></div>

    <div class="container">
      <pricing-buying />
    </div>

    <div class="dotted-divider"></div>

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

const root = ref<HTMLElement>();
useDotWings(root);

</script>

<style>

.pricing-page {
  --dots-height: 320px; /* the cards span the page: the dots fade out just inside the Community and Enterprise cards (224px) */
}

/* the page padding stays at the top and the bottom (adjacency, not :first-child, because the dot wings are prepended
   to the page) */
.pricing-page > .container:not(:last-child) > .content {
  padding-bottom: 0;
}

.pricing-page > .container + .container > .content {
  padding-top: var(--title-space);
}

/* what is above and below stands 128px apart: the 4px strip and 62px on each side */
.pricing-page > .dotted-divider {
  width: calc(100% - 2 * var(--custom-page-gutter));
  max-width: 1040px;
  margin-block: 62px;
}

.pricing-page > .dotted-divider + .container > .content {
  padding-top: 0;
}

</style>
