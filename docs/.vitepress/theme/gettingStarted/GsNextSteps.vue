<script setup lang="ts">
import type { IconDefinition } from "@fortawesome/fontawesome-common-types";
import { faCode, faFilePdf, faMagnifyingGlass, faWindowRestore } from "@fortawesome/pro-light-svg-icons";
import { faArrowRight } from "@fortawesome/pro-solid-svg-icons";
import Icon from "../Icon.vue";
import { data as featureCount } from "../features/featureCount.data";

/* PROTOTYPE (option 5): what follows the last step: one ringed card that closes the tutorial, its links in the /license/
   documents-list style (owner, 2026-12-08: "combine buttons from second card to the first one", "use this style").
   The root keeps `gs-closing`: ↓ after the last step scrolls to it (useStepScroll) */
type Destination = { icon: IconDefinition; title: string; href: string; external?: boolean; download?: string };

/* this tutorial's file and project, then where to go next */
const destinations: Destination[] = [
  { icon: faFilePdf, title: "Download final PDF", href: "/getting-started/invoice.pdf", download: "invoice.pdf" },
  { icon: faCode, title: "Show project on GitHub", href: "https://github.com/QuestPDF/QuestPDF-ExampleInvoice", external: true },
  { icon: faMagnifyingGlass, title: `Explore ${featureCount}+ features of QuestPDF`, href: "/features-overview" },
  { icon: faWindowRestore, title: "Try hot-reload in the Companion App", href: "/companion" }
];
</script>

<template>
  <div class="gs-closing next-steps">
    <section class="panel ringed" aria-labelledby="finish-title">
      <div class="intro">
        <h2 id="finish-title" class="card-title">Congratulations, your invoice is ready</h2>
        <p class="card-description">You built a real invoice from scratch: the page layout, a products table, data from JSON, and the finishing touches.</p>
      </div>

      <nav class="destinations" aria-label="Next steps">
        <a v-for="destination of destinations" :key="destination.href" class="destination" :href="destination.href"
           :target="destination.external ? '_blank' : undefined" :rel="destination.external ? 'noopener' : undefined"
           :download="destination.download">
          <Icon class="glyph" :icon="destination.icon" />
          <span>{{ destination.title }}</span>
          <Icon class="arrow" :icon="faArrowRight" />
        </a>
      </nav>
    </section>
  </div>
</template>

<style scoped>
/* one centred card under the full-width divider; the page spaces it from the steps */
.next-steps {
  width: 100%;
  max-width: 600px; /* the /license/ cards' width (owner, 2026-12-07: "make it narrower") */
  margin-inline: auto;
}

/* the card's text and its list share one left edge: the rows' glyphs sit 8 + 20px inside the border */
.next-steps .panel {
  padding: 0;
}

/* with the first row's 16px padding the description keeps --actions-gap (28px) to the first title */
.intro {
  padding: 28px 28px 12px;
}


/* Destinations: the /license/ documents list without its dividers (owner, 2026-12-08), rows 8px inside the card */

.destinations {
  display: grid;
  gap: 2px;
  padding: 8px;
}

.destination {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
  border-radius: var(--radius-row);
  font-weight: 500;
  color: var(--vp-c-text-1);
}

.destination:focus-visible {
  outline: var(--focus-ring);
  outline-offset: -2px;
}

/* a 24px slot at the glyphs' 20px height: in a square box the wide glyphs shrank to fit its width */
.glyph {
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.25rem;
}

.arrow {
  flex-shrink: 0;
  margin-left: auto;
  margin-right: 4px;
  color: var(--vp-c-text-3);
}

/* a tap leaves :hover stuck on touch screens, which would keep the row filled */
@media (hover: hover) {
  .destination:hover {
    background-color: var(--surface-hover);
  }

  .destination:hover .arrow {
    color: var(--vp-c-text-1);
    transform: translateX(4px);
  }
}

@media screen and (max-width: 700px) {
  .intro {
    padding: 24px 20px 8px;
  }

  .destination {
    padding-inline: 12px;
  }
}

/* narrow phones: without the arrow the longest title fits on one line */
@media screen and (max-width: 420px) {
  .arrow {
    display: none;
  }
}
</style>
