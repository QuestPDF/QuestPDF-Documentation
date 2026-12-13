<script setup lang="ts">
import { faCode, faPageBreak, faShieldHalved } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import ParallelFigure from "./figures/ParallelFigure.vue";
import HomePageFeatures from "./HomePageFeatures.vue";

const notes = [
  { icon: faCode, text: "No HTML, CSS or JS engines involved in generation" },
  { icon: faShieldHalved, text: "Significantly smaller resource usage and better security" },
  { icon: faPageBreak, text: "Layout engine built for documents, not web pages" }
];
</script>

<template>
  <div>
    <article class="panel engine-card">
      <h3 class="card-title">Pure speed, without a web browser</h3>

      <ul class="notes" aria-label="Why no web browser is needed">
        <li v-for="note of notes" :key="note.text" class="note">
          <Icon :icon="note.icon" />
          <span>{{ note.text }}</span>
        </li>
      </ul>

      <div class="card-figure">
        <ParallelFigure />
      </div>
    </article>

    <HomePageFeatures />
  </div>
</template>

<style scoped>

/* the C# card's colours (HomePageQuickStartCards.vue) */
.engine-card {
  --tint: light-dark(#0288D1, #80C8FF);
  --mark: light-dark(#0288D1, #2499E3);

  display: flex;
  flex-direction: column;
  min-width: 0;
}

.card-figure {
  container-type: inline-size;
  margin-top: auto; /* at the card's bottom edge when the card beside it is taller */
  padding-top: 28px;
}

</style>
