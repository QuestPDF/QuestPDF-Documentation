<script setup lang="ts">
import { ref } from "vue";
import SealMark from "./SealMark.vue";
import { box, useFigure } from "./figure";

/* The validated page: a beam passes down it, then the seal is pressed on. The card clips the page, so less of it has
   to be on screen before it plays. */
const root = ref<HTMLElement>();
const state = useFigure(root, 0.35);
</script>

<template>
  <div ref="root" class="sf stamped" :class="state" aria-hidden="true">
    <span class="sf-glow" />

    <div class="sf-sheet page m-rise">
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

    <span class="ripple" />
    <SealMark class="stamp m-wait" />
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

.beam {
  position: absolute;
  left: 0;
  right: 0;
  top: -40px;
  height: 40px;
  border-bottom: 2px solid var(--mark);
  background-image: linear-gradient(to bottom, transparent, color-mix(in srgb, var(--mark) 16%, transparent));
  opacity: 0;
}

.stamp,
.ripple {
  position: absolute;
  top: 20px;
  right: -26px;
  width: 84px;
  height: 84px;
}

.stamp {
  rotate: 8deg;
}

.ripple {
  border: 2px solid var(--tint);
  border-radius: 50%;
  opacity: 0;
}

.sf-play .beam {
  animation: stamp-scan 1200ms cubic-bezier(0.4, 0, 0.6, 1) 550ms both;
}

.sf-play .stamp {
  animation: stamp-press 560ms cubic-bezier(0.3, 0, 0.2, 1) 1700ms both;
}

.sf-play .ripple {
  animation: stamp-ripple 800ms cubic-bezier(0.33, 1, 0.68, 1) 2000ms forwards;
}

@keyframes stamp-scan {
  from { translate: 0 0; opacity: 1; }
  99% { opacity: 1; }
  to { translate: 0 274px; opacity: 0; }
}

@keyframes stamp-press {
  from { opacity: 0; scale: 1.5; }
  50% { opacity: 1; scale: 0.94; }
  75% { scale: 1.03; }
  to { scale: 1; }
}

@keyframes stamp-ripple {
  from { opacity: 0.5; scale: 0.9; }
  to { opacity: 0; scale: 1.7; }
}

@media screen and (max-width: 600px) {
  .stamped {
    right: 16px;
    bottom: -94px;
  }
}

</style>
