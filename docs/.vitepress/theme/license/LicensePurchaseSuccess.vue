<script setup lang="ts">
import type { IconDefinition } from "@fortawesome/fontawesome-common-types";
import { faAwardSimple, faCalendarDay, faCode, faCreditCard, faReceipt } from "@fortawesome/pro-regular-svg-icons";
import { faCheck } from "@fortawesome/pro-solid-svg-icons";
import Icon from "../Icon.vue";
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
    title: "Customer Portal",
    description: "View payment history, update account and payment details, or cancel the renewal in the Paddle Customer Portal."
  }
];

const actions: Action[] = [
  { label: "Open the setup guide", href: "/license/configuration.html", primary: true },
  { label: "Open Customer Portal", href: "https://customer-portal.paddle.com/cpl_01gmdq0qdr8madhdchknpb52we", target: "_blank" }
];
</script>

<template>
  <main class="custom-page purchase-page">
    <div class="content">
      <header class="section-header purchase-header">
        <div class="status-tag">
          <Icon :icon="faCheck" />
          Order completed
        </div>

        <h1>Thank you!</h1>
        <p class="sub-header">Please check your email inbox for license confirmation and setup instructions.</p>
      </header>

      <div class="panel narrow purchase-cards">
        <section class="panel-cell success-card">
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

        <section class="panel-cell assistance-card">
          <div>
            <h2 class="card-title">Do you need assistance?</h2>
            <p class="card-description">
              Questions about your license, setup or billing? Write to us and we typically reply within one business day.
            </p>
          </div>

          <a class="action" href="mailto:contact@questpdf.com">Contact support</a>
        </section>
      </div>
    </div>
  </main>
</template>

<style scoped>

.content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 48px;
}

/* the column's gap spaces the header from the panel */
.purchase-header p.sub-header {
  margin-bottom: 0;
}

/* The order's state over the title: the pages' uppercase label in the green of what is done, on a tint of it. */
.status-tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  padding: 6px 14px 6px 12px;
  border-radius: 999px;
  font-size: var(--text-label);
  line-height: var(--leading-label);
  font-weight: 600;
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: light-dark(#256B2A, var(--positive)); /* a shade under --positive, for 5:1 on the tint */
  background-color: color-mix(in srgb, var(--positive) 14%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--positive) 24%, transparent);
}

.status-tag .icon {
  font-size: 0.875rem;
}

/* one panel: the purchase's next steps, then the support note under a line */
.purchase-cards {
  display: flex;
  flex-direction: column;
  padding: 0;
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
  border-top: 1px solid var(--vp-c-divider);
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
