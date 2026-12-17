<script setup lang="ts">
import { box, useFigure } from "../homepage/figures/figure";

/* your inbox, with our answer on top; on hover that message comes up out of the list and its sender's dot
   lights */
const { root, live } = useFigure();

const others = [{ y: 74, widths: [44, 84] }, { y: 110, widths: [36, 70] }];
</script>

<template>
  <div ref="root" class="sf inbox" :class="{ 'sf-live': live }" aria-hidden="true">
    <div class="sf-lit-sheet window">
      <span class="sf-bar strong" :style="box(14, 14, 40, 6)" />
      <span class="sf-bar" :style="box(150, 14, 30, 6)" />

      <template v-for="row of others" :key="row.y">
        <span class="avatar other" :style="{ top: `${row.y}px` }" />
        <span class="sf-bar" :style="box(48, row.y + 5, row.widths[0], 5)" />
        <span class="sf-bar" :style="box(48, row.y + 16, row.widths[1], 5)" />
      </template>
    </div>

    <div class="sf-lit-sheet newest">
      <span class="sf-accent sf-waits avatar sender" />
      <span class="sf-bar strong" :style="box(46, 11, 56, 6)" />
      <span class="sf-bar" :style="box(46, 23, 96, 5)" />
    </div>
  </div>
</template>

<style scoped>

/* a white list on a white card: in light mode the kit's edges and ink are too faint here, so they are a little deeper;
   the dark values are the kit's own */
.inbox {
  --paper-edge: light-dark(rgba(16, 24, 40, 0.14), rgba(255, 255, 255, 0.12));
  --paper-near: light-dark(rgba(16, 24, 40, 0.09), rgba(0, 0, 0, 0.3));
  --paper-far: light-dark(rgba(16, 24, 40, 0.27), rgba(0, 0, 0, 0.6));
  --ink: light-dark(rgba(60, 60, 67, 0.23), rgba(255, 255, 255, 0.13));
  --ink-strong: light-dark(rgba(60, 60, 67, 0.5), rgba(255, 255, 255, 0.36));
  --ink-wash: light-dark(rgba(16, 24, 40, 0.067), rgba(255, 255, 255, 0.04));

  width: 200px;
  height: 150px;
}

/* the list is a step deeper than the answer on top of it */
.window {
  --paper-low: light-dark(#ECEFF4, #1D232B);

  left: 0;
  top: 2px;
  width: 196px;
  height: 146px;
  border-radius: 12px;
}

.avatar {
  position: absolute;
  border-radius: 50%;
}

.other {
  left: 14px;
  width: 26px;
  height: 26px;
  background-color: var(--ink-wash);
}

/* the answer, a row of the list that stands out of it */
.newest {
  left: 6px;
  top: 34px;
  width: 196px;
  height: 40px;
  border-radius: 10px;
  transition: translate 500ms var(--settle);
}

.sf-live .newest {
  translate: 4px -3px;
}

.sender {
  --mark-rest: light-dark(color-mix(in srgb, var(--mark) 56%, var(--paper)), color-mix(in srgb, var(--mark) 62%, var(--paper)));

  left: 8px;
  top: 6px;
  width: 28px;
  height: 28px;
}

</style>
