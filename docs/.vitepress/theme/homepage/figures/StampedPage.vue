<script setup lang="ts">
import SealMark from "./SealMark.vue";
import { box, useFigure } from "./figure";

/* The validated page, with its seal. On hover a beam passes down the page and the seal answers as it goes by. */
const { root, live } = useFigure();
</script>

<template>
  <div ref="root" class="sf stamped" :class="{ 'sf-live': live }" aria-hidden="true">
    <span class="sf-glow" />

    <div class="sf-sheet page">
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

      <span class="beam" />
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
}

.page {
  position: relative;
  width: 172px;
  height: 232px;
  overflow: hidden;
}

/* rests just above the page, which clips it, and ends just below */
.beam {
  position: absolute;
  left: 0;
  right: 0;
  top: -40px;
  height: 40px;
  border-bottom: 2px solid var(--mark);
  background-image: linear-gradient(to bottom, transparent, color-mix(in srgb, var(--mark) 16%, transparent));
}

.sf-live .beam {
  translate: 0 274px;
  transition: translate 800ms cubic-bezier(0.4, 0, 0.6, 1);
}

.stamp {
  position: absolute;
  top: 20px;
  right: -26px;
  width: 84px;
  height: 84px;
  rotate: 8deg;
  transition: rotate 450ms var(--settle), scale 450ms var(--settle);
}

.sf-live .stamp {
  rotate: 0deg;
  scale: 1.05;
  transition-delay: 150ms;
}

@media screen and (max-width: 600px) {
  .stamped {
    right: 16px;
    bottom: -94px;
  }
}

</style>
