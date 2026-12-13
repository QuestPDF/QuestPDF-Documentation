<script setup lang="ts">
import { ref } from "vue";
import { at, box, useFigure } from "./figure";

/* One stream of pages per processor core: the four cores light up one after another and each fills its own lane.
   Throughput that scales with cores is a measured fact of the 2026.8 release; the four lanes are a schematic. */
const root = ref<HTMLElement>();
const state = useFigure(root);

const START = 520; /* the first lane's first page */
const LANE = 140;
const PAGE = 200;

const BEND = 136; /* where a lane runs straight */
const PAGES = 5; /* on each lane */
const FIRST = 265; /* where the nearest page rests */
const STEP = 28; /* from one resting page to the next */

const lanes = [16, 49, 82, 115].map((y, index) => {
  const from = 42 + index * 16; /* on the chip's edge */
  return {
    y,
    lit: START - 220 + index * LANE,
    wire: `M90 ${from}C114 ${from} 110 ${y} ${BEND} ${y}H${FIRST - 8}`,
    /* the first page goes furthest; each next one rests a step before it */
    pages: Array.from({ length: PAGES }, (_, page) => {
      const x = FIRST + (PAGES - 1 - page) * STEP;
      return { x, from: BEND - x, at: START + index * LANE + page * PAGE };
    })
  };
});
</script>

<template>
  <div ref="root" class="sf parallel" :class="state" aria-hidden="true">
    <svg class="sf-wires">
      <path v-for="lane of lanes" :key="lane.y" class="sf-wire m-fade" :style="at(lane.lit)" :d="lane.wire" />
    </svg>

    <div class="sf-lit-sheet chip m-rise">
      <span v-for="side of ['north', 'south', 'west']" :key="side" class="pins" :class="side" />
      <span v-for="(lane, index) of lanes" :key="index" class="core">
        <span class="sf-accent lit m-spring" :style="at(lane.lit)" />
      </span>
    </div>

    <template v-for="lane of lanes" :key="lane.y">
      <div
          v-for="(page, index) of lane.pages"
          :key="index"
          class="sf-lit-sheet page m-wait"
          :style="[{ left: `${page.x}px`, top: `${lane.y - 14}px`, '--from': `${page.from}px` }, at(page.at)]">
        <span class="sf-bar mark" :style="box(5, 5, 12, 5)" />
        <span class="sf-bar" :style="box(5, 13, 13)" />
        <span class="sf-bar" :style="box(5, 20, 9)" />
      </div>
    </template>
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
  position: relative;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background-color: var(--ink);
}

.lit {
  position: absolute;
  inset: 0;
  border-radius: inherit;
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

/* a page leaves the chip's side of the lane and brakes into its stack */
.sf-play .page {
  animation: parallel-go 700ms cubic-bezier(0.16, 1, 0.3, 1) var(--at) both;
}

@keyframes parallel-go {
  from { translate: var(--from) 0; opacity: 0; }
  12% { opacity: 1; }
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
