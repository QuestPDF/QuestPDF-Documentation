<script setup lang="ts">
import { faBadgeCheck, faCube, faFileCertificate, faKey, faRocketLaunch, faWifiSlash } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import LicenseLineCode from "./LicenseLineCode.vue";

/* a cell per license with the line of code that sets it (types: the LicenseType values), a cell of facts about the
   setup, then a footer row with the way on to pricing */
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
  { icon: faBadgeCheck, text: "Every feature under every license, no watermarks" },
  { icon: faFileCertificate, text: "Your license ID and details, emailed after purchase" }
];
</script>

<template>
  <main class="custom-page configuration-page">
    <article class="content">
      <header class="section-header">
        <h1>License configuration</h1>
        <p class="sub-header">Configuring the license takes one line of code. Choose the license that applies to your organization and add it to your application's startup code, so it runs before the first PDF is generated.</p>
      </header>

      <div class="panel narrow grid">
        <section v-for="license of licenses" :key="license.name" class="panel-cell license">
          <div>
            <h2 class="card-title">{{ license.name }}</h2>
            <p class="card-description">{{ license.text }}</p>
          </div>

          <div class="lines">
            <LicenseLineCode v-for="type of license.types" :key="type" :type="type" />
          </div>
        </section>

        <section class="panel-cell facts">
          <h2 class="card-title">Nothing else to set up</h2>

          <ul class="points">
            <li v-for="fact of facts" :key="fact.text">
              <Icon :icon="fact.icon" />
              <span>{{ fact.text }}</span>
            </li>
          </ul>
        </section>

        <div class="footer">
          <p>Not sure which license applies to you? See the <a href="/pricing.html#faq">licensing FAQ</a>.</p>
          <a class="action primary" href="/pricing.html">Compare licenses</a>
        </div>
      </div>
    </article>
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
.section-header p.sub-header {
  margin-bottom: 0;
}

/* one panel: a cell per license and the facts, with lines between them */
.grid {
  display: flex;
  flex-direction: column;
  padding: 0;
  width: 100%;
  max-width: 600px;
}

.grid > * + * {
  border-top: 1px solid var(--vp-c-divider);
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

.facts {
  --tint: var(--positive);

  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* a step smaller than the pages' other lists: 1rem text at every width, the icons to match */
.points {
  --list-icon: 18px;

  margin-top: 0;
}

html.dark .points {
  --list-icon: 1rem;
}

.points > li {
  --line: 1.5rem;

  font-size: 1rem;
}

.points > li > .icon {
  width: calc(var(--list-icon) + 2px); /* room for the glyphs that are wider than tall */
}

/* the homepage licensing panel's footer: a line of help, the button at the far end */
.footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px 32px;
  padding: 24px var(--panel-padding-x);
  color: var(--vp-c-text-2);
}

.footer p {
  margin: 0;
}

.footer p a {
  font-weight: 600; /* its colour is the pages' link ink (CustomPages.css) */
}

.footer p a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* two by two */
@media (min-width: 1200px) {
  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    max-width: 1216px;
  }

  .grid > .panel-cell:nth-child(even) {
    border-left: 1px solid var(--vp-c-divider);
  }

  .grid > .panel-cell:nth-child(2) {
    border-top: none;
  }

  .footer {
    grid-column: 1 / -1;
  }
}
</style>
