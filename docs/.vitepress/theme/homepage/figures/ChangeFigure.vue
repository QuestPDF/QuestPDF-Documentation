<script setup lang="ts">
import { faCheck } from "@fortawesome/pro-solid-svg-icons";
import Icon from "../../Icon.vue";
import { box, useFigure } from "./figure";

/* A change to a document is a change to code: one line out, one line in, and the part of the page it moves.
   On hover the added line lights up and the page answers. */
const { root, live } = useFigure();
</script>

<template>
  <div ref="root" class="sf change" :class="{ 'sf-live': live }" aria-hidden="true">
    <span class="sf-glow" />

    <div class="sf-sheet diff">
      <span class="sf-bar strong" :style="box(36, 17, 36, 6)" />
      <span class="sf-bar" :style="box(80, 17, 50, 6)" />

      <span class="band out" style="top: 31px" />
      <span class="sign minus" style="top: 31px" />
      <span class="sf-bar del" :style="box(48, 39, 40, 6)" />
      <span class="sf-bar del" :style="box(96, 39, 30, 6)" />

      <span class="band in" style="top: 53px" />
      <span class="sign plus" style="top: 53px" />
      <span class="sf-bar ok" :style="box(48, 61, 48, 6)" />
      <span class="sf-bar ok" :style="box(104, 61, 44, 6)" />

      <span class="sf-bar" :style="box(36, 85, 44, 6)" />
      <span class="sf-bar" :style="box(88, 85, 24, 6)" />
      <span class="sf-bar" :style="box(36, 103, 30, 6)" />
    </div>

    <svg class="sf-wires"><path class="sf-wire" d="M212 76C232 76 236 99 256 99" /></svg>

    <div class="sf-sheet sheet">
      <span class="sf-bar strong" :style="box(10, 12, 32, 5)" />
      <span class="sf-bar" :style="box(10, 24, 46)" />
      <span class="sf-bar strong" :style="box(10, 40, 70, 7)" />
      <span class="sf-bar" :style="box(10, 55, 30)" />
      <span class="sf-bar" :style="box(62, 55, 18)" />
      <span class="sf-bar" :style="box(10, 65, 38)" />
      <span class="sf-bar" :style="box(62, 65, 18)" />
      <span class="sf-bar" :style="box(22, 91, 16)" />
      <span class="sf-bar ok moved" :style="box(44, 85, 36, 15)" />
    </div>

    <span class="approved"><Icon :icon="faCheck" /></span>
  </div>
</template>

<style scoped>

.change {
  --ok: light-dark(#2E7D32, #3FA046);
  --del: light-dark(#C62828, #E5534B);

  width: 356px;
  height: 148px;
}

.diff {
  left: 0;
  top: 14px;
  width: 212px;
  height: 124px;
  border-radius: 10px;
}

/* the wash behind a removed or added line */
.band {
  position: absolute;
  left: 8px;
  right: 8px;
  height: 22px;
  border-radius: 5px;
  transition: background-color 300ms ease;
}

.band.out {
  background-color: color-mix(in srgb, var(--del) 9%, transparent);
}

.band.in {
  background-color: color-mix(in srgb, var(--ok) 10%, transparent);
}

.sf-live .band.in {
  background-color: color-mix(in srgb, var(--ok) 20%, transparent);
}

.sf-bar.del {
  background-color: color-mix(in srgb, var(--del) 52%, transparent);
}

.sf-bar.ok {
  background-color: color-mix(in srgb, var(--ok) 62%, transparent);
}

/* the minus and the plus, drawn as strokes */
.sign {
  position: absolute;
  left: 18px;
  width: 12px;
  height: 22px;
}

.sign::before,
.sign.plus::after {
  content: "";
  position: absolute;
  left: 0;
  top: 9.5px;
  width: 12px;
  height: 3px;
  border-radius: 1.5px;
  background-color: currentColor;
}

.sign.plus::after {
  rotate: 90deg;
}

.sign.minus {
  color: color-mix(in srgb, var(--del) 75%, transparent);
}

.sign.plus {
  color: color-mix(in srgb, var(--ok) 80%, transparent);
}

.sheet {
  left: 258px;
  top: 8px;
  width: 90px;
  height: 122px;
  border-radius: 5px;
  transform: rotate(3deg);
  transition: transform 450ms var(--settle);
}

.sf-live .sheet {
  transform: translateY(-3px) rotate(1deg);
}

/* the part of the page the change moved, in the colour of the added line */
.moved {
  border-radius: 4px;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ok) 16%, transparent);
  transition: box-shadow 450ms var(--settle);
}

.sf-live .moved {
  box-shadow: 0 0 0 5px color-mix(in srgb, var(--ok) 22%, transparent);
}

.approved {
  position: absolute;
  left: 328px;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background-color: var(--ok);
  color: #FFF;
  font-size: 1rem;
  box-shadow:
      0 0 0 4px color-mix(in srgb, var(--ok) 20%, transparent),
      0 8px 18px -6px color-mix(in srgb, var(--ok) 60%, transparent);
}

</style>
