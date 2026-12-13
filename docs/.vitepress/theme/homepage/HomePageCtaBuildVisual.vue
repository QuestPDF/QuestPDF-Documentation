<script setup lang="ts">
import { faPlay } from "@fortawesome/pro-solid-svg-icons";
import Icon from "../Icon.vue";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { move, reducedMotion, Timeline } from "./ctaTimeline";
import { box } from "./figures/figure";

/* The intro-video card's visual: where the tutorial starts. On hover, or when the card comes into view on a device
   without hover, the invoice empties to the tutorial's first output, "Hello, QuestPDF!"; the line moves up and becomes
   the invoice's title, and the sections land under it. A pass always finishes, even if the pointer leaves. Reduced
   motion: the finished page, nothing moves. */

const props = defineProps<{ active: boolean; visible: boolean }>();
const playing = computed(() => props.active || props.visible);

/* play: the play button is shown; it hides when a pass starts and returns while the last sections land */
const play = ref(true);
const root = ref<HTMLElement>();

/* a pass: the sections fade out and "Hello" shows (SHOW), stays, then moves up to the title's place (LEAVE to
   ARRIVE) while the sections land one after another from STARTS; the total is marked when the last one is down */
const TOTAL = 2000;
const CLEAR = 160;
const SHOW = 180;
const LEAVE = 900;
const ARRIVE = 1200;
const STARTS = [1040, 1220, 1380, 1540];
const LAND = 400;
const DROP = 6;
const PLAY_AT = 1600;
const LAND_EASING = "cubic-bezier(0.2, 0.7, 0.2, 1)";
const OVERSHOOT = "cubic-bezier(0.34, 1.5, 0.64, 1)";

/* from the middle of the page to the title's place and size */
const TITLE = "translate(-3px, -52px) scale(0.42)";

const timeline = new Timeline();
let busy = false;

async function pass() {
  busy = true;
  play.value = false;

  const options = { duration: TOTAL, fill: "both" as const };
  const at = (ms: number) => ms / TOTAL;
  const sections = [...root.value!.querySelectorAll(".section")];
  const hello = root.value!.querySelector(".hello")!;
  const down = STARTS[STARTS.length - 1] + LAND;

  const motions = sections.map((section, index) => timeline.animate(section, [
    { transform: "translateY(0px)", opacity: 1, offset: 0, easing: "ease-out" },
    { transform: "translateY(0px)", opacity: 0, offset: at(CLEAR), easing: "step-end" },
    { transform: `translateY(${-DROP}px)`, opacity: 0, offset: at(STARTS[index]), easing: LAND_EASING },
    { transform: "translateY(0px)", opacity: 1, offset: at(STARTS[index] + LAND) },
    { transform: "translateY(0px)", opacity: 1, offset: 1 }
  ], options));

  motions.push(
      timeline.animate(root.value!.querySelector(".total")!,
          move({ transform: "scale(0.7)" }, { transform: "scale(1)" }, down - 160, Math.min(down + 260, TOTAL), TOTAL, OVERSHOOT), options),
      timeline.animate(hello, [
        { transform: "translate(0px, 5px) scale(1)", offset: 0 },
        { transform: "translate(0px, 5px) scale(1)", offset: at(SHOW), easing: LAND_EASING },
        { transform: "translate(0px, 0px) scale(1)", offset: at(SHOW + 260) },
        { transform: "translate(0px, 0px) scale(1)", offset: at(LEAVE), easing: "cubic-bezier(0.6, 0, 0.3, 1)" },
        { transform: TITLE, offset: at(ARRIVE) },
        { transform: TITLE, offset: 1 }
      ], options),
      timeline.animate(hello, [
        { opacity: 0, offset: 0 },
        { opacity: 0, offset: at(SHOW) },
        { opacity: 1, offset: at(SHOW + 200) },
        { opacity: 1, offset: at(ARRIVE - 140), easing: "ease-in" },
        { opacity: 0, offset: at(ARRIVE) },
        { opacity: 0, offset: 1 }
      ], options));

  Timeline.settled([timeline.wait(root.value!, PLAY_AT)]).then(reached => reached && (play.value = true));

  if (!await Timeline.settled(motions))
    return;

  motions.forEach(motion => motion.cancel()); /* their end state is the page's own */
  busy = false;
}

