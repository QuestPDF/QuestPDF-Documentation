<script setup lang="ts">
import { faPlay } from "@fortawesome/pro-solid-svg-icons";
import Icon from "../Icon.vue";
import { box } from "./figures/figure";

/* The tutorial card's visual: the finished invoice under a play button. On hover, or once the card comes into view on a
   device without hover, the page straightens and the button comes forward. */
defineProps<{ playing: boolean }>();
</script>

<template>
  <div class="scene build" :class="{ playing }">
    <div class="paper page">
      <span class="shape tint logo" :style="box(12, 12, 14, 14)" />
      <span class="shape strong" :style="box(32, 13, 34, 6)" />
      <span class="shape" :style="box(32, 23, 22)" />

      <template v-for="x of [12, 56]" :key="x">
        <span class="shape strong" :style="box(x, 42, 18)" />
        <span class="shape" :style="box(x, 51, 30)" />
      </template>

      <span class="shape strong" :style="box(12, 68, 80, 8)" />
      <template v-for="row of 3" :key="row">
        <span class="shape" :style="box(12, 72 + row * 10, 30)" />
        <span class="shape" :style="box(78, 72 + row * 10, 14)" />
      </template>

      <span class="shape" :style="box(46, 118, 16)" />
      <span class="shape tint total" :style="box(68, 116, 24, 8)" />
    </div>

    <span class="play-button"><Icon :icon="faPlay" /></span>
  </div>
</template>

<style scoped src="./ctaVisual.css"></style>

<style scoped>

/* --size: the size of the page in the card; the play button keeps its own */
.page {
  --size: 0.92;

  left: 22px;
  top: 5px;
  width: 104px;
  height: 138px;
  transform: rotate(-5deg) scale(var(--size));
  transition: transform 0.45s var(--settle);
}

.logo,
.total {
  border-radius: 4px;
}

.play-button {
  position: absolute;
  z-index: 10;
  left: calc(50% - 18px);
  top: calc(50% - 18px);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: var(--accent-secondary);
  color: #FFF;
  transition: transform 0.45s var(--settle);
}

.play-button .icon {
  font-size: 1rem;
  margin-left: 3px; /* optical centring of the triangle */
}

/* the halo: one flat, half-transparent disc under the button, a 4px rim at rest. No gradient, no blur; z-index keeps
   it under the triangle */
.play-button::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: -18px;
  border-radius: 50%;
  background-color: color-mix(in srgb, var(--accent-secondary) 24%, transparent);
  transform: scale(0.61);
  transition: transform 0.45s var(--settle);
  pointer-events: none;
}

/* Hover */
@media (prefers-reduced-motion: no-preference) {
  .build.playing .page {
    transform: translateY(-3px) rotate(-2.5deg) scale(var(--size));
  }

  .build.playing > .play-button {
    transform: scale(1.08);
  }

  .build.playing > .play-button::before {
    transform: scale(0.72);
  }
}

</style>
