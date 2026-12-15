<script setup lang="ts">
import { faCheck } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import StampedPage from "./figures/StampedPage.vue";
import HomePagePlatformRows from "./HomePagePlatformRows.vue";

/* each standard says what it is for; wording stays at "for", never "complies with the law" */
interface Standard {
  name: string;
  purpose: string;
}

const standards: Standard[] = [
  { name: "PDF/A", purpose: "long-term document archiving and reliable visual preservation" },
  { name: "PDF/UA", purpose: "universal accessibility, screen readers, and assistive tech" },
  { name: "Factur-X / ZUGFeRD", purpose: "e‑invoicing readable by humans and machines" }
];
</script>

<template>
  <div>
    <article class="panel compliance">
      <h3 class="card-title">Validated, standards-compliant output</h3>
      <p class="card-description">
        Every release is tested against
        <a href="https://verapdf.org/" target="_blank">veraPDF</a> and
        <a href="https://www.mustangproject.org/" target="_blank">Mustang</a>,
        the independent, open-source, industry-standard validators.
      </p>

      <ul class="standards">
        <li v-for="standard of standards" :key="standard.name" class="standard">
          <span class="standard-check"><Icon :icon="faCheck" /></span>
          <p class="standard-text">
            <strong class="standard-name">{{ standard.name }}</strong> for {{ standard.purpose }}
          </p>
        </li>
      </ul>

      <StampedPage />
    </article>

    <article class="panel platform">
      <h3 class="card-title">Runs entirely inside your application</h3>
      <p class="card-description">Document generation happens locally, in your own process. No network calls, no telemetry, no license server. Works air-gapped.</p>

      <HomePagePlatformRows />
    </article>
  </div>
</template>

<style scoped>

.compliance {
  --tint: light-dark(#1976D2, #64B5F6);
  --mark: light-dark(#4A9957, #468C54); /* the seal: green means "passes validation" here, as on the list's checks */

  overflow: clip; /* the page leans out of the corner */
}

.compliance .card-description a {
  color: var(--vp-c-text-1);
  font-weight: 600;
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, var(--vp-c-text-1) 30%, transparent);
  text-underline-offset: 3px;
}

.compliance .card-description a:hover {
  text-decoration-color: var(--vp-c-text-1);
}

/* the list keeps clear of the page at its right */
.standards {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin: 32px 0 0;
  padding: 32px calc(268px - var(--panel-padding-x)) 0 0;
  border-top: 1px solid var(--vp-c-divider);
}

.standard {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr);
  gap: 1rem;
}

/* a check on a green tile: on this card a check means "passes validation" */
.standard-check {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background-color: color-mix(in srgb, var(--positive) 12%, transparent);
  color: var(--positive);
  font-size: 1rem;
}

.standard-text {
  font-size: 1rem;
  line-height: 1.5rem;
  color: var(--vp-c-text-2);
}

.standard-name {
  font-weight: 700;
  color: var(--vp-c-text-1);
}

@media screen and (max-width: 600px) {
  .standards {
    padding-right: 0;
    padding-bottom: 120px;
  }
}

</style>
