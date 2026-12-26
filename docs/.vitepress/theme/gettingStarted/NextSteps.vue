<script setup lang="ts">
import { faMagnifyingGlass, faScaleBalanced, faWindowRestore } from "@fortawesome/pro-light-svg-icons";
import { faArrowRight } from "@fortawesome/pro-solid-svg-icons";
import Icon from "../Icon.vue";
import { data as featureCount } from "../features/featureCount.data";
import FinishBand from "./FinishBand.vue";

/* The end of the tutorial: the finished invoice, and a low strip with the three ways on from it. A title each and no
   more, so the invoice stays the main thing. */
defineProps<{ pages: string[] }>();

const destinations = [
  { icon: faMagnifyingGlass, title: `Explore ${featureCount}+ features of QuestPDF`, href: "/features-overview.html" },
  { icon: faWindowRestore, title: "Try hot-reload in the Companion App", href: "/companion.html" },
  { icon: faScaleBalanced, title: "Compare license tiers", href: "/pricing.html" }
];
</script>

<template>
  <section class="next-steps" aria-labelledby="finish-title">
    <FinishBand :pages="pages" />

    <nav class="panel strip" aria-label="Next steps">
      <a v-for="destination of destinations" :key="destination.href" class="destination" :href="destination.href">
        <Icon class="glyph" :icon="destination.icon" />
        <span class="title">{{ destination.title }}</span>
        <Icon class="arrow" :icon="faArrowRight" />
      </a>
    </nav>
  </section>
</template>

<style scoped>
.next-steps {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--section-gap);
}

.strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  padding: 0;
  overflow: clip;
}

.destination {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 24px clamp(20px, 2.4vw, 32px);
  font-weight: 500;
  color: var(--vp-c-text-1);
}

.destination + .destination {
  border-left: 1px solid var(--vp-c-divider);
}

/* a 24px slot at the glyphs' 20px height: in a square box the wide glyphs would shrink to fit its width */
.glyph {
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.25rem;
}

.title {
  text-wrap: balance;
}

.arrow {
  flex-shrink: 0;
  margin-left: auto;
  color: var(--ink-accent);
  transition: transform 0.2s ease;
}

.destination:focus-visible {
  outline: var(--focus-ring);
  outline-offset: -4px;
  border-radius: var(--radius-panel);
}

@media (hover: hover) {
  /* the FAQ rows' highlight (PricingFaq.vue), fainter than --surface-hover: these cells too are wide and edge to edge */
  .destination:hover {
    background-color: light-dark(color-mix(in srgb, var(--vp-c-text-1) 2.5%, transparent), rgba(255, 255, 255, 0.025));
  }

  .destination:hover .arrow {
    transform: translateX(4px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .arrow {
    transition: none;
  }
}

@media screen and (max-width: 960px) {
  .strip {
    grid-template-columns: minmax(0, 1fr);
  }

  .destination {
    padding: 20px var(--panel-padding-x);
  }

  .destination + .destination {
    border-left: none;
    border-top: 1px solid var(--vp-c-divider);
  }
}
</style>
