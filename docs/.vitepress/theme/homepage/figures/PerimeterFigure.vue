<script setup lang="ts">
import { faFileLines } from "@fortawesome/pro-solid-svg-icons";
import { computed, ref } from "vue";
import Icon from "../../Icon.vue";
import { at, useFigure } from "./figure";

/* Hosting holds the operating system, which holds the runtime, which holds your application. Each frame has a leader
   to its row; `rows` are the rows' middles, in px from the middle of the figure. */
const props = defineProps<{ rows: number[] }>();

const root = ref<HTMLElement>();
const state = useFigure(root);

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
  <div ref="root" class="sf perimeter" :class="state" aria-hidden="true">
    <span class="sf-lit-sheet frame hosting m-wait" :style="at(0)" />
    <span class="frame system m-wait" :style="at(170)" />
    <span class="frame runtime m-wait" :style="at(340)" />
    <span class="sf-accent application m-spring" :style="at(560)"><Icon :icon="faFileLines" /></span>

    <svg class="sf-wires leaders">
      <path v-for="(leader, index) of leaders" :key="index" class="sf-wire m-fade" :style="at(760 + index * 140)" :d="leader" />
    </svg>
    <span
        v-for="(joint, index) of joints"
        :key="index"
        class="joint m-fade"
        :style="[{ left: `${joint.x}px`, top: `calc(50% + ${joint.y}px)` }, at(760 + index * 140)]" />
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
.system {
  background-image: linear-gradient(to bottom, color-mix(in srgb, var(--mark) 9%, var(--paper-top)), color-mix(in srgb, var(--mark) 12%, var(--paper-low)));
  box-shadow:
      inset 0 0 0 1.5px color-mix(in srgb, var(--mark) 24%, transparent),
      inset 0 2px 0 0 var(--rim);
}

.runtime {
  background-image: linear-gradient(to bottom, color-mix(in srgb, var(--mark) 20%, var(--paper-top)), color-mix(in srgb, var(--mark) 26%, var(--paper-low)));
  box-shadow:
      inset 0 0 0 1.5px color-mix(in srgb, var(--mark) 38%, transparent),
      inset 0 2px 0 0 var(--rim);
}

.application {
  --size: 40px;

  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  font-size: 1.1875rem;
}

.sf-play .frame {
  animation:
      perimeter-open 700ms var(--spring-soft) var(--at) both,
      sf-fade 200ms ease var(--at) both;
}

@keyframes perimeter-open {
  from { scale: 0.72; }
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
