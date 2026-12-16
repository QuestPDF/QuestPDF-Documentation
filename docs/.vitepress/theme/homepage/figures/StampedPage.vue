<script setup lang="ts">
import SealMark from "./SealMark.vue";
import { box, useFigure } from "./figure";

/* The validated page, with its seal. On hover the page rises and turns while the seal straightens and lights up:
   one move, every part of it starting and ending together. */
const { root, live } = useFigure();
</script>

<template>
  <div ref="root" class="sf stamped" :class="{ 'sf-live': live }" aria-hidden="true">
    <span class="sf-glow" />

    <div class="sf-lit-sheet page">
      <span class="sf-bar strong" :style="box(16, 18, 58, 9)" />
      <span class="sf-bar" :style="box(16, 34, 36, 5)" />

      <span class="sf-bar strong" :style="box(16, 60, 30, 5)" />
      <span class="sf-bar" :style="box(16, 71, 52, 5)" />
      <span class="sf-bar strong" :style="box(96, 60, 30, 5)" />
      <span class="sf-bar" :style="box(96, 71, 46, 5)" />

      <span class="sf-bar strong" :style="box(16, 94, 140, 11)" />
      <template v-for="row of 4" :key="row">
        <span class="sf-bar" :style="box(20, 99 + row * 16, 56, 5)" />
        <span class="sf-bar" :style="box(134, 99 + row * 16, 20, 5)" />
      </template>

      <span class="sf-bar" :style="box(98, 189, 24, 5)" />
      <span class="sf-bar strong" :style="box(128, 187, 28, 9)" />
    </div>

    <SealMark class="stamp" />
  </div>
</template>

<style scoped>

.stamped {
  position: absolute;
  right: 28px;
  bottom: -44px;
  transform: rotate(-7deg);
  transform-origin: bottom right;
  transition: translate 500ms var(--settle), rotate 500ms var(--settle), opacity 500ms var(--settle); /* the fade: figure.css */
  will-change: translate, rotate; /* its own layer, so its edges barely change when the motion ends */
}

.stamped.sf-live {
  translate: 0 -6px;
  rotate: 1.5deg;
}

.page {
  position: relative;
  width: 172px;
  height: 232px;
}

.stamp {
  position: absolute;
  top: 20px;
  right: -26px;
  width: 84px;
  height: 84px;
  rotate: 8deg;
  transition: rotate 500ms var(--settle), scale 500ms var(--settle);
}

.sf-live .stamp {
  rotate: 0deg;
  scale: 1.05;
}

@media screen and (max-width: 600px) {
  .stamped {
    right: 16px;
    bottom: -94px;
  }
}

</style>
