<script setup lang="ts">
import { box, useFigure } from "./figure";

/* One stream of pages per processor core. On hover all four lanes move one page on at the same time.
   Throughput that scales with cores is a measured fact of the 2026.8 release; the four lanes are a schematic. */
const { root, live } = useFigure();

const BEND = 136; /* where a lane runs straight */
const PAGES = 5; /* on each lane */
const FIRST = 265; /* the nearest page */
const STEP = 28; /* from one page to the next */

const lanes = [16, 49, 82, 115].map((y, index) => {
  const from = 42 + index * 16; /* on the chip's edge */
  return { y, wire: `M90 ${from}C114 ${from} 110 ${y} ${BEND} ${y}H${FIRST - 8}` };
});

/* one more than a lane shows: the next page, unseen, a step before the nearest */
const pages = Array.from({ length: PAGES + 1 }, (_, index) => FIRST + (index - 1) * STEP);
</script>

<template>
  <div ref="root" class="sf parallel" :class="{ 'sf-live': live }" :style="{ '--step': `${STEP}px` }" aria-hidden="true">
    <svg class="sf-wires">
      <path v-for="lane of lanes" :key="lane.y" class="sf-wire" :d="lane.wire" />
    </svg>

    <div class="sf-lit-sheet chip">
      <span v-for="side of ['north', 'south', 'west']" :key="side" class="pins" :class="side" />
      <span v-for="lane of lanes" :key="lane.y" class="sf-accent core" />
    </div>

    <!-- a lane needs its own element: its first and last pages fade -->
    <div v-for="lane of lanes" :key="lane.y">
      <div
          v-for="x of pages"
          :key="x"
          class="sf-lit-sheet page"
          :style="{ left: `${x}px`, top: `${lane.y - 14}px` }">
        <span class="sf-bar mark" :style="box(5, 5, 12, 5)" />
        <span class="sf-bar" :style="box(5, 13, 13)" />
        <span class="sf-bar" :style="box(5, 20, 9)" />
      </div>
    </div>
  </div>
</template>

<style scoped>

.parallel {
  width: 400px;
  height: 132px;
}

.chip {
  left: 0;
  top: 21px;
  width: 90px;
  height: 90px;
  border-radius: 20px;
  display: grid;
  grid-template-columns: repeat(2, 30px);
  gap: 8px;
  place-content: center;
}

/* the chip's legs, on the three sides that carry no lane */
.pins {
  position: absolute;
  background-image: repeating-linear-gradient(to right, var(--ink-strong) 0 4px, transparent 4px 12px);
  opacity: 0.7;
}

.pins.north,
.pins.south {
  left: 27px;
  width: 36px;
  height: 5px;
}

.pins.north {
  top: -7px;
  border-radius: 2px 2px 0 0;
}

.pins.south {
  bottom: -7px;
  border-radius: 0 0 2px 2px;
}

.pins.west {
  left: -7px;
  top: 27px;
  width: 5px;
  height: 36px;
  background-image: repeating-linear-gradient(to bottom, var(--ink-strong) 0 4px, transparent 4px 12px);
}

.core {
  height: 30px;
  border-radius: 9px;
}

.page {
  width: 23px;
  height: 28px;
  border-radius: 4px;
  box-shadow:
      inset 0 1px 0 var(--rim),
      0 0 0 1px var(--paper-edge),
      0 1px 2px var(--paper-near),
      0 6px 10px -6px var(--paper-far);
}

.page:first-child {
  opacity: 0;
}

/* the last page makes room for the next one, so the lane ends as it began */
.sf-live .page {
  translate: var(--step) 0;
  transition: translate 600ms var(--settle), opacity 300ms ease;
}

.sf-live .page:first-child {
  opacity: 1;
}

.sf-live .page:last-child {
  opacity: 0;
}

/* narrow cards: the container is the card's own box for the figure (HomePageEngine.vue) */
@container (max-width: 399px) {
  .parallel {
    zoom: 0.73;
  }
}

@container (max-width: 291px) {
  .parallel {
    zoom: 0.66;
  }
}

@container (max-width: 263px) {
  .parallel {
    zoom: 0.56;
  }
}

</style>
