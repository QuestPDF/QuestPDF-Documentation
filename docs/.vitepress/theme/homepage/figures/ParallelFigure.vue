<script setup lang="ts">
import { box, leader, turn, useFigure } from "./figure";

/* One stream of pages per processor core. On hover the cores light up one after another, and each
   lane moves one page on just after its own core.
   Throughput that scales with cores is a measured fact of the 2026.8 release; the four lanes are a schematic. */
const { root, live } = useFigure();

const BEND = 136; /* where a lane runs straight */
const PAGES = 5; /* on each lane */
const FIRST = 265; /* the nearest page */
const STEP = 28; /* from one page to the next */

const lanes = [16, 49, 82, 115].map((y, index) => {
  const from = 42 + index * 16; /* on the chip's edge */

  /* it runs on under the nearest page, with three dots to a page's step */
  return { y, wire: leader(90, from, FIRST + STEP, y, { bendTo: BEND, gap: STEP / 3 }) };
});

/* A lane's pages, in the three parts that move differently: the farthest, which leaves; those behind it; and one more
   than a lane shows, unseen, a step before the nearest. In this order each page lies over the one ahead of it. */
const place = (index: number) => FIRST + index * STEP;

const parts = {
  leaving: [place(PAGES - 1)],
  moving: Array.from({ length: PAGES - 1 }, (_, index) => place(PAGES - 2 - index)),
  arriving: [place(-1)]
};
</script>

<template>
  <div ref="root" class="sf parallel" :class="{ 'sf-live': live }" :style="{ '--step': `${STEP}px` }" aria-hidden="true">
    <svg class="sf-wires">
      <path v-for="lane of lanes" :key="lane.y" class="sf-wire" v-bind="lane.wire" />
    </svg>

    <div class="sf-lit-sheet chip">
      <span v-for="side of ['north', 'south', 'west']" :key="side" class="pins" :class="side" />
      <span v-for="(lane, index) of lanes" :key="lane.y" class="sf-accent sf-waits core" :style="turn(index)" />
    </div>

    <template v-for="(lane, index) of lanes" :key="lane.y">
      <div v-for="(pages, part) of parts" :key="part" class="part" :class="part" :style="{ top: `${lane.y - 14}px`, ...turn(index + 1) }">
        <div v-for="x of pages" :key="x" class="sf-lit-sheet page" :style="{ left: `${x}px` }">
          <span class="sf-bar strong" :style="box(5, 5, 12, 5)" />
          <span class="sf-bar" :style="box(5, 13, 13)" />
          <span class="sf-bar" :style="box(5, 20, 9)" />
        </div>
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

/* a slower, even fade: four large tiles in a row would otherwise seem to switch on */
.core {
  --lit-time: 450ms;
  --lit-ease: ease;

  position: relative;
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

.part {
  position: absolute;
  left: 0;
}

.arriving {
  opacity: 0;
}

/* The pages move on a step, so the lane ends as it began: the transitions are in .sf-live only, and the return to rest
   is not seen. */
.sf-live .moving,
.sf-live .arriving {
  translate: var(--step) 0;
  transition: translate 500ms var(--settle) var(--turn-delay), opacity 300ms ease var(--turn-delay);
}

.sf-live .arriving {
  opacity: 1;
}

/* the farthest one stays, and fades away once the page behind it has slid halfway over it */
.sf-live .leaving {
  opacity: 0;
  transition: opacity 200ms ease-out calc(var(--turn-delay) + 100ms);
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
