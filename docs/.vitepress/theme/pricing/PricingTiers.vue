<template>
  <article class="content">
    <header class="section-header">
      <h1>Perpetual Licensing</h1>
    </header>

    <div class="license-tiers">
      <section v-for="license of licenses" :key="license.name" class="license-tier panel narrow"
               :class="[license.name, { ringed: license.name === 'professional' }]">
        <div v-if="license.name === 'professional'" class="tag"><Icon :icon="faStar" />Most Popular</div>

        <header>
          <div class="tier-name">{{ license.name }}</div>

          <div v-if="license.price">
            <span class="price-value">${{ license.price.toLocaleString("en-US") }}</span>
            <span class="price-tax">+ local tax</span>
          </div>

          <p v-else class="price-value price-free">Free forever</p>

          <div class="tier-description" v-html="license.description" />
        </header>

        <hr>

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
import { faStar, faCheck } from "@fortawesome/pro-solid-svg-icons";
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


/* Each card is a subgrid of six shared rows, so sections line up across the cards; the children are pinned to their
   rows because only the professional card has the tag. */

.section-header h1 {
  margin-bottom: var(--header-gap);
}

.license-tiers {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-template-rows: repeat(6, auto); /* tag, header, divider, details, action, footnote */
  gap: 0 var(--section-gap);
}

.license-tier {
  display: grid;
  grid-template-rows: subgrid;
  grid-row: span 6;
  justify-items: start;
  align-items: start;
  padding: var(--panel-padding-y) var(--panel-padding-x);
}

.license-tier .tag { grid-row: 1; }
.license-tier header { grid-row: 2; }
.license-tier hr { grid-row: 3; }
.license-tier .details { grid-row: 4; }
.license-tier .action { grid-row: 5; }
.license-tier .footnote { grid-row: 6; }

.license-tier hr {
  margin: 32px 0;
  border: none;
  border-top: 1px solid var(--vp-c-divider);
  width: 100%
}


.license-tier.professional {
  z-index: 1;
}

.license-tier.community {
  border-radius: var(--radius-panel) 0 0 var(--radius-panel);
  margin: 48px 0;
}

.license-tier.enterprise {
  border-radius: 0 var(--radius-panel) var(--radius-panel) 0;
  margin: 48px 0;
}


/* The badge fills the 46px by which the professional card rises above its neighbours; the tracked capitals need a
   wider word space, or "MOST POPULAR" runs together. */
.license-tier .tag {
  justify-self: stretch;
  margin: calc(-1 * var(--panel-padding-y)) calc(-1 * var(--panel-padding-x)) 0;
  height: 46px;
  border-radius: calc(var(--radius-panel) - 2px) calc(var(--radius-panel) - 2px) 0 0;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  white-space: nowrap;

  color: light-dark(var(--action), #7CC4FF);
  background-color: light-dark(#FFFFFF, transparent);
  box-shadow: inset 0 -2px 0 light-dark(rgba(33, 150, 243, 0.2), rgba(100, 181, 246, 0.14));
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 1;
  text-transform: uppercase;
  letter-spacing: var(--tracking-label);
  word-spacing: 4px;
}

.license-tier .tag .icon {
  font-size: 1rem;
  color: light-dark(var(--action), #7CC4FF);
}

html.dark .license-tier .tag {
  gap: 10px;
  font-weight: 600;
}


.license-tier header {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 24px;
}

.license-tier .tier-name {
  border-radius: 12px;
  padding: 6px 24px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: var(--tracking-label);
  font-size: 0.875rem;
}

.license-tier.community .tier-name {
  background-color: light-dark(#67B84D33, #4CAF5022);
  color: light-dark(#1B5E20, #A5D6A7);
}

.license-tier.professional .tier-name {
  background-color: var(--action);
  color: white;
}

.license-tier.enterprise .tier-name {
  background-color: light-dark(#212121, #EEEEEE);
  color: light-dark(white, #212121);
}

.license-tier .price-value {
  font-size: 2.25rem;
  line-height: 2.25rem;
  font-weight: 700;
  letter-spacing: var(--tracking-display);
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-1);
}

.license-tier .price-tax {
  margin-left: 8px;
  font-weight: 400;
  color: var(--vp-c-text-1);
  white-space: nowrap;
}

.license-tier .price-free {
  opacity: 0.9;
}

.license-tier .tier-description {
  color: var(--vp-c-text-1);
  font-size: 1rem;
  line-height: 1.625rem;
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

.details-item p {
  color: var(--vp-c-text-1);
}

.license-tier.community .check-icon {
  color: light-dark(#67B84D, #81C784);
}

.license-tier.professional .check-icon {
  color: light-dark(var(--action), #64B5F6);
}

.license-tier.enterprise .check-icon {
  color: light-dark(#444, white);
}


.license-tier .action {
  justify-self: stretch;
  margin-top: 32px;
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
    align-items: center;
    gap: var(--section-gap);
  }

  .license-tier {
    grid-template-rows: auto; /* subgrid has no parent grid here */
    width: 100%;
    max-width: 560px;
  }

  .license-tier .tag {
    margin-bottom: var(--panel-padding-y);
  }

  .license-tier.community,
  .license-tier.enterprise {
    margin: 0;
    border-radius: var(--radius-panel);
  }
}

</style>
