<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { box, turn, useFigure } from "./figure";

/* The three families the card's sentence names, each as a page: typography, layout, visual content. On hover
   the fan opens a little further, and one part of each page takes the accent, from the left page to the right. */
const { root, live } = useFigure();

const columns = [20, 32, 25, 44, 36];
const lines = [0, 1, 2, 3];

const code = ["1110111", "1011101", "1110111", "0101011", "1110101", "1011010", "1110110"].join("");

/* the fan shrinks with the card; on the narrowest cards the side pages also tuck further behind the middle one */
const zoom = ref(0.88);
const apart = ref(170);

let observer: ResizeObserver | undefined;

onMounted(() => {
  observer = new ResizeObserver(() => {
    const half = root.value!.offsetWidth / 2;
    zoom.value = Math.min(0.88, Math.max(0.68, half / 285));
    apart.value = Math.min(170, half / zoom.value - 101);
  });
  observer.observe(root.value!);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div ref="root" class="sf spread" :class="{ 'sf-live': live }" aria-hidden="true">
    <div class="fan" :style="{ zoom, '--apart': `${apart}px` }">
      <!-- typography -->
      <div class="sf-lit-sheet leaf is-left" :style="turn(0)">
        <strong class="letters">
          <span>Aa</span>
          <span class="lit">Aa</span>
        </strong>
        <span class="sf-bar strong" :style="box(106, 24, 66, 12)" />
        <span class="sf-bar strong" :style="box(106, 44, 50, 8)" />
        <span class="sf-bar" :style="box(106, 60, 38, 6)" />
        <template v-for="line of lines" :key="line">
          <span class="sf-bar" :style="box(18, 92 + line * 13, line === 3 ? 48 : 72, 6)" />
          <span class="sf-bar" :style="box(100, 92 + line * 13, line === 3 ? 56 : 72, 6)" />
        </template>
        <span class="sf-bar strong" :style="box(18, 158, 58, 8)" />
        <template v-for="line of 3" :key="line">
          <span class="sf-bar" :style="box(18, 163 + line * 13, line === 3 ? 40 : 72, 6)" />
          <span class="sf-bar" :style="box(100, 163 + line * 13, line === 3 ? 60 : 72, 6)" />
        </template>
      </div>

      <!-- visual content -->
      <div class="sf-lit-sheet leaf is-right" :style="turn(2)">
        <span
            v-for="(height, index) of columns"
            :key="index"
            class="column"
            :class="{ 'sf-waits peak': index === 3 }"
            :style="box(18 + index * 23, 64 - height, 16, height)" />
        <span class="floor" />

        <span class="picture">
          <span class="sun" />
          <span class="hill far" />
          <span class="hill near" />
        </span>

        <span class="code">
          <i v-for="(cell, index) of code" :key="index" :class="{ on: cell === '1' }" />
        </span>
        <span v-for="line of 3" :key="line" class="sf-bar" :style="box(18, 139 + line * 13, line === 3 ? 104 : 154, 6)" />
      </div>

      <!-- layout -->
      <div class="sf-lit-sheet leaf is-middle" :style="turn(1)">
        <span class="block" :style="box(18, 18, 96, 46)" />
        <span class="block" :style="box(122, 18, 50, 19)" />
        <span class="block" :style="box(122, 45, 50, 19)" />

        <span class="sf-waits band" />
        <template v-for="line of 5" :key="line">
          <span class="sf-bar" :style="box(18, 86 + line * 15, 58, 6)" />
          <span class="sf-bar" :style="box(98, 86 + line * 15, 28, 6)" />
          <span class="sf-bar" :style="box(146, 86 + line * 15, 26, 6)" />
        </template>
        <span class="block" :style="box(18, 186, 73, 48)" />
        <span class="block" :style="box(99, 186, 73, 48)" />
      </div>
    </div>
  </div>
</template>

<style scoped>

.spread {
  --veil-inset: 24px -12px -12px; /* clear of the shadow of the button above */

  position: absolute;
  inset: 15px 0 0; /* outside the fan, whose zoom would scale it */
  overflow: clip;
}

/* the pages hang from a point on the band's middle line; the card's edge cuts them, the middle one
   between two rows of its table */
.fan {
  position: absolute;
  left: 50%;
  top: 38px;
}

.leaf {
  left: -95px;
  top: 0;
  width: 190px;
  height: 250px;
  border-radius: 10px;
  transform: translate(var(--x), var(--y)) rotate(var(--turn));
  transform-origin: 50% 100%;
  transition: translate 500ms var(--settle), rotate 500ms var(--settle);
}

.is-left { --x: calc(0px - var(--apart)); --y: 20px; --turn: -6deg; }
.is-middle { --x: 0px; --y: 0px; --turn: 0deg; }
.is-right { --x: var(--apart); --y: 20px; --turn: 6deg; }

/* the page in front floats higher; it is longer, so that the card's edge still cuts it on a narrow card */
.is-middle {
  height: 280px;
  box-shadow:
      inset 0 1px 0 var(--rim),
      0 0 0 1px var(--paper-edge),
      0 2px 4px var(--paper-near),
      0 22px 40px -16px var(--paper-far);
}

/* on top of the transform, which follows the card's width and must not ease */
.sf-live .is-left { translate: -6px 0; rotate: -1.5deg; }
.sf-live .is-middle { translate: 0 -8px; }
.sf-live .is-right { translate: 6px 0; rotate: 1.5deg; }

/* The parts that take the accent, one to a page: the letters, the table's head and the tallest column. They are ink
   at rest and light up as figure.css has it, each page a turn after the one on its left. */
.sf-waits {
  --lit-time: 400ms;
  --lit-ease: ease;
}

/* typography */
.letters {
  position: absolute;
  left: 16px;
  top: 10px;
  font-size: 3.75rem;
  line-height: 4rem;
  font-weight: 700;
  letter-spacing: -0.04em;
  color: var(--ink-deep);
}

/* text has no box to fill, so the letters are set twice and trade places: over one another, the ink would show round
   the accent's edges */
.letters span {
  transition: opacity 300ms ease;
}

.letters .lit {
  position: absolute;
  left: 0;
  top: 0;
  color: var(--mark-lit);
  opacity: 0;
}

.sf-live .letters span {
  opacity: 0;
  transition: opacity 400ms ease var(--turn-delay);
}

.sf-live .letters .lit {
  opacity: 1;
}

/* layout */
.block {
  position: absolute;
  border-radius: 6px;
  background-color: var(--ink);
}

.band {
  position: absolute;
  left: 18px;
  top: 76px;
  width: 154px;
  height: 15px;
  border-radius: 5px;
  background-color: var(--ink-strong);
}

/* visual content */
.column {
  position: absolute;
  border-radius: 4px 4px 0 0;
  background-color: var(--ink-strong);
}

.column.peak {
  background-color: var(--ink-deep);
}

.floor {
  position: absolute;
  left: 14px;
  top: 65px;
  width: 124px;
  height: 2px;
  border-radius: 1px;
  background-color: var(--ink-strong);
}

.picture {
  position: absolute;
  left: 18px;
  top: 80px;
  width: 94px;
  height: 58px;
  border-radius: 7px;
  overflow: clip;
  background-color: var(--ink);
}

.sun {
  position: absolute;
  right: 14px;
  top: 10px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background-color: light-dark(#FFFFFF, rgba(255, 255, 255, 0.5));
}

.hill {
  position: absolute;
  bottom: 0;
  background-color: color-mix(in srgb, var(--ink-strong) 55%, var(--paper));
  clip-path: polygon(50% 0, 100% 100%, 0 100%);
}

.hill.far {
  left: 34px;
  width: 70px;
  height: 30px;
}

.hill.near {
  left: -10px;
  width: 80px;
  height: 42px;
  background-color: color-mix(in srgb, var(--ink-strong) 90%, var(--paper));
}

.code {
  position: absolute;
  left: 124px;
  top: 80px;
  display: grid;
  grid-template-columns: repeat(7, 5px);
  gap: 2px;
}

.code i {
  width: 5px;
  height: 5px;
  border-radius: 1px;
}

.code i.on {
  background-color: var(--ink-strong);
}

</style>
