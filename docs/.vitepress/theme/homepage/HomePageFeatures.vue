<script setup lang="ts">
import { data as featureCount } from "../features/featureCount.data";
import SpreadFigure from "./figures/SpreadFigure.vue";
</script>

<template>
  <article class="panel features-card">
    <h3 class="card-title">{{ featureCount }}+ document features</h3>
    <p class="card-description">Precise typography, flexible layouts, rich visual content and fine control over every page. Everything you need to build professional documents.</p>
    <a class="action primary" href="/features-overview.html">Explore features</a>

    <div class="features-band">
      <SpreadFigure />
    </div>
  </article>
</template>

<style scoped>

.features-card {
  --mark: light-dark(#2B86DE, #3D96EC);

  display: flex;
  flex-direction: column;
  min-height: 400px;
  overflow: clip;
}

.action {
  align-self: flex-start;
  margin-top: var(--actions-gap);
}

/* the rest of the card, out to its bottom and side edges */
.features-band {
  position: relative;
  flex: 1;
  min-height: 172px;
  margin: 0 calc(-1 * var(--panel-padding-x)) calc(-1 * var(--panel-padding-y));
}

</style>
