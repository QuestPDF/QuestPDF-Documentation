<template>
  <article class="content">
    <header class="section-header">
      <h1>{{ tiersCopy.title }}</h1>
    </header>

    <div class="license-tiers panel narrow">
      <section v-for="license of licenses" :key="license.name" class="license-tier" :class="license.name">
        <header>
          <h2 class="tier-name">{{ license.name }}</h2>

          <div v-if="license.price" class="price">
            <span class="price-value">${{ license.price.toLocaleString("en-US") }}</span>
            <span class="price-note">{{ license.priceNote }}</span>
          </div>

          <p v-else class="price price-value">{{ license.freePrice }}</p>

          <p class="price-unit">{{ license.unit }}</p>
        </header>

        <div class="tier-description" v-html="license.description" />

        <div class="details">
          <!-- not a feature of this tier, so it has no tick: it heads the lines that add to the tier before it -->
          <p v-if="license.inherits" class="details-lead">{{ license.inherits }}</p>

          <div v-for="detail of license.details" :key="detail" class="details-item">
            <Icon class="check-icon" :icon="faCheck" />
            <p v-html="detail" />
          </div>
        </div>

        <!-- a button: it opens the checkout overlay, it does not go anywhere -->
        <button v-if="license.paddlePriceId" type="button" class="action" @click="paddle.startCheckout(license.paddlePriceId)">
          {{ license.action }}
        </button>
        <a v-else class="action" href="/getting-started.html">{{ license.action }}</a>

        <p class="footnote" v-html="license.footnote" />
      </section>
    </div>
  </article>
</template>

<script setup lang="ts">
import { faCheck } from "@fortawesome/pro-solid-svg-icons";
import Icon from "../Icon.vue";

import {usePaddle} from "../paddle";
import {licensePrices} from "./prices";
import {tiersCopy, type TierName} from "./tiers";

const paddle = usePaddle();

/* what a tier costs and which price the checkout opens with; the free tier has neither */
const purchase: Record<TierName, { price: number | null; paddlePriceId: string | null }> = {
  community: { price: null, paddlePriceId: null },
  professional: { price: licensePrices.professional, paddlePriceId: paddle.professionalLicensePriceId },
  enterprise: { price: licensePrices.enterprise, paddlePriceId: paddle.enterpriseLicensePriceId }
};

const tierNames: TierName[] = ["community", "professional", "enterprise"];

/* each tier's text (tiers.ts) with its price */
const licenses = tierNames.map(name => ({ name, ...tiersCopy.tiers[name], ...purchase[name] }));

</script>

<style scoped>

@media screen and (max-width: 450px) {
  h1 {
    font-size: 2rem;
  }
}

@media screen and (max-width: 400px) {
  h1 {
    font-size: 1.75rem;
  }
}


/* One panel holds the three tiers, each a subgrid of five shared rows so their sections line up, with a divider
   between neighbours. */

.license-tiers {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-template-rows: repeat(5, auto); /* header, description, details, action, footnote */
  padding: 0;
}

.license-tier {
  display: grid;
  grid-template-rows: subgrid;
  grid-row: span 5;
  justify-items: start;
  align-items: start;
  padding: var(--panel-padding-y) var(--panel-padding-x);
}

.license-tier + .license-tier {
  border-left: 1px solid var(--vp-c-divider);
}

.license-tier header { grid-row: 1; }
.license-tier .tier-description { grid-row: 2; }
.license-tier .details { grid-row: 3; margin-top: 32px; }
.license-tier .action { grid-row: 4; }
.license-tier .footnote { grid-row: 5; }


.license-tier header {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
}

/* the name is a heading in its tier's colour, written as a word: the key is lowercase */
.license-tier .tier-name {
  margin: 0;
  font-size: var(--text-title);
  line-height: var(--leading-title);
  font-weight: 600;
  letter-spacing: var(--tracking-title);
  text-transform: capitalize;
}

/* the free and paid tiers take the green and blue of the homepage's license cards (HomePageLicense.vue), for their
   names and ticks */
