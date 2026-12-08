<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from "vue";
import { observeOnScreen, reducedMotion } from "../homepage/ctaTimeline";

/* PROTOTYPE (option 5): the closing card's figure, a wide Return key in the materials and projection of the pricing
   card's key (PricingKeycap.vue): a rounded rectangle drawn flat and laid down by `plane`, turned 20° to the left and
   seen from 42° above. Sizes in plane units; the figure is as wide as its container. */
const id = useId();

const width = 196, depth = 116, corner = 22, height = 34, travel = 9;
const centre = 0, top = 0;

const turn = 20 * Math.PI / 180, pitch = 42 * Math.PI / 180;
const a = Math.cos(turn), b = Math.sin(turn) * Math.sin(pitch);
const c = -Math.sin(turn), d = Math.cos(turn) * Math.sin(pitch);
const rise = Math.cos(pitch); /* screen units per unit of height */
const f = (value: number) => value.toFixed(2);

const plane = (y: number) => `matrix(${a.toFixed(4)} ${b.toFixed(4)} ${c.toFixed(4)} ${d.toFixed(4)} ${centre} ${f(y)})`;

/* the key's rightmost point on screen sits on the far right corner's rounding; the leftmost mirrors it */
const flatX = width / 2 - corner, flatY = depth / 2 - corner;
const px = flatX + corner * a, py = -flatY + corner * c;
const reach = { x: a * px + c * py, y: b * px + d * py };
const tall = b * flatX + d * flatY + corner * Math.hypot(b, d);

/* the walls between two levels: a band from the leftmost point to the rightmost, under the top and over the base */
const wall = (from: number, to: number) => [
  [centre - reach.x, from - reach.y], [centre + reach.x, from + reach.y],
  [centre + reach.x, to + reach.y], [centre - reach.x, to - reach.y]
].map(point => point.map(f).join(",")).join(" ");

/* in two parts: the collar travels with the top, the rest stays, and they overlap by a unit */
const pressed = top + travel * rise, base = top + height * rise;
const collar = wall(top, pressed + 1);
const body = wall(pressed, base);

/* where the front wall turns into the side wall, as a share of the key's width */
const turnAt = (a * width / 2 + c * depth / 2 + reach.x) / (2 * reach.x);

/* the walls' shading runs across the screen; the base gets the same gradient restated in its flat coordinates */
const across = { x1: centre - reach.x, y1: 0, x2: centre + reach.x, y2: 0 };
const acrossFlat = { x1: -reach.x * a, y1: -reach.x * c, x2: reach.x * a, y2: reach.x * c };

const shape = { x: -width / 2, y: -depth / 2, width, height: depth, rx: corner };
const inset = 14;
const dish = { x: inset - width / 2, y: inset - depth / 2, width: width - 2 * inset, height: depth - 2 * inset, rx: corner - 8 };

/* the figure's box: the top face, the base and room for the shadow */
const box = [centre - reach.x - 6, top - tall - 6, 2 * reach.x + 12, base - top + 2 * tall + 28].map(f).join(" ");

const root = ref<HTMLElement>();
const running = ref(false);
let visibility: IntersectionObserver | undefined;

onMounted(() => {
  if (reducedMotion()) return;
  visibility = observeOnScreen(root.value!, onScreen => running.value = onScreen);
});

onBeforeUnmount(() => visibility?.disconnect());
</script>

<template>
  <div ref="root" class="enter-key" :class="{ running }" :style="{ '--travel': `${f(travel * rise)}px` }" aria-hidden="true">
    <svg :viewBox="box">
      <defs>
        <linearGradient :id="`${id}-wall`" gradientUnits="userSpaceOnUse" v-bind="across">
          <stop class="wall-front" :offset="turnAt - 0.05" />
          <stop class="wall-side" :offset="turnAt + 0.05" />
        </linearGradient>
        <linearGradient :id="`${id}-wall-flat`" gradientUnits="userSpaceOnUse" v-bind="acrossFlat">
          <stop class="wall-front" :offset="turnAt - 0.05" />
          <stop class="wall-side" :offset="turnAt + 0.05" />
        </linearGradient>
        <linearGradient :id="`${id}-dish`" x1="0" y1="0" x2="1" y2="1">
          <stop class="dish-far" offset="0" />
          <stop class="dish-near" offset="1" />
        </linearGradient>
      </defs>

      <rect class="shadow" v-bind="shape" :transform="plane(base + 10)" />

      <!-- the outline is a stroke drawn under the fills, so only its outer half shows; the group carries the opacity,
           so the three shapes do not darken each other where they overlap -->
      <g class="outline">
        <rect v-bind="shape" :transform="plane(base)" />
        <polygon :points="body" />
        <polygon class="cap" :points="collar" />
      </g>

      <rect v-bind="shape" :transform="plane(base)" :fill="`url(#${id}-wall-flat)`" />
      <polygon :points="body" :fill="`url(#${id}-wall)`" />

      <g class="cap">
        <polygon :points="collar" :fill="`url(#${id}-wall)`" />

        <g :transform="plane(top)">
          <rect class="face" v-bind="shape" />
          <rect class="dish" v-bind="dish" :fill="`url(#${id}-dish)`" />
          <!-- the Return glyph: down from the top right, then left to an arrowhead -->
          <path class="glyph" d="M 30 -26 V 5 H -26 M -9 -12 L -27 5 L -9 23" />
        </g>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.enter-key {
  user-select: none;
}

svg {
  display: block;
  width: 100%;
  overflow: visible;
}

.outline {
  fill: var(--vp-c-text-1);
  stroke: var(--vp-c-text-1);
  stroke-width: 2;
  stroke-linejoin: round;
  opacity: 0.26;
}

html.dark .outline {
  opacity: 0.16;
}

.wall-front {
  stop-color: light-dark(#DCE2EB, #2B2D34);
}

.wall-side {
  stop-color: light-dark(#C3CCD9, #23252B);
}

.face {
  fill: light-dark(#FFFFFF, #353740);
  stroke: light-dark(
      color-mix(in srgb, var(--vp-c-text-1) 26%, transparent),
      color-mix(in srgb, var(--vp-c-text-1) 16%, transparent));
  stroke-width: 1;
  vector-effect: non-scaling-stroke;
}

.dish {
  stroke: color-mix(in srgb, var(--vp-c-text-1) 10%, transparent);
  stroke-width: 1;
  vector-effect: non-scaling-stroke;
}

.dish-far {
  stop-color: light-dark(#E9EDF3, #2F3138);
}

.dish-near {
  stop-color: light-dark(#FFFFFF, #3A3C46);
}

.glyph {
  fill: none;
  stroke: light-dark(#1976D2, #64B5F6);
  stroke-width: 12.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.shadow {
  fill: light-dark(rgba(16, 24, 40, 0.24), rgba(0, 0, 0, 0.26));
  filter: blur(8px);
}


/* Motion: one press every few seconds, while the key is on screen */

.cap {
  animation: key-press 5.2s 1.2s infinite;
  animation-play-state: paused;
}

.running .cap {
  animation-play-state: running;
}

@keyframes key-press {
  0%, 60%, 100% { transform: translateY(0); animation-timing-function: cubic-bezier(0.3, 0, 0.7, 0.4); }
  62.5%, 66% { transform: translateY(var(--travel)); animation-timing-function: cubic-bezier(0.2, 0.9, 0.3, 1.4); }
  72% { transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .cap {
    animation: none;
  }
}
</style>
