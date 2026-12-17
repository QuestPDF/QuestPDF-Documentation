<script setup lang="ts">
import { faCheck } from "@fortawesome/pro-solid-svg-icons";

/* The seal: a scalloped badge with a check, drawn in a 100-unit box. Muted at rest; on hover it lights up, in step with
   the page's move (StampedPage.vue). As in figure.css, it is drawn twice and its lit state fades in. */
const LOBES = 10;

const lobe = (index: number) => {
  const angle = index * 2 * Math.PI / LOBES - Math.PI / 2;
  return `${(50 + 42 * Math.cos(angle)).toFixed(2)},${(50 + 42 * Math.sin(angle)).toFixed(2)}`;
};

const rosette = `M ${lobe(0)}${Array.from({ length: LOBES }, (_, index) => ` A 14.5,14.5 0 0 1 ${lobe(index + 1)}`).join("")} Z`;

const [checkWidth, checkHeight, , , checkPath] = faCheck.icon;
</script>

<template>
  <span class="seal-mark" aria-hidden="true">
    <svg v-for="state of ['rest', 'lit']" :key="state" :class="state" viewBox="0 0 100 100">
      <circle v-if="state === 'lit'" class="glow" cx="50" cy="50" r="46" />

      <path class="edge" :d="rosette" />
      <circle class="face" cx="50" cy="50" r="34" />

      <svg x="35" y="35" width="30" height="30" :viewBox="`0 0 ${checkWidth} ${checkHeight}`">
        <path class="tick" :d="checkPath as string" />
      </svg>
    </svg>
  </span>
</template>

<style scoped>

.rest,
.lit {
  position: absolute;
  inset: 0;
  overflow: visible;
}

.rest {
  filter: drop-shadow(0 3px 5px light-dark(rgba(16, 24, 40, 0.14), rgba(0, 0, 0, 0.3)));
}

.lit {
  opacity: 0;
  transition: opacity 500ms var(--settle);
}

.sf-live .lit {
  opacity: 1;
}

/* dark mode only */
.glow {
  fill: light-dark(transparent, var(--mark));
  filter: blur(8px);
  opacity: 0.25;
}

.rest .edge {
  fill: color-mix(in srgb, var(--mark) 18%, var(--paper));
}

.lit .edge {
  fill: light-dark(color-mix(in srgb, var(--mark) 28%, var(--paper)), color-mix(in srgb, var(--mark) 38%, var(--paper)));
}

.rest .face {
  fill: var(--mark-rest);
}

.lit .face {
  fill: var(--mark-lit);
}

.tick {
  fill: #FFF;
}

</style>