.license-tier.community {
  --tier-tint: light-dark(#2E7D32, #78D68B);
}

.license-tier.professional {
  --tier-tint: light-dark(#0277BD, #73C5FF);
}

.license-tier.community .tier-name,
.license-tier.professional .tier-name {
  color: var(--tier-tint);
}

.license-tier.enterprise .tier-name {
  color: light-dark(#212121, #EEEEEE);
}

/* the price and its note share a baseline, in a row of one height, so the three unit lines start on one line */
.license-tier .price {
  display: flex;
  align-items: baseline;
  gap: 8px;
  height: 2.5rem;
}

.license-tier .price-value {
  font-size: 2.5rem;
  line-height: 2.5rem;
  font-weight: 700;
  letter-spacing: var(--tracking-display);
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-1);
}

.license-tier .price-note {
  font-size: 1rem;
  color: var(--vp-c-text-2);
  white-space: nowrap;
}

/* what one price covers, close under it */
.license-tier .price-unit {
  margin: -6px 0 0;
  font-size: var(--text-label);
  line-height: var(--leading-label);
  color: var(--vp-c-text-2);
  text-wrap: balance;
}

/* in the list's colour */
.license-tier .tier-description {
  color: var(--vp-c-text-1);
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.625rem;
  text-wrap: pretty;
  margin-top: 32px; /* below the price's unit line */
}


.details {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.details-item {
  display: grid;
  grid-template-columns: 18px 1fr;
  gap: 12px;
}

/* the tick starts at the column's left edge and sits 1px above the first line's centre, where it looks level with the text. The column is 18px in both
   themes, so the text starts at the same place whatever the tick's size. */
.check-icon {
  width: 18px;
  height: 18px;
  margin-block: 2px 4px;
}

/* dark: a light tick on a dark card looks larger, so it is a step smaller */
html.dark .check-icon {
  width: 16px;
  height: 16px;
  margin-block: 3px 5px;
}

/* no single word left on a line of its own */
.details-item p {
  color: var(--vp-c-text-1);
  text-wrap: pretty;
}

/* a line that opens with a fact in <strong>: the fact stands alone, the rest follows under it, a step quieter */
.details-item p :deep(strong) {
  display: block;
  font-weight: 600;
}

.details-item p :deep(strong + span) {
  display: block;
  margin-top: 2px;
  font-size: 0.9375rem;
  line-height: 1.375rem;
  color: var(--vp-c-text-2);
}

.license-tier.community .check-icon,
.license-tier.professional .check-icon {
  color: var(--tier-tint);
}

.license-tier.enterprise .check-icon {
  color: light-dark(#444, white);
}

/* The line that brings in the tier before it heads the list: it starts at the ticks' edge, a little further from the
   first feature than the features are from each other. */
.details-lead {
  margin-bottom: 4px;
  color: var(--vp-c-text-1);
  font-weight: 600;
}


.license-tier .action {
  justify-self: stretch;
  margin-top: 44px;
}

/* see CustomPages.css for --fill */
.license-tier.professional .action {
  --fill: var(--action);

  color: #FFF;
  background-color: var(--fill);
  box-shadow: var(--filled-edge);
}

.license-tier.professional .action:hover {
  background-color: var(--action-hover);
}

.license-tier.enterprise .action {
  /* in dark a step below white, so the hover can go to white as light goes to black */
  --fill: light-dark(#212121, #E0E0E0);

  color: light-dark(white, #212121);
  background-color: var(--fill);
  box-shadow: var(--filled-edge);
}

.license-tier.enterprise .action:hover {
  background-color: light-dark(#000000, #FFFFFF);
}

/* Under the pointer the tier buttons answer more clearly than the shared .action: a firmer edge and a shadow in the
   button's own colour, a shade on light and a glow on dark. */
@media (hover: hover) {
  .license-tier .action {
    position: relative;
  }

  /* the lifted button still covers the spot it left, so the pointer on its bottom edge does not flicker the hover */
  .license-tier .action:hover::after {
    content: "";
    position: absolute;
    inset: 0 0 -1px;
  }

  .license-tier.community .action:hover {
    background-color: color-mix(in srgb, var(--surface-inner), var(--vp-c-text-1) 5.5%);
    box-shadow:
        inset 0 0 0 1px color-mix(in srgb, var(--vp-c-text-1) 25%, transparent),
        0 6px 16px -8px rgba(16, 24, 40, 0.22);
  }

  html.dark .license-tier.community .action:hover {
    background-color: rgba(255, 255, 255, 0.125);
    box-shadow:
        inset 0 0 0 1px rgba(255, 255, 255, 0.21),
        0 6px 20px -10px rgba(255, 255, 255, 0.08);
  }

  .license-tier:is(.professional, .enterprise) .action:hover {
    box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.18),
        0 1px 3px rgba(16, 24, 40, 0.13),
        0 10px 22px -9px color-mix(in srgb, var(--fill) 78%, transparent);
  }

  html.dark .license-tier.professional .action:hover {
    box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.18),
        0 0 0 1px color-mix(in srgb, #7CC4FF 25%, transparent),
        0 8px 22px -8px color-mix(in srgb, var(--action) 50%, transparent);
  }

  html.dark .license-tier.enterprise .action:hover {
    box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.18),
        0 1px 3px rgba(0, 0, 0, 0.3),
        0 10px 22px -9px rgba(0, 0, 0, 0.6);
  }
}


.license-tier .footnote {
  place-self: normal;
  text-align: center;
  text-wrap: balance;
  margin-top: 16px;

  font-size: var(--text-label);
  line-height: var(--leading-label);
  color: var(--vp-c-text-2);
}

.license-tier .footnote :deep(a) {
  color: var(--vp-c-text-2);
  text-decoration: underline;
}

.license-tier .footnote :deep(a:hover) {
  color: var(--vp-c-text-1);
}


/* three cards in a row: the insets give way first */
@media screen and (min-width: 961px) {
  .license-tier {
    --panel-padding-y: clamp(24px, 7.5vw - 48px, 48px);
    --panel-padding-x: var(--panel-padding-y);
  }
}

@media screen and (max-width: 960px) {
  .license-tiers {
    display: flex;
    flex-direction: column;
    max-width: 560px;
    margin-inline: auto;
  }

  .license-tier {
    grid-template-rows: auto; /* subgrid has no parent grid here */
  }

  .license-tier + .license-tier {
    border-left: none;
    border-top: 1px solid var(--vp-c-divider);
  }
}

</style>