watch(playing, isPlaying => {
  if (isPlaying && !busy && !reducedMotion())
    pass();
});

onBeforeUnmount(() => timeline.cancel());
</script>

<template>
  <div ref="root" class="scene build" :class="{ play, active: playing }">
    <div class="paper page">
      <div class="section">
        <span class="shape tint logo" :style="box(12, 12, 14, 14)" />
        <span class="shape strong" :style="box(32, 13, 34, 6)" />
        <span class="shape" :style="box(32, 23, 22)" />
      </div>

      <div class="section">
        <template v-for="x of [12, 56]" :key="x">
          <span class="shape strong" :style="box(x, 42, 18)" />
          <span class="shape" :style="box(x, 51, 30)" />
        </template>
      </div>

      <div class="section">
        <span class="shape strong" :style="box(12, 68, 80, 8)" />
        <template v-for="row of 3" :key="row">
          <span class="shape" :style="box(12, 72 + row * 10, 30)" />
          <span class="shape" :style="box(78, 72 + row * 10, 14)" />
        </template>
      </div>

      <div class="section">
        <span class="shape" :style="box(46, 118, 16)" />
        <span class="shape tint total" :style="box(68, 116, 24, 8)" />
      </div>

      <!-- the tutorial's first page; seen during a pass only -->
      <span class="hello">Hello,<br>QuestPDF!</span>
    </div>

    <span class="play-button"><Icon :icon="faPlay" /></span>
  </div>
</template>

<style scoped src="./ctaVisual.css"></style>

<style scoped>

/* --size: the size of the page in the card; the play button keeps its own */
.page {
  --size: 0.92;

  left: 22px;
  top: 5px;
  width: 104px;
  height: 138px;
  transform: rotate(-5deg) scale(var(--size));
  transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.section {
  position: absolute;
  inset: 0;
}

.logo,
.total {
  border-radius: 4px;
}

/* 14.25px on a page drawn at 0.92 is 13px on screen */
.hello {
  position: absolute;
  left: 0;
  right: 0;
  top: 50px;
  color: rgba(40, 44, 52, 0.88);
  font-size: 14.25px;
  line-height: 18px;
  font-weight: 600;
  text-align: center;
  opacity: 0;
}

/* hidden from the start of a pass until the script sets .play */
.play-button {
  position: absolute;
  z-index: 10;
  left: calc(50% - 18px);
  top: calc(50% - 18px);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: var(--accent-secondary);
  color: #FFF;
  transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease;
}

.play-button .icon {
  font-size: 1rem;
  margin-left: 3px; /* optical centring of the triangle */
}

.build:not(.play) > .play-button {
  transform: scale(0.45);
  opacity: 0;
  transition-duration: 0.18s;
  transition-timing-function: ease-in;
}

/* the halo: one flat, half-transparent disc under the button, a 4px rim at rest. No gradient, no blur; z-index keeps
   it under the triangle */
.play-button::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: -18px;
  border-radius: 50%;
  background-color: color-mix(in srgb, var(--accent-secondary) 24%, transparent);
  transform: scale(0.61);
  pointer-events: none;
}

/* Hover */
@media (prefers-reduced-motion: no-preference) {
  .build.active .page {
    transform: translateY(-3px) rotate(-2.5deg) scale(var(--size));
  }

  .build.active.play > .play-button {
    transform: scale(1.08);
    animation: play-breathe 1.8s ease-in-out 0.4s infinite;
  }

  .build.active.play > .play-button::before {
    animation: play-ring 1.8s ease-out 0.4s infinite;
  }
}

@keyframes play-breathe {
  0%, 100% {
    transform: scale(1.08);
  }

  35% {
    transform: scale(1.14);
  }
}

/* the halo grows and fades, then returns at its resting size */
@keyframes play-ring {
  0% {
    transform: scale(0.61);
    opacity: 1;
  }

  60% {
    transform: scale(1);
    opacity: 0;
  }

  61% {
    transform: scale(0.61);
    opacity: 0;
  }

  100% {
    transform: scale(0.61);
    opacity: 1;
  }
}

</style>
