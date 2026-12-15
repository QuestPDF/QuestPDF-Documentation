<script setup lang="ts">
import { faSparkles } from "@fortawesome/pro-solid-svg-icons";
import Icon from "../../Icon.vue";
import { box, leader, turn, useFigure } from "./figure";

/* A conversation builds one document: three requests, and the part of the page each of them made. On hover
   the requests light up and move towards the page, one just after another, and their parts take their colour. */
const { root, live } = useFigure();

const TEXT = 44; /* where a request's words start */
const PAGE = 234; /* the page's left edge */

/* a request: its bubble's top, the words in it, then the height of the part it made, where its leader ends */
const asks = [
  { y: 2, words: [44, 58], to: 21 },
  { y: 54, words: [62, 30], to: 56 },
  { y: 106, words: [38, 52], to: 118 }
].map(({ y, words: [first, second], to }) => {
  const width = TEXT + first + 8 + second + 14;

  return {
    bubble: box(0, y, width, 38),
    words: [box(TEXT, 16, first, 6), box(TEXT + first + 8, 16, second, 6)],
    leader: leader(width, y + 19, PAGE, to)
  };
});
</script>

<template>
  <div ref="root" class="sf thread" :class="{ 'sf-live': live }" aria-hidden="true">
    <span class="sf-glow" />

    <svg class="sf-wires">
      <path v-for="(ask, index) of asks" :key="index" class="sf-wire" :style="turn(index)" v-bind="ask.leader" />
    </svg>

    <div v-for="(ask, index) of asks" :key="index" class="sf-lit-sheet bubble" :style="[ask.bubble, turn(index)]">
      <span class="sf-accent waits spark"><Icon :icon="faSparkles" /></span>
      <span class="sf-bar strong" :style="ask.words[0]" />
      <span class="sf-bar" :style="ask.words[1]" />
    </div>

    <div class="sf-lit-sheet sheet">
      <span class="sf-bar strong part" :style="[box(12, 14, 42, 7), turn(0)]" />
      <span class="sf-bar" :style="box(12, 28, 28)" />

      <span class="sf-bar strong part" :style="[box(12, 50, 80, 8), turn(1)]" />
      <template v-for="row of 3" :key="row">
        <span class="sf-bar" :style="box(12, 54 + row * 12, 24 + row % 2 * 12, 5)" />
        <span class="sf-bar" :style="box(74, 54 + row * 12, 18, 5)" />
      </template>

      <span class="sf-bar" :style="box(44, 113, 18, 5)" />
      <span class="sf-bar strong part total" :style="[box(68, 108, 24, 15), turn(2)]" />
    </div>
  </div>
</template>

<style scoped>

.thread {
  width: 340px;
  height: 148px;
}

.bubble {
  border-radius: 14px 14px 14px 5px;
  transition: translate 400ms var(--settle) var(--turn-delay);
}

.sf-live .bubble {
  translate: 4px 0;
}

/* a leader shortens, from the page's side, by about the 4px its request moves */
.sf-wire {
  transform-box: fill-box;
  transform-origin: right;
  transition: scale 400ms var(--settle) var(--turn-delay);
}

.sf-live .sf-wire {
  scale: 0.95 1;
  transition:
      stroke-dashoffset 600ms var(--settle) var(--turn-delay),
      scale 400ms var(--settle) var(--turn-delay);
}

.spark {
  position: absolute;
  left: 5px;
  top: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 9px;
  font-size: 1rem;
}

.sheet {
  left: 234px;
  top: 2px;
  width: 104px;
  height: 142px;
}

.part {
  transition: background-color 400ms ease;
}

/* a little after its request */
.sf-live .part {
  background-color: var(--mark-lit);
  transition-delay: calc(var(--turn-delay) + 150ms);
}

.total {
  border-radius: 5px;
}

</style>
