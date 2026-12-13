<script setup lang="ts">
import { faFileLines } from "@fortawesome/pro-solid-svg-icons";
import { computed } from "vue";
import Icon from "../../Icon.vue";
import { turn, useFigure } from "./figure";

/* Hosting holds the operating system, which holds the runtime, which holds your application. Each frame has a leader
   to its row; `rows` are the rows' middles, in px from the middle of the figure. On hover the
   application lifts and the frames around it light up, from the inside out. */
const props = defineProps<{ rows: number[] }>();

const { root, live } = useFigure();

/* where the leaders leave the runtime, the operating system and the hosting frame: x from the figure's left edge,
   y from its middle */
const joints = [{ x: 142, y: -22 }, { x: 169, y: 0 }, { x: 196, y: 44 }];
const END = 234; /* at the rows' markers: the figure's 208px and the gutter's 28px (HomePagePlatformRows.vue) */

const leaders = computed(() => joints.map(({ x, y }, index) => {
  const row = props.rows[index];
  return `M${x + 5} ${y}C${x + 34} ${y} ${END - 34} ${row} ${END} ${row}`;
}));
</script>

<template>
  <div ref="root" class="sf perimeter" :class="{ 'sf-live': live }" aria-hidden="true">
    <span class="sf-lit-sheet frame hosting" />
    <span class="frame system" :style="turn(1)" />
    <span class="frame runtime" :style="turn(0)" />
    <span class="sf-accent application"><Icon :icon="faFileLines" /></span>

    <svg class="sf-wires leaders">
      <path v-for="(leader, index) of leaders" :key="index" class="sf-wire" :style="turn(index)" :d="leader" />
    </svg>
    <span
        v-for="(joint, index) of joints"
        :key="index"
        class="joint"
        :style="{ left: `${joint.x}px`, top: `calc(50% + ${joint.y}px)` }" />
  </div>
</template>

<style scoped>

.perimeter {
  position: absolute;
  inset: 0;
}

/* centred on one point, 100px from the left */
.frame,
.application {
  position: absolute;
  left: calc(100px - var(--size) / 2);
  top: calc(50% - var(--size) / 2);
  width: var(--size);
  height: var(--size);
}

.hosting { --size: 192px; border-radius: 32px; }
.system { --size: 138px; border-radius: 25px; }
.runtime { --size: 84px; border-radius: 20px; }

/* hosting is the paper; each frame inside it is a step deeper in the accent */
.system,
.runtime {
  box-shadow:
      inset 0 0 0 1.5px color-mix(in srgb, var(--mark) var(--ring), transparent),
      inset 0 2px 0 0 var(--rim);
  transition: box-shadow 400ms ease var(--turn-delay);
}

.system {
  --ring: 24%;

  background-image: linear-gradient(to bottom, color-mix(in srgb, var(--mark) 9%, var(--paper-top)), color-mix(in srgb, var(--mark) 12%, var(--paper-low)));
}

.sf-live .system {
  --ring: 50%;
}

.runtime {
  --ring: 38%;

  background-image: linear-gradient(to bottom, color-mix(in srgb, var(--mark) 20%, var(--paper-top)), color-mix(in srgb, var(--mark) 26%, var(--paper-low)));
}

.sf-live .runtime {
  --ring: 70%;
}

.application {
  --size: 40px;

  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  font-size: 1.1875rem;
  transition: scale 400ms var(--settle);
}

.sf-live .application {
  scale: 1.08;
}

/* its zero is the figure's middle, as in the script */
.leaders {
  top: 50%;
}

.joint {
  position: absolute;
  width: 6px;
  height: 6px;
  margin: -3px 0 0 -3px;
  border-radius: 50%;
  background-color: var(--tint);
  box-shadow: 0 0 0 2px var(--paper);
}

/* phones: the rows stand under the figure, so nothing leads to them */
@media screen and (max-width: 600px) {
  .leaders,
  .joint {
    visibility: hidden;
  }
}

</style>
