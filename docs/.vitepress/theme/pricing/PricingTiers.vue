<template>
  <article class="content">
    <header class="section-header">
      <h1>Perpetual Licensing</h1>
    </header>

    <div class="license-tiers panel narrow">
      <section v-for="license of licenses" :key="license.name" class="license-tier" :class="license.name">
        <header>
          <h2 class="tier-name">{{ license.name }}</h2>

          <div v-if="license.price" class="price">
            <span class="price-value">${{ license.price.toLocaleString("en-US") }}</span>
            <span class="price-tax">+ local tax</span>
          </div>

          <p v-else class="price price-value">Free forever</p>

          <div class="tier-description" v-html="license.description" />
        </header>

        <div class="details">
          <div v-for="detail of license.details" :key="detail" class="details-item">
            <Icon class="check-icon" :icon="faCheck" />
            <p>{{ detail }}</p>
          </div>
        </div>

        <!-- a button: it opens the checkout overlay, it does not go anywhere -->
        <button v-if="license.price" type="button" class="action" @click="paddle.startCheckout(license.paddlePriceId)">
          Purchase License
        </button>
        <a v-else class="action" href="/getting-started.html">Get Started</a>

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

const paddle = usePaddle();

interface License {
  name: string;
  description: string;

  price: number | null;
  paddlePriceId: string | null;

  details: string[];
  footnote: string;
}

const CommunityLicense: License = {
  name: "community",
  description: "Free for individuals, open-source projects, qualifying charities, academic institutions, and businesses under $1M annual revenue.",
  price: null,
  paddlePriceId: null,
  details: [
    "Full feature set, same core product as paid tiers",
    "Commercial use allowed",
    "Unlimited developers, projects, servers, and deployments",
    "Royalty-free redistribution inside your own apps",
    "No registration, license keys, or watermarks",
    "Source-available, with full source code on GitHub",
    "Community support via GitHub"
  ],
  footnote: "From package install to first PDF in minutes"
};

const ProfessionalLicense: License = {
  name: "professional",
  description: "For businesses needing perpetual licensing, unlimited developers and deployments, and direct technical support.",
  price: licensePrices.professional,
  paddlePriceId: paddle.professionalLicensePriceId,
  details: [
    "Perpetual license for entire company",
    "Unlimited developers, projects, servers, and deployments",
    "One year of feature updates, fixes, and security patches included",
    "Direct email support",
    "Royalty-free redistribution across SaaS, desktop, and on-prem apps",
    "Runs fully offline and air-gapped",
    "Price Lock: your renewal price never increases while you renew continuously",
    "30-day money-back guarantee"
  ],
  footnote: "Renews annually at today's price. Cancel anytime, keep your version forever"
};

const EnterpriseLicense: License = {
  name: "enterprise",
  description: "For organizations that need affiliate-wide licensing, priority support, business continuity, and flexible procurement terms.",
  price: licensePrices.enterprise,
  paddlePriceId: paddle.enterpriseLicensePriceId,
  details: [
    "Everything in Professional",
    "One license covers all your affiliates",
    "Next-business-day dedicated, priority email support",
    "Priority handling for business-critical issues with off-schedule releases",
    "12-month notice before any general end-of-life, with critical fixes and migration assistance throughout",
    "Order Forms, purchase orders, direct invoicing, supplier onboarding, and multi-year terms"
  ],
  footnote: `Buy online, through resellers, or <a href="mailto:contact@questpdf.com">request a quote</a>`
};

const licenses = [
  CommunityLicense,
  ProfessionalLicense,
  EnterpriseLicense
];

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


/* One panel holds the three tiers, each a subgrid of four shared rows so their sections line up, with a divider
   between neighbours. */

.license-tiers {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-template-rows: repeat(4, auto); /* header, details, action, footnote */
  padding: 0;
}

.license-tier {
  display: grid;
  grid-template-rows: subgrid;
  grid-row: span 4;
  justify-items: start;
  align-items: start;
  padding: var(--panel-padding-y) var(--panel-padding-x);
}

.license-tier + .license-tier {
  border-left: 1px solid var(--vp-c-divider);
}

/* dark: the tiers keep the blue hairline that the other cards gave up (CustomPages.css) */
html.dark .license-tiers {
  --vp-c-divider: var(--card-line-tinted);
  --surface-rim: var(--surface-rim-tinted);
}

.license-tier header { grid-row: 1; }
.license-tier .details { grid-row: 2; margin-top: 32px; }
.license-tier .action { grid-row: 3; }
.license-tier .footnote { grid-row: 4; }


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

/* light: Material's green 700, about 4.1:1 on white, enough for a bold title */
.license-tier.community .tier-name {
  color: light-dark(#388E3C, #A5D6A7);
}

.license-tier.professional .tier-name {
  color: light-dark(var(--action), #7CC4FF);
}

.license-tier.enterprise .tier-name {
  color: light-dark(#212121, #EEEEEE);
}

/* the price and its note share a baseline, in a row of one height, so the three descriptions start on one line */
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

.license-tier .price-tax {
  font-size: 1rem;
  color: var(--vp-c-text-2);
  white-space: nowrap;
}

/* in the list's colour */
.license-tier .tier-description {
  color: var(--vp-c-text-1);
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.625rem;
  text-wrap: pretty;
  margin-top: 16px; /* 32px below the price with the header's gap */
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

.license-tier.community .check-icon {
  color: light-dark(#388E3C, #A5D6A7); /* the tier name's green */
}

.license-tier.professional .check-icon {
  color: light-dark(var(--action), #64B5F6);
}

.license-tier.enterprise .check-icon {
  color: light-dark(#444, white);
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
