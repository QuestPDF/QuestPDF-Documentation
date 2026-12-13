<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { reducedMotion, Timeline } from "./ctaTimeline";

/* The features card's visual: five tiles of different sizes, each a different built-in element (a paragraph, text,
   a styled box, a table, an image). A step is a wave across the tiles: each shows one of its options (alignment, bold
   and italic, rounded corners and a shadow, a highlighted row, a rotated image). Steps follow one another while the
   card is hovered, and one round plays when it comes into view on a device without hover. Leaving stops in place:
   the next visit carries on. Reduced motion: the board stays still. */

const props = defineProps<{ active: boolean; visible: boolean }>();
const root = ref<HTMLElement>();

/* phase: the option each tile shows; angle: the image keeps turning the same way, 90, 90, then 180, so a round
   is a full turn and ends on the rest picture */
const PHASES = 3;
const phase = ref(0);
const angle = ref(0);

/* the paragraph: a heading and five lines, aligned left, then centred, then justified (the last line stays short) */
const TILE = 86;
const INDENT = 10;
const FULL = TILE - 2 * INDENT;
const lines = [40, 62, 54, 66, 46, 28];

function line(index: number) {
  const width = phase.value === 2 && index > 0 && index < lines.length - 1 ? FULL : lines[index];
  const left = phase.value === 1 ? (TILE - width) / 2 : INDENT;
  return { left: `${left}px`, width: `${width}px`, top: `${index === 0 ? 12 : 18 + index * 10}px` };
}

/* the clock: the first step comes FIRST after hover, the next ones INTERVAL apart (the wave takes about 0.9s) */
const FIRST = 150;
const INTERVAL = 1500;

/* the steps left to a visit: without end while hovered, one round through the options when the card merely came into
   view */
const run = computed(() => props.active ? Infinity : props.visible ? PHASES : 0);
const timeline = new Timeline();

async function play(steps: number) {
  for (let delay = FIRST; steps > 0; steps--, delay = INTERVAL) {
    if (!await Timeline.settled([timeline.wait(root.value!, delay)]))
      return;

    phase.value = (phase.value + 1) % PHASES;
    angle.value += phase.value === 0 ? 180 : 90;
  }
}

watch(run, steps => {
  timeline.cancel(); /* ends the previous visit's wait, and its loop with it */

  if (!reducedMotion())
    play(steps);
});

onBeforeUnmount(() => timeline.cancel());
</script>

<template>
  <div ref="root" class="scene bento" :class="`phase-${phase}`">
    <div class="paper tile text-tile" style="--n: 0">
      <span v-for="(width, index) of lines" :key="index" class="line" :class="{ heading: index === 0 }" :style="line(index)" />
    </div>

    <div class="paper tile type-tile" style="--n: 1">
      <span class="letters">Aa</span>
    </div>

    <div class="paper tile style-tile" style="--n: 2">
      <span class="swatch" />
    </div>

    <div class="paper tile table-tile" style="--n: 3">
      <span class="head" />
      <span class="highlight" :style="{ top: `${21 + phase * 10}px` }" />
      <template v-for="row of 3" :key="row">
        <span class="cell" :style="{ top: `${13 + row * 10}px`, left: '10px', width: '30px' }" />
        <span class="cell" :style="{ top: `${13 + row * 10}px`, left: '56px', width: '20px' }" />
      </template>
    </div>

    <div class="paper tile image-tile" style="--n: 4">
      <svg class="picture" viewBox="0 0 44 33" :style="{ transform: `rotate(${angle}deg)` }">
        <rect class="ink" width="44" height="33" rx="3" />
        <path class="strong" d="M4 29 L17 13 L25 22 L31 16 L40 29 Z" />
        <circle class="tint" cx="32" cy="9" r="4" />
      </svg>
    </div>
  </div>
</template>

<style scoped src="./ctaVisual.css"></style>

<style scoped>

/* the board at the invoice's size, not the full box */
.bento {
  transform: scale(0.84);
}

.tile {
  overflow: hidden;
}

.type-tile,
.style-tile,
.image-tile {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* each tile changes a little after the one before it */
.tile,
.tile * {
  transition-delay: calc(var(--n) * 90ms);
}

.text-tile {
  left: 0;
  top: 0;
  width: 86px;
  height: 86px;
}

.line {
  position: absolute;
  height: 4px;
  border-radius: 2px;
  background-color: var(--ink);
  transition: left 0.5s cubic-bezier(0.2, 0.7, 0.2, 1), width 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.line.heading {
  height: 7px;
  background-color: var(--ink-strong);
}

.type-tile {
  left: 92px;
  top: 0;
  width: 56px;
  height: 40px;
}

.letters {
  color: var(--ink-strong);
  font-size: 22px;
  line-height: 1;
  font-weight: 400;
}

.phase-1 .letters {
  font-weight: 800;
}

.phase-2 .letters {
  font-weight: 800;
  font-style: italic;
  color: var(--tint);
}

.style-tile {
  left: 92px;
  top: 46px;
  width: 56px;
  height: 40px;
}

.swatch {
  width: 22px;
  height: 22px;
  box-sizing: border-box;
  border: 3px solid var(--ink-strong);
  border-radius: 2px;
  transition: border-radius 0.45s ease, background-color 0.3s ease, border-color 0.3s ease, box-shadow 0.45s ease;
}

.phase-1 .swatch {
  border-color: var(--tint);
  border-radius: 8px;
  background-color: var(--tint);
}

.phase-2 .swatch {
  border-color: var(--tint);
  border-radius: 50%;
  background-color: var(--tint);
  box-shadow: 4px 4px 0 var(--ink);
}

.table-tile {
  left: 0;
  top: 92px;
  width: 86px;
  height: 56px;
}

.head {
  position: absolute;
  left: 6px;
  top: 6px;
  width: 74px;
  height: 9px;
  border-radius: 2px;
  background-color: var(--ink-strong);
}

.highlight {
  position: absolute;
  left: 6px;
  width: 74px;
  height: 10px;
  border-radius: 2px;
  background-color: color-mix(in srgb, var(--tint) 22%, transparent);
  transition: top 0.45s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.cell {
  position: absolute;
  height: 4px;
  border-radius: 2px;
  background-color: var(--ink);
}

.image-tile {
  left: 92px;
  top: 92px;
  width: 56px;
  height: 56px;
}

.picture {
  width: 36px;
  height: 27px;
  overflow: visible;
  transition: transform 0.55s cubic-bezier(0.34, 1.3, 0.64, 1);
}

.ink {
  fill: var(--ink);
}

.strong {
  fill: var(--ink-strong);
}

.tint {
  fill: var(--tint);
}

@media (prefers-reduced-motion: reduce) {
  .tile,
  .tile * {
    transition: none;
  }
}

</style>
