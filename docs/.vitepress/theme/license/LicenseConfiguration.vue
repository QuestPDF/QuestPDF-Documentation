<script setup lang="ts">
import { ref } from "vue";
import { faCube, faFileCertificate, faKey, faRocketLaunch, faWifiSlash } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import { useDotWings } from "../dotWings";
import LicenseLineCode from "./LicenseLineCode.vue";

/* a card per license with the line of code that sets it (types: the LicenseType values), then a card of facts about
   the setup */
const licenses = [
  {
    name: "Evaluation",
    text: "Try every feature for up to 60 days before you choose a license. Use it for internal testing, technical review and proofs of concept, but not in production.",
    types: ["Evaluation"]
  },
  {
    name: "Community",
    text: "Free for individuals, businesses under $1M in annual revenue, qualifying charities, academic institutions and open-source projects. Self-certified, with no registration and no time limit.",
    types: ["Community"]
  },
  {
    name: "Professional / Enterprise",
    text: "Set the license your organization purchased, as named in the license details emailed after purchase. Both cover unlimited developers, projects, servers and deployments.",
    types: ["Professional", "Enterprise"]
  }
];

const facts = [
  { icon: faKey, text: "No license key, license file or activation" },
  { icon: faWifiSlash, text: "No network calls, works offline and air-gapped" },
  { icon: faCube, text: "No extra software, only the NuGet package" },
  { icon: faRocketLaunch, text: "Never blocks builds or deployments" },
  { icon: faFileCertificate, text: "Your license ID and details, emailed after purchase" }
];

const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page configuration-page texture-dots">
    <article class="content">
      <header class="section-header">
        <h1>License configuration</h1>
        <p class="sub-header">Configuring the license takes one line of code. Choose the license that applies to your organization and add it to your application's startup code, so it runs before the first PDF is generated.</p>
      </header>

      <div class="grid">
        <section v-for="license of licenses" :key="license.name" class="panel license">
          <div>
            <h2 class="card-title">{{ license.name }}</h2>
            <p class="card-description">{{ license.text }}</p>
          </div>

          <div class="lines">
            <LicenseLineCode v-for="type of license.types" :key="type" :type="type" />
          </div>
        </section>

        <section class="panel ringed facts" aria-label="What the license setup involves">
          <ul class="points">
            <li v-for="fact of facts" :key="fact.text">
              <Icon :icon="fact.icon" />
              <span>{{ fact.text }}</span>
            </li>
          </ul>

          <hr>

          <div class="actions">
            <a class="action primary" href="/pricing.html">Compare licenses</a>
            <a class="action" href="/pricing.html#faq">Read the FAQ</a>
          </div>
        </section>
      </div>
    </article>
  </div>
</template>

<style scoped>
.configuration-page {
  --dots-clear: 780px; /* the 700px header and 40px of air on each side */
  --dots-height: 300px; /* the cards reach under the wings: the dots fade out above them */
}

.content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--section-gap);
}

.section-header {
  max-width: 700px;
}

.section-header p.sub-header {
  margin-bottom: 0;
  text-wrap: balance;
}

.grid {
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  max-width: 600px;
}

.license {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* in a row of cards the lines end level, whatever the length of the text above them */
.lines {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: auto;
}

/* in one column the card stands a section's gap below the licenses; in a row of cards its content sits in the middle
   of the taller card */
.facts {
  --tint: var(--positive);
  --inset: clamp(24px, 4.7px + 2.76vw, 40px); /* the inline half of --panel-padding */

  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-top: 24px;
  padding-inline: var(--inset);
}

.points {
  margin-top: 0;
}

/* from one edge of the card to the other */
hr {
  margin: 24px calc(-1 * var(--inset));
  border: none;
  border-top: 1px solid var(--vp-c-divider);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

@media (max-width: 700px) {
  .actions {
    flex-direction: column;
  }
}

/* two by two; the narrower padding leaves a card room for its line of code */
@media (min-width: 1200px) {
  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 32px;
    max-width: 1216px;
  }

  .license {
    padding-inline: 32px;
  }

  .facts {
    --inset: 32px;

    margin-top: 0;
  }
}
</style>
