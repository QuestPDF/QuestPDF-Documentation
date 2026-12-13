<script setup lang="ts">
import { faSparkles } from "@fortawesome/pro-solid-svg-icons";
import Icon from "../../Icon.vue";
import { box, turn, useFigure } from "./figure";

/* A conversation builds one document: three requests, and the part of the page each of them made. On hover
   the requests move towards the page, one just after another, and their parts light up. */
const { root, live } = useFigure();

/* a request: its bubble's place and the words in it, then where its leader meets the page */
const asks = [
  { y: 2, words: [44, 58], to: 28 },
  { y: 54, words: [62, 30], to: 76 },
  { y: 106, words: [38, 52], to: 118 }
];

const leader = (ask: typeof asks[number]) => {
  const x0 = 46 + ask.words[0] + ask.words[1] + 6, y0 = ask.y + 19;
  return `M${x0} ${y0}C${x0 + 30} ${y0} 204 ${ask.to} 232 ${ask.to}`;
};
</script>

<template>
  <div ref="root" class="sf thread" :class="{ 'sf-live': live }" aria-hidden="true">
    <span class="sf-glow" />

    <svg class="sf-wires">
      <path v-for="(ask, index) of asks" :key="ask.y" class="sf-wire" :style="turn(index)" :d="leader(ask)" />
    </svg>

    <p v-for="(ask, index) of asks" :key="ask.y" class="bubble" :style="[{ top: `${ask.y}px` }, turn(index)]">
      <Icon :icon="faSparkles" />
      <span class="word" :style="{ width: `${ask.words[0]}px` }" />
      <span class="word" :style="{ width: `${ask.words[1]}px` }" />
    </p>

    <div class="sf-sheet sheet">
      <span class="sf-bar mark" :style="[box(12, 14, 42, 7), turn(0)]" />
      <span class="sf-bar" :style="box(12, 28, 28)" />

      <span class="sf-bar mark" :style="[box(12, 50, 80, 8), turn(1)]" />
      <template v-for="row of 3" :key="row">
        <span class="sf-bar" :style="box(12, 54 + row * 12, 24 + row % 2 * 12, 5)" />
        <span class="sf-bar" :style="box(74, 54 + row * 12, 18, 5)" />
      </template>

      <span class="sf-bar" :style="box(44, 113, 18, 5)" />
      <span class="sf-bar mark total" :style="[box(68, 108, 24, 15), turn(2)]" />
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
  transition: translate 400ms var(--settle) var(--turn-delay);
}

.sf-live .bubble {
  translate: 4px 0;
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

.sf-bar.mark {
  transition: background-color 400ms ease var(--turn-delay);
}

.sf-live .sf-bar.mark {
  background-color: var(--mark);
}

.total {
  border-radius: 4px;
}

</style>
