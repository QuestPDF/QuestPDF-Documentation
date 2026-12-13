<script setup lang="ts">
import { faCheck } from "@fortawesome/pro-solid-svg-icons";
import { ref } from "vue";
import Icon from "../../Icon.vue";
import { at, box, useFigure } from "./figure";

/* A change to a document is a change to code: one line out, one line in, and the part of the page it moves. */
const root = ref<HTMLElement>();
const state = useFigure(root);
</script>

<template>
  <div ref="root" class="sf change" :class="state" aria-hidden="true">
    <span class="sf-glow" />

    <div class="sf-sheet diff m-land">
      <span class="sf-bar strong" :style="box(36, 17, 36, 6)" />
      <span class="sf-bar" :style="box(80, 17, 50, 6)" />

      <span class="band out m-fade" :style="[{ top: '31px' }, at(450)]" />
      <span class="sign minus m-fade" :style="[{ top: '31px' }, at(450)]" />
      <span class="sf-bar del m-grow" :style="[box(48, 39, 40, 6), at(500)]" />
      <span class="sf-bar del m-grow" :style="[box(96, 39, 30, 6), at(500)]" />

      <span class="band in m-fade" :style="[{ top: '53px' }, at(850)]" />
      <span class="sign plus m-fade" :style="[{ top: '53px' }, at(850)]" />
      <span class="sf-bar ok m-grow" :style="[box(48, 61, 48, 6), at(900)]" />
      <span class="sf-bar ok m-grow" :style="[box(104, 61, 44, 6), at(900)]" />

      <span class="sf-bar" :style="box(36, 85, 44, 6)" />
      <span class="sf-bar" :style="box(88, 85, 24, 6)" />
      <span class="sf-bar" :style="box(36, 103, 30, 6)" />
    </div>

    <svg class="sf-wires"><path class="sf-wire m-fade" :style="at(1250)" d="M212 76C232 76 236 99 256 99" /></svg>

    <div class="sf-sheet sheet m-land" :style="at(150)">
      <span class="sf-bar strong" :style="box(10, 12, 32, 5)" />
      <span class="sf-bar" :style="box(10, 24, 46)" />
      <span class="sf-bar strong" :style="box(10, 40, 70, 7)" />
      <span class="sf-bar" :style="box(10, 55, 30)" />
      <span class="sf-bar" :style="box(62, 55, 18)" />
      <span class="sf-bar" :style="box(10, 65, 38)" />
      <span class="sf-bar" :style="box(62, 65, 18)" />
      <span class="sf-bar" :style="box(22, 91, 16)" />
      <span class="sf-bar ok moved m-pop" :style="[box(44, 85, 36, 15), at(1500)]" />
    </div>

    <span class="approved m-pop" :style="at(1900)"><Icon :icon="faCheck" /></span>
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
}

.band.out {
  background-color: color-mix(in srgb, var(--del) 9%, transparent);
}

.band.in {
  background-color: color-mix(in srgb, var(--ok) 10%, transparent);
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
}

/* the part of the page the change moved, in the colour of the added line */
.moved {
  border-radius: 4px;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ok) 16%, transparent);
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
