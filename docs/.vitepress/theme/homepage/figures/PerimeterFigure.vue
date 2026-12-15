<script setup lang="ts">
import { faFileLines } from "@fortawesome/pro-solid-svg-icons";
import { computed } from "vue";
import Icon from "../../Icon.vue";
import { leader, turn, useFigure } from "./figure";

/* Hosting holds the operating system, which holds the runtime, which holds your application. Each frame has a leader
   to its row; `rows` are the rows' middles, in px from the middle of the figure. On hover the
   application lifts and its colour fills the frames around it and their joints, from the inside out. */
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
    <span class="frame system" :style="turn(1)" />
    <span class="frame runtime" :style="turn(0)" />
    <span class="sf-accent application"><Icon :icon="faFileLines" /></span>

    <svg class="sf-wires leaders">
      <path v-for="(line, index) of leaders" :key="index" class="sf-wire" :style="turn(index)" v-bind="line" />
    </svg>
    <span
        v-for="(joint, index) of joints"
        :key="index"
        class="joint"
        :style="{ left: `${joint.x}px`, top: `calc(50% + ${joint.y}px)`, ...turn(index) }" />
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

/* washes add up, so each frame is a step deeper than the one around it; they take the accent only while lit */
.system,
.runtime {
  --ring: var(--ink);
  --ring-width: 1.5px;

  background-color: var(--ink-wash);
  box-shadow:
      inset 0 0 0 var(--ring-width) var(--ring),
      inset 0 2px 0 0 var(--rim);
  transition: box-shadow 400ms ease var(--turn-delay), background-color 400ms ease var(--turn-delay);
}

.sf-live .system,
.sf-live .runtime {
  --ring-width: 2px;

  background-color: light-dark(color-mix(in srgb, var(--mark) 9%, transparent), color-mix(in srgb, var(--mark) 14%, transparent));
}

.sf-live .system {
  --ring: light-dark(color-mix(in srgb, var(--mark) 38%, transparent), color-mix(in srgb, var(--mark) 60%, transparent));
}

.sf-live .runtime {
  --ring: light-dark(color-mix(in srgb, var(--mark) 55%, transparent), color-mix(in srgb, var(--mark) 85%, transparent));
}

.application {
  --size: 40px;

  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  font-size: 1.1875rem;
  transition: scale 400ms var(--settle), box-shadow 400ms ease;
}

.sf-live .application {
  scale: 1.18;
  box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.28),
      0 8px 22px -4px var(--accent-shadow);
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
  transition: scale 400ms var(--settle) var(--turn-delay), background-color 400ms ease var(--turn-delay);
}

.sf-live .joint {
  scale: 1.35;
  background-color: var(--mark-lit);
}

/* phones: the rows stand under the figure, so nothing leads to them */
@media screen and (max-width: 600px) {
  .leaders,
  .joint {
    visibility: hidden;
  }
}

</style>
