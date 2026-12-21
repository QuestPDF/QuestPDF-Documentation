<script setup lang="ts">
import { faFileLines } from "@fortawesome/pro-solid-svg-icons";
import { computed } from "vue";
import Icon from "../../Icon.vue";
import { leader, turn, useFigure } from "./figure";

/* Hosting holds the operating system, which holds the runtime, which holds your application. Each frame has a leader
   to its row; `rows` are the rows' middles, in px from the middle of the figure. On hover the
   application lifts and lights up, and its colour fills the frames around it and their joints, from the inside out. */
const props = defineProps<{ rows: number[] }>();

const { root, live } = useFigure();

/* where the leaders leave the runtime, the operating system and the hosting frame: x from the figure's left edge,
   y from its middle */
const joints = [{ x: 142, y: -22 }, { x: 169, y: 0 }, { x: 196, y: 44 }];
const RADIUS = 3; /* a joint's */
const END = 236; /* at the rows' markers: the figure's 208px and the gutter's 28px (HomePagePlatformRows.vue) */

const leaders = computed(() => joints.map(({ x, y }, index) => leader(x + RADIUS, y, END, props.rows[index])));
</script>

<template>
  <div ref="root" class="sf perimeter" :class="{ 'sf-live': live }" aria-hidden="true">
    <span class="sf-lit-sheet frame hosting" />
    <span class="sf-waits sf-swaps frame system" :style="turn(1)" />
    <span class="sf-waits sf-swaps frame runtime" :style="turn(0)" />
    <span class="glow" />
    <span class="sf-accent sf-waits application"><Icon :icon="faFileLines" /></span>

    <svg class="sf-wires leaders">
      <path v-for="(line, index) of leaders" :key="index" class="sf-wire" v-bind="line" />
    </svg>
    <span
        v-for="(joint, index) of joints"
        :key="index"
        class="sf-waits joint"
        :style="{ left: `${joint.x}px`, top: `calc(50% + ${joint.y}px)`, ...turn(index) }" />
  </div>
</template>

<style scoped>

.perimeter {
  --veil-inset: -4px -24px; /* past the leaders' ends, short of the rows' text */

  position: absolute;
  inset: 0;
}

/* centred on one point, 100px from the left */
.frame,
.glow,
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

.system,
.runtime,
.joint {
  --lit-time: 400ms;
  --lit-ease: ease;
}

/* washes add up, so each frame is a step deeper than the one around it */
.system::after,
.runtime::after {
  background-color: var(--ink-wash);
  box-shadow:
      inset 0 0 0 1.5px var(--ink),
      inset 0 2px 0 0 var(--rim);
}

.system::before,
.runtime::before {
  background-color: light-dark(color-mix(in srgb, var(--mark) 9%, transparent), color-mix(in srgb, var(--mark) 14%, transparent));
  box-shadow:
      inset 0 0 0 2px var(--ring),
      inset 0 2px 0 0 var(--rim);
}

.system {
  --ring: light-dark(color-mix(in srgb, var(--mark) 38%, transparent), color-mix(in srgb, var(--mark) 60%, transparent));
}

.runtime {
  --ring: light-dark(color-mix(in srgb, var(--mark) 55%, transparent), color-mix(in srgb, var(--mark) 85%, transparent));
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
  scale: 1.18;
}

/* the rest of its glow once it is lit, at its size then; beside it, as a part that scales is cheap only while nothing
   in it fades */
.glow {
  --size: 47px;

  border-radius: 14px;
  box-shadow: 0 9px 26px -5px color-mix(in srgb, var(--accent-shadow) 70%, transparent);
  opacity: 0;
  transition: opacity 400ms ease;
}

.sf-live .glow {
  opacity: 1;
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
  background-color: light-dark(#8E8E93, #8B8E94);
  box-shadow: 0 0 0 2px var(--paper);
}

/* a little larger once it is lit */
.joint::before {
  inset: -1px;
  box-shadow: 0 0 0 3px var(--paper);
}

/* phones: the rows stand under the figure, so nothing leads to them */
@media screen and (max-width: 600px) {
  .leaders,
  .joint {
    visibility: hidden;
  }
}

</style>
