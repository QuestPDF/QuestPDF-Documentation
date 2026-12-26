<script setup lang="ts">
import { faCheck } from "@fortawesome/pro-solid-svg-icons";
import { data as featureCount } from "../features/featureCount.data";
import Icon from "../Icon.vue";
import SealFigure from "./figures/SealFigure.vue";
import SpreadFigure from "./figures/SpreadFigure.vue";

/* each standard says what it is for; wording stays at "for", never "complies with the law" */
const standards = [
  { name: "PDF/A", purpose: "long-term document archiving and reliable visual preservation" },
  { name: "PDF/UA", purpose: "universal accessibility, screen readers, and assistive tech" },
  { name: "Factur-X / ZUGFeRD", purpose: "e‑invoicing readable by humans and machines" }
];

/* Where it runs: three kinds of platform and the names of each. */
const platforms = [
  { label: "Runtime", names: [".NET 6+", ".NET Framework 4.6.2+", "Native AOT"] },
  { label: "OS", names: ["Windows", "Linux", "Alpine", "macOS"] },
  { label: "Hosting", names: ["Docker", "Kubernetes", "Azure", "AWS", "Google Cloud"] }
];
</script>

<template>
  <!-- the pictures stand on one diagonal, the quiet cards on the other, so no two neighbours are alike -->
  <div class="panel production">
    <article class="panel-cell production-card features">
      <h3 class="card-title">{{ featureCount }}+ document features</h3>
      <p class="card-description">Precise typography, flexible layouts, rich visual content and fine control over every page. Everything you need to build professional documents.</p>
      <a class="action primary" href="/features-overview.html">Explore features</a>

      <div class="band">
        <SpreadFigure />
      </div>
    </article>

    <article class="panel-cell production-card engine">
      <h3 class="card-title">Pure speed, without a web browser</h3>
      <p class="statement">Fast layout and precise paging, <br>from&nbsp;one&nbsp;page to&nbsp;thousands.</p>
      <p class="card-description">No HTML, CSS or JS engines means significantly lower resource usage, faster startup, higher security and simpler code. Documents generate in parallel and scale across all CPU cores.</p>
    </article>

    <article class="panel-cell production-card platform">
      <h3 class="card-title">Runs entirely inside your application</h3>
      <p class="statement">No&nbsp;network calls, no&nbsp;telemetry, <br>no&nbsp;license&nbsp;server. Works&nbsp;air&#8209;gapped.</p>

      <dl class="platforms">
        <div v-for="group of platforms" :key="group.label" class="platform-group">
          <dt>{{ group.label }}:</dt>
          <dd v-for="name of group.names" :key="name">{{ name }}</dd>
        </div>
      </dl>
    </article>

    <article class="panel-cell production-card compliance">
      <h3 class="card-title">Validated, standards-compliant output</h3>
      <p class="card-description">
        Every release is tested against
        <a href="https://verapdf.org/" target="_blank">veraPDF</a> and
        <a href="https://www.mustangproject.org/" target="_blank">Mustang</a>,
        the independent, open-source, industry-standard validators.
      </p>

      <div class="validated">
        <ul class="standards">
          <li v-for="standard of standards" :key="standard.name" class="standard">
            <Icon class="list-tick" :icon="faCheck" />
            <p><strong>{{ standard.name }}</strong> for {{ standard.purpose }}</p>
          </li>
        </ul>

        <SealFigure class="seal" />
      </div>
    </article>
  </div>
</template>

<style scoped>

.production {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: 0;
  overflow: clip;
}

.production-card {
  --tint: var(--ink-accent); /* the C# card's (HomePageQuickStartCards.vue) */
}

.production-card:nth-child(even) {
  border-left: 1px solid var(--vp-c-divider);
}

.production-card:nth-child(n + 3) {
  border-top: 1px solid var(--vp-c-divider);
}

.features {
  display: flex;
  flex-direction: column;
}

.features .action {
  align-self: flex-start;
  margin-top: var(--actions-gap);
}

/* at the card's bottom, out to its edges; no taller than the pages, so that the edge always cuts them */
.band {
  position: relative;
  height: 203px;
  margin: auto calc(-1 * var(--panel-padding-x)) calc(-1 * var(--panel-padding-y));
}

.compliance {
  --mark: light-dark(#4A9957, #468C54); /* the seal: green means "passes validation" here, as on the list's checks */
}

/* the seal stands beside the three standards it vouches for, centred on them, its edge on the card's */
.validated {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 48px;
  align-items: center;
  margin-top: 64px;
}

.standards {
  display: flex;
  flex-direction: column;
  gap: 32px;
  margin: 0;
  padding: 0;
}

.standard {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr);
  gap: 12px;
}

/* the green of the seal beside them, and of every other tick on the site */
.standard .list-tick {
  color: var(--positive);
}

.standard strong {
  font-weight: 600;
  color: var(--vp-c-text-1);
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

/* the two quiet cards: one sentence set large, and the rest at the card's foot. The sentence is a step under the
   section's title (36px) and at the weight of text, so the card's own title stays its heading. */
.engine,
.platform {
  display: flex;
  flex-direction: column;
}

.custom-page .statement {
  margin: 28px 0 32px;
  font-size: clamp(1.5rem, 1rem + 1.4vw, 2rem);
  line-height: 1.25;
  font-weight: 400;
  letter-spacing: -0.022em;
  text-wrap: balance;
  color: var(--tint);
}

.engine .card-description {
  margin-top: auto;
}

.platform .statement {
  margin-bottom: 20px;
}

/* the platforms: a line of text for each kind, its names right after it, not in a column */
.platforms {
  margin: auto 0 0;
  padding-top: 28px;
}

/* the names are set apart by a gap instead of commas; it narrows with the card, so that Hosting stays on one line */
.platform-group {
  --names-gap: clamp(14px, 4vw - 33px, 24px);

  display: flex;
  flex-wrap: wrap;
  gap: 4px var(--names-gap);
  line-height: 1.5rem;
}

/* fainter than the lines between the cards */
.platform-group + .platform-group {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid color-mix(in srgb, var(--vp-c-divider) 60%, transparent);
}

/* closer to its first name than the names are to each other */
.platform-group dt {
  margin-right: calc(10px - var(--names-gap));
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.platform-group dd {
  margin: 0;
  white-space: nowrap;
  color: var(--vp-c-text-2);
}

@media screen and (max-width: 1180px) {
  .production {
    grid-template-columns: minmax(0, 1fr);
  }

  .production-card:nth-child(even) {
    border-left: none;
  }

  .production-card + .production-card {
    border-top: 1px solid var(--vp-c-divider);
  }

  .platform-group {
    --names-gap: 24px;
  }

  /* no card beside it to fill the height of */
  .validated {
    margin-top: 40px;
  }
}

@media screen and (max-width: 600px) {
  /* three lines instead of four */
  .engine .statement br {
    display: none;
  }

  .platform-group {
    --names-gap: 14px;
  }

  /* no room beside the list, and its checks already say it */
  .validated {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 28px;
  }

  .standards {
    gap: 24px;
  }

  .seal {
    display: none;
  }
}

</style>
