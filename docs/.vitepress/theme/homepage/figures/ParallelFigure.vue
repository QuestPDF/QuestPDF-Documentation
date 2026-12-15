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

  /* Its dots move three on (figure.css) while the pages move a step, so three of them are a step long. It runs on
     under the nearest page, whose dots leave with it. */
  return { y, wire: leader(90, from, FIRST + STEP, y, { bendTo: BEND, gap: STEP / 3 }) };
});

/* from the farthest to the nearest, so each page lies over the one ahead of it; then one more than a lane shows:
   the next page, unseen, a step before the nearest */
const pages = Array.from({ length: PAGES + 1 }, (_, index) => FIRST + (PAGES - 1 - index) * STEP);
</script>

<template>
  <div ref="root" class="sf parallel" :class="{ 'sf-live': live }" :style="{ '--step': `${STEP}px` }" aria-hidden="true">
    <svg class="sf-wires">
      <path v-for="(lane, index) of lanes" :key="lane.y" class="sf-wire" :style="turn(index + 1)" v-bind="lane.wire" />
    </svg>

    <div class="sf-lit-sheet chip">
      <span v-for="side of ['north', 'south', 'west']" :key="side" class="pins" :class="side" />
      <span v-for="(lane, index) of lanes" :key="lane.y" class="sf-accent waits core" :style="turn(index)" />
    </div>

    <!-- a lane needs its own element: its first and last pages move differently -->
    <div v-for="(lane, index) of lanes" :key="lane.y" :style="turn(index + 1)">
      <div
          v-for="x of pages"
          :key="x"
          class="sf-lit-sheet page"
          :style="{ left: `${x}px`, top: `${lane.y - 14}px` }">
        <span class="sf-bar strong" :style="box(5, 5, 12, 5)" />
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

/* a slower, even fade: four large tiles in a row would otherwise seem to switch on */
.sf-live .chip .core {
  transition-duration: 450ms;
  transition-timing-function: ease;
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

.page:last-child {
  opacity: 0;
}

/* in step with the pages */
.sf-live .sf-wire {
  transition-duration: 500ms;
}

/* every page moves on a step, so the lane ends as it began */
.sf-live .page {
  translate: var(--step) 0;
  transition: translate 500ms var(--settle) var(--turn-delay), opacity 300ms ease var(--turn-delay);
}

.sf-live .page:last-child {
  opacity: 1;
}

/* the farthest one stays, and fades away once the page behind it has slid halfway over it */
.sf-live .page:first-child {
  translate: none;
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
