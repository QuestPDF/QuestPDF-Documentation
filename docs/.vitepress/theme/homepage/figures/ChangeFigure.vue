<script setup lang="ts">
import { faCheck } from "@fortawesome/pro-solid-svg-icons";
import Icon from "../../Icon.vue";
import { box, leader, turn, useFigure } from "./figure";

/* A change to a document is a change to code: one line out, one line in, and the part of the page it moves.
   On hover the removed line lights up, and just after it the added line and the page together. */
const { root, live } = useFigure();
</script>

<template>
  <div ref="root" class="sf change" :class="{ 'sf-live': live }" aria-hidden="true">
    <span class="sf-glow" />

    <svg class="sf-wires"><path class="sf-wire" v-bind="leader(212, 82, 258, 100)" /></svg>

    <div class="sf-lit-sheet diff">
      <span class="sf-bar strong" :style="box(42, 15, 36, 6)" />
      <span class="sf-bar" :style="box(86, 15, 50, 6)" />

      <div class="line out" :style="turn(0)">
        <span class="sf-accent waits sign" />
        <span class="sf-bar" :style="box(46, 10, 40, 6)" />
        <span class="sf-bar" :style="box(94, 10, 30, 6)" />
      </div>

      <div class="line in" :style="turn(1)">
        <span class="sf-accent waits sign" />
        <span class="sf-bar strong" :style="box(46, 10, 48, 6)" />
        <span class="sf-bar strong" :style="box(102, 10, 44, 6)" />
      </div>

      <span class="sf-bar" :style="box(42, 92, 44, 6)" />
      <span class="sf-bar" :style="box(94, 92, 24, 6)" />
      <span class="sf-bar" :style="box(42, 106, 30, 6)" />
    </div>

    <div class="sf-lit-sheet sheet" :style="turn(1)">
      <span class="sf-bar strong" :style="box(10, 12, 32, 6)" />
      <span class="sf-bar" :style="box(10, 24, 46)" />
      <span class="sf-bar strong" :style="box(10, 40, 70, 7)" />
      <span class="sf-bar" :style="box(10, 55, 30)" />
      <span class="sf-bar" :style="box(62, 55, 18)" />
      <span class="sf-bar" :style="box(10, 65, 38)" />
      <span class="sf-bar" :style="box(62, 65, 18)" />
      <span class="sf-bar" :style="box(22, 91, 16)" />
      <span class="sf-accent waits moved" />

      <span class="sf-accent waits approved"><Icon :icon="faCheck" /></span>
    </div>
  </div>
</template>

<style scoped>

.change {
  width: 356px;
  height: 148px;
}

.diff {
  left: 0;
  top: 12px;
  width: 212px;
  height: 126px;
  border-radius: 14px;
}

/* it takes its colour only while it is lit */
.line {
  position: absolute;
  left: 6px;
  right: 6px;
  height: 26px;
  border-radius: 8px;
  background-color: var(--ink-wash);
  transition: background-color 300ms ease;
}

.line.out {
  --mark: light-dark(#E53935, #E5534B);

  top: 28px;
}

.line.in {
  --mark: light-dark(#43A047, #4CAF50);

  top: 57px;
}

.sf-live .line {
  background-color: light-dark(color-mix(in srgb, var(--mark) 9%, transparent), color-mix(in srgb, var(--mark) 14%, transparent));
  transition: background-color 250ms var(--settle) var(--turn-delay);
}

.sign {
  position: absolute;
  left: 4px;
  top: 4px;
  width: 18px;
  height: 18px;
  border-radius: 5px;
}

/* the minus and the plus, drawn as strokes */
.sign::before,
.in .sign::after {
  content: "";
  position: absolute;
  left: 4px;
  top: 8px;
  width: 10px;
  height: 2px;
  border-radius: 1px;
  background-color: currentColor;
}

.in .sign::after {
  rotate: 90deg;
}

.sheet {
  left: 258px;
  top: 8px;
  width: 90px;
  height: 122px;
  transform: rotate(3deg);
  transition: transform 500ms var(--settle);
}

.sf-live .sheet {
  transform: translateY(-3px) rotate(1deg);
  transition-delay: var(--turn-delay);
}

/* softer than the lines' marks, in keeping with the page's move */
.sf-live .sheet .sf-accent {
  transition-duration: 300ms;
}

/* the part of the page the change moved */
.moved {
  position: absolute;
  left: 44px;
  top: 85px;
  width: 36px;
  height: 16px;
  border-radius: 5px;
}

.approved {
  position: absolute;
  right: -12px;
  top: -10px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  font-size: 1rem;
}

/* its edge, as the seal's */
.approved::before {
  content: "";
  position: absolute;
  inset: -4px;
  z-index: -1;
  border-radius: 50%;
  background-color: color-mix(in srgb, var(--mark) 18%, var(--paper));
}

</style>
