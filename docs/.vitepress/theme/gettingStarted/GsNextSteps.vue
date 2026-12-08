<script setup lang="ts">
import type { IconDefinition } from "@fortawesome/fontawesome-common-types";
import { faMagnifyingGlass, faScaleBalanced, faWindowRestore } from "@fortawesome/pro-light-svg-icons";
import { faArrowRight } from "@fortawesome/pro-solid-svg-icons";
import Icon from "../Icon.vue";
import { data as featureCount } from "../features/featureCount.data";

/* PROTOTYPE (option 5): what follows the last step, as on /license/: a ringed card that closes the tutorial with the
   download, then a list of other places to go (owner, 2026-12-07: "split this card into two"). The
   root keeps `gs-closing`: ↓ after the last step scrolls to it (useStepScroll) */
type Destination = { icon: IconDefinition; title: string; href: string; external?: boolean };

/* the three titles keep within ~20px of each other's width (owner, 2026-12-07: "all buttons should have similar
   length in text") */
const destinations: Destination[] = [
  { icon: faMagnifyingGlass, title: `Explore ${featureCount}+ features of QuestPDF`, href: "/features-overview" },
  { icon: faWindowRestore, title: "Try hot-reload in the Companion App", href: "/companion" },
  { icon: faScaleBalanced, title: "Compare free and paid license tiers", href: "/pricing" }
];
</script>

<template>
  <div class="gs-closing next-steps">
    <section class="panel ringed" aria-labelledby="finish-title">
      <h2 id="finish-title" class="card-title">Congratulations, your invoice is ready</h2>
      <p class="card-description">You built a real invoice from scratch: the page layout, a products table, data from JSON, and the finishing touches.</p>

      <div class="actions">
        <a class="action primary" href="https://github.com/QuestPDF/QuestPDF-ExampleInvoice" target="_blank" rel="noopener">Show project on GitHub</a>
        <a class="action" href="/getting-started/invoice.pdf" download="invoice.pdf">Download final PDF</a>
      </div>
    </section>

    <nav class="panel destinations" aria-label="Next steps">
      <a v-for="destination of destinations" :key="destination.href" class="destination" :href="destination.href"
         :target="destination.external ? '_blank' : undefined" :rel="destination.external ? 'noopener' : undefined">
        <Icon class="glyph" :icon="destination.icon" />
        <span>{{ destination.title }}</span>
        <Icon class="arrow" :icon="faArrowRight" />
      </a>
    </nav>
  </div>
</template>

<style scoped>
/* two cards in one centred column under the full-width divider; the page spaces them from the steps */
.next-steps {
  display: grid;
  gap: var(--section-gap);
  width: 100%;
  max-width: 600px; /* the /license/ cards' width (owner, 2026-12-07: "make it narrower") */
  margin-inline: auto;
}


/* Closing card: text and the download, no figure (owner, 2026-12-07: "remove the image") */

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: var(--actions-gap);
}


/* Destinations: the /license/ documents list, rows 8px inside the card */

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
