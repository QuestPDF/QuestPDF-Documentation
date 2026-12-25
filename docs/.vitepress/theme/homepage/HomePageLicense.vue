<script setup lang="ts">
import { faBriefcase, faCalendarCheck, faEnvelope, faInfinity, faLayerGroup, faLockOpen } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import { licensePrices } from "../pricing/prices";

/* Each license answers in the order people ask: how much, is it for us, what do we get. */
const price = licensePrices.professional.toLocaleString("en-US");

const freePoints = [
  { icon: faLayerGroup, text: "All document features included" },
  { icon: faBriefcase, text: "Commercial use allowed" },
  { icon: faLockOpen, text: "No registration, license keys or watermarks" }
];

const paidPoints = [
  { icon: faInfinity, text: "Perpetual license: keep every version received" },
  { icon: faEnvelope, text: "Direct and priority email support" },
  { icon: faCalendarCheck, text: "60-day evaluation period" }
];
</script>

<template>
  <div class="panel licenses">
    <section class="panel-cell free">
      <h3><span class="name">Free license</span> <span class="price"><span class="dollar">$</span>0</span></h3>
      <p class="card-description">For individuals and organisations under $1M annual revenue, open&#8209;source projects, qualifying charities and academia.</p>
      <ul class="points">
        <li v-for="point of freePoints" :key="point.text">
          <Icon :icon="point.icon" />
          <span>{{ point.text }}</span>
        </li>
      </ul>
    </section>

    <section class="panel-cell paid">
      <h3><span class="name">Paid license from</span> <span class="price"><span class="dollar">$</span>{{ price }} <span class="per">/ year</span></span></h3>
      <p class="card-description">For larger, public-sector and publicly traded organisations. <br>One flat price per company, no seat counting.</p>
      <ul class="points">
        <li v-for="point of paidPoints" :key="point.text">
          <Icon :icon="point.icon" />
          <span>{{ point.text }}</span>
        </li>
      </ul>
    </section>

    <div class="footer">
      <p>Not sure which applies to you? See the <a href="/pricing.html#faq">licensing FAQ</a>.</p>
      <a class="action primary" href="/pricing.html">Compare licenses</a>
    </div>
  </div>
</template>

<style scoped>

.licenses {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: 0;
  overflow: clip;
}

.free {
  --tint: light-dark(#2E7D32, #78D68B);
}

.paid {
  --tint: light-dark(#0277BD, #73C5FF);

  border-left: 1px solid var(--vp-c-divider);
}

/* in dark, a light of the license's colour in the corner */
html.dark .free {
  background-image:
      radial-gradient(ellipse 90% 55% at 0% 64px, color-mix(in srgb, #67B84D 10%, transparent), transparent),
      radial-gradient(ellipse 50% 30% at 0% 64px, color-mix(in srgb, #4CAF50 4%, transparent), transparent);
}

html.dark .paid {
  background-image:
      radial-gradient(ellipse 90% 55% at 0% 64px, color-mix(in srgb, #64B5F6 10%, transparent), transparent),
      radial-gradient(ellipse 50% 30% at 0% 64px, color-mix(in srgb, #29B6F6 4%, transparent), transparent);
}

h3 {
  margin: 0;
}

.name {
  display: block;
  font-size: 1.125rem;
  line-height: 1.625rem;
  font-weight: 600;
}

.price {
  display: block;
  margin-top: 12px;
  font-size: clamp(2.5rem, 13vw, 3rem); /* smaller under 370px, where the period would wrap */
  line-height: 1.1;
  font-weight: 700;
  letter-spacing: -0.035em;
  font-variant-numeric: tabular-nums;
  color: var(--tint);
}

/* a hair of space, which the price's tight tracking takes away */
.dollar {
  margin-right: 0.08em;
}

.per {
  font-size: 1.25rem;
  font-weight: 500;
  letter-spacing: 0;
  color: var(--vp-c-text-2);
}

/* the gaps grow down the card: the name and its price, who it is for, and what it brings */
.custom-page .card-description {
  margin-top: 28px;
}

.points {
  margin-top: 42px; /* 48px to the first line, with its padding */
}

.footer {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px 32px;
  padding: 24px var(--panel-padding-x);
  border-top: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
}

.footer p a {
  font-weight: 600;
  color: light-dark(#1565C0, #64B5F6); /* the button's blue, a step darker on the light surface and lifted on the dark one, not the cyan brand ink */
}

.footer p a:hover {
  color: light-dark(#0D47A1, #90CAF9);
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media screen and (max-width: 760px) {
  .licenses {
    grid-template-columns: minmax(0, 1fr);
  }

  .paid {
    border-left: none;
    border-top: 1px solid var(--vp-c-divider);
  }

  .custom-page .card-description {
    margin-top: 20px;
  }

  .points {
    margin-top: 30px;
  }
}

</style>
