<script setup lang="ts">
import { faCheck } from "@fortawesome/pro-solid-svg-icons";

/* The seal: a scalloped badge with a check, drawn in a 100-unit box. Muted at rest; on hover its face, edge and glow
   light up together, in step with the page's move (StampedPage.vue). */
const LOBES = 10;

const lobe = (index: number) => {
  const angle = index * 2 * Math.PI / LOBES - Math.PI / 2;
  return `${(50 + 42 * Math.cos(angle)).toFixed(2)},${(50 + 42 * Math.sin(angle)).toFixed(2)}`;
};

const rosette = `M ${lobe(0)}${Array.from({ length: LOBES }, (_, index) => ` A 14.5,14.5 0 0 1 ${lobe(index + 1)}`).join("")} Z`;

const [checkWidth, checkHeight, , , checkPath] = faCheck.icon;
</script>

<template>
  <svg class="seal-mark" viewBox="0 0 100 100" aria-hidden="true">
    <circle class="glow" cx="50" cy="50" r="46" />

    <g class="badge">
      <path class="edge" :d="rosette" />
      <circle class="face" cx="50" cy="50" r="34" />

      <svg x="35" y="35" width="30" height="30" :viewBox="`0 0 ${checkWidth} ${checkHeight}`">
        <path class="tick" :d="checkPath as string" />
      </svg>
    </g>
  </svg>
</template>

<style scoped>

.seal-mark {
  display: block;
  overflow: visible;
}

/* dark mode only. It fades in by opacity: Chrome does not blend the colours of two drop-shadows, it jumps */
.glow {
  fill: light-dark(transparent, var(--mark));
  filter: blur(8px);
  opacity: 0;
  transition: opacity 500ms var(--settle);
}

.sf-live .glow {
  opacity: 0.25;
}

.badge {
  filter: drop-shadow(0 3px 5px light-dark(rgba(16, 24, 40, 0.14), rgba(0, 0, 0, 0.3)));
}

.edge {
  fill: color-mix(in srgb, var(--mark) 18%, var(--paper));
  transition: fill 500ms var(--settle);
}

.sf-live .edge {
  fill: light-dark(color-mix(in srgb, var(--mark) 28%, var(--paper)), color-mix(in srgb, var(--mark) 38%, var(--paper)));
}

.face {
  fill: var(--mark-rest);
  transition: fill 500ms var(--settle);
}

.sf-live .face {
  fill: var(--mark-lit);
}

.tick {
  fill: #FFF;
}

</style>
