<script setup lang="ts">
import { faSparkles } from "@fortawesome/pro-solid-svg-icons";
import { ref } from "vue";
import Icon from "../../Icon.vue";
import { at, box, useFigure } from "./figure";

/* A conversation builds one document: three requests, and the part of the page each of them made. */
const root = ref<HTMLElement>();
const state = useFigure(root);

/* a request: its bubble's place and the words in it, then where its leader meets the page; start in ms */
const asks = [
  { y: 2, words: [44, 58], to: 28, start: 250 },
  { y: 54, words: [62, 30], to: 76, start: 1250 },
  { y: 106, words: [38, 52], to: 118, start: 2350 }
];

const leader = (ask: typeof asks[number]) => {
  const x0 = 46 + ask.words[0] + ask.words[1] + 6, y0 = ask.y + 19;
  return `M${x0} ${y0}C${x0 + 30} ${y0} 204 ${ask.to} 232 ${ask.to}`;
};
</script>

<template>
  <div ref="root" class="sf thread" :class="state" aria-hidden="true">
    <span class="sf-glow" />

    <svg class="sf-wires">
      <path v-for="ask of asks" :key="ask.y" class="sf-wire m-fade" :style="at(ask.start + 350)" :d="leader(ask)" />
    </svg>

    <p v-for="ask of asks" :key="ask.y" class="bubble m-rise" :style="[{ top: `${ask.y}px` }, at(ask.start)]">
      <Icon :icon="faSparkles" />
      <span class="word m-grow" :style="[{ width: `${ask.words[0]}px` }, at(ask.start + 150)]" />
      <span class="word m-grow" :style="[{ width: `${ask.words[1]}px` }, at(ask.start + 260)]" />
    </p>

    <div class="sf-sheet sheet m-land">
      <span class="sf-bar mark m-grow" :style="[box(12, 14, 42, 7), at(asks[0].start + 550)]" />
      <span class="sf-bar m-grow" :style="[box(12, 28, 28), at(asks[0].start + 650)]" />

      <span class="sf-bar mark m-grow" :style="[box(12, 50, 80, 8), at(asks[1].start + 550)]" />
      <template v-for="row of 3" :key="row">
        <span class="sf-bar m-fade" :style="[box(12, 54 + row * 12, 24 + row % 2 * 12, 5), at(asks[1].start + 600 + row * 90)]" />
        <span class="sf-bar m-fade" :style="[box(74, 54 + row * 12, 18, 5), at(asks[1].start + 600 + row * 90)]" />
      </template>

      <span class="sf-bar m-fade" :style="[box(44, 113, 18, 5), at(asks[2].start + 550)]" />
      <span class="sf-bar mark total m-pop" :style="[box(68, 108, 24, 15), at(asks[2].start + 600)]" />
    </div>
  </div>
</template>

<style scoped>

.thread {
  width: 340px;
  height: 148px;
}

.bubble {
  position: absolute;
  left: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  margin: 0;
  padding: 0 14px 0 12px;
  border-radius: 14px 14px 14px 4px;
  background-color: color-mix(in srgb, var(--tint) 14%, transparent);
  color: var(--tint);
  font-size: 1rem;
}

.word {
  height: 6px;
  border-radius: 2px;
  background-color: color-mix(in srgb, var(--tint) 70%, transparent);
}

.sheet {
  left: 234px;
  top: 2px;
  width: 104px;
  height: 142px;
  border-radius: 5px;
}

.total {
  border-radius: 4px;
}

</style>
