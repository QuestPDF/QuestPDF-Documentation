<script setup lang="ts">
import type { IconDefinition } from "@fortawesome/fontawesome-common-types";
import { faAwardSimple, faCalendarDay, faCode, faCreditCard, faReceipt } from "@fortawesome/pro-regular-svg-icons";
import { faCheck } from "@fortawesome/pro-solid-svg-icons";
import Icon from "../Icon.vue";
import { ref } from "vue";
import { useDotWings } from "../dotWings";
interface Item {
  icon: IconDefinition;
  title: string;
  description: string;
}

interface Action {
  label: string;
  href: string;
  primary?: boolean;
  target?: string;
}

const items: Item[] = [
  {
    icon: faAwardSimple,
    title: "Perpetual license",
    description: "Your license never expires. It includes one year of feature, quality and security updates, and one year of dedicated support."
  },
  {
    icon: faCode,
    title: "Set up in minutes",
    description: "Your developers change a single line of code to apply the license. There are no license keys or activation servers, so licensing never blocks a build or deployment."
  },
  {
    icon: faReceipt,
    title: "Receipt and invoice",
    description: "Paddle, our official reseller and Merchant of Record, will email your receipt and a tax-compliant invoice for this purchase."
  },
  {
    icon: faCalendarDay,
    title: "Automatic yearly renewal",
    description: "Renewal extends updates and support for another year. We email a reminder 30 days before the renewal date. If you cancel, you keep the right to use the version you already licensed."
  },
  {
    icon: faCreditCard,
    title: "Customer portal",
    description: "View payment history, update account and payment details, or cancel the renewal in the Paddle Customer Portal."
  }
];

const actions: Action[] = [
  { label: "Open Setup Guide", href: "/license/configuration.html", primary: true },
  { label: "Open Customer Portal", href: "https://customer-portal.paddle.com/cpl_01gmdq0qdr8madhdchknpb52we", target: "_blank" }
];

const root = ref<HTMLElement>();
useDotWings(root);

</script>

<template>
  <div ref="root" class="custom-page purchase-page texture-dots">
    <div class="content">
      <header class="section-header purchase-header">
        <div class="status-tag">
          <Icon :icon="faCheck" />
          Order completed
        </div>

        <h1 class="purchase-title">Thank you! Please check your email inbox for license confirmation and setup instructions.</h1>
      </header>

      <div class="purchase-cards">
        <section class="panel narrow success-card">
          <div class="description-items">
            <div v-for="item in items" :key="item.title" class="description-item">
              <div class="icon-tile">
                <Icon :icon="item.icon" />
              </div>
              <div class="description-item-content">
                <strong class="row-title">{{ item.title }}</strong>
                <p class="row-description">{{ item.description }}</p>
              </div>
            </div>
          </div>

          <div class="actions">
            <a v-for="action in actions" :key="action.label" class="action" :class="{ primary: action.primary }" :href="action.href" :target="action.target">{{ action.label }}</a>
          </div>
        </section>

        <section class="panel narrow assistance-card">
          <div>
            <h2 class="card-title">Do you need assistance?</h2>
            <p class="card-description">
              Questions about your license, setup or billing? Write to us and we typically reply within one business day.
            </p>
          </div>

          <a class="action" href="mailto:contact@questpdf.com">Contact Support</a>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>

.purchase-page {
  --dots-clear: 700px; /* the 650px section header */
  --dots-height: 270px; /* the cards */
}

.content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
}


.purchase-header {
  padding-bottom: 32px;
}

.purchase-title {
  margin: 0 0 8px;
  font-size: 1.875rem;
  line-height: 2.75rem;
  font-weight: 500;
  color: var(--vp-c-text-1);
}

@media screen and (max-width: 700px) {
  .purchase-title {
    font-size: 1.5rem;
    line-height: 2.25rem;
  }
}

.status-tag {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
  padding: 9px 24px;
  border-radius: 14px;
  font-size: 1rem;
  font-weight: 600;
  text-transform: uppercase;
  word-spacing: 2px;
  background-color: #2E7D32;
  color: #FFFFFF;
}

.status-tag .icon {
  font-size: 18px;
}

.purchase-cards {
  display: flex;
  flex-direction: column;
  gap: var(--section-gap);
  width: 100%;
  max-width: 720px; /* the Contact page width */
}

/* a size container: its items adapt to the card's width */
.success-card {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.description-items {
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-bottom: 24px;
}

.description-item {
  display: grid;
  grid-template-columns: 48px 1fr;
  gap: 28px;
  padding: 24px 0;
}

/* the first point starts at the card's padding */
.description-item:first-child {
  padding-top: 0;
}

.description-item-content {
  display: flex;
  flex-direction: column;
}

.success-card .actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 12px;
  align-self: stretch;
}

/* the button below the text, on the right like the card above */
.assistance-card {
  display: flex;
  flex-direction: column;
}

.assistance-card a.action {
  align-self: flex-end;
  margin-top: var(--actions-gap);
}

@media screen and (max-width: 700px) {
  .assistance-card a.action {
    align-self: stretch;
  }

  .success-card .actions {
    flex-direction: column;
  }
}

@container (max-width: 360px) {
  .description-item {
    grid-template-areas:
        "icon title"
        "text text";
    align-items: center;
    column-gap: 16px;
    row-gap: 12px;
  }

  .description-item .icon-tile {
    grid-area: icon;
  }

  .description-item-content {
    display: contents;
  }

  .description-item .row-title {
    grid-area: title;
  }

  .description-item .row-description {
    grid-area: text;
    margin-top: 0;
  }
}

</style>
