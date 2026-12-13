<script setup lang="ts">
import { faCheck } from "@fortawesome/pro-solid-svg-icons";

/* The seal: a scalloped badge with a check, drawn in a 100-unit box. */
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
    <path class="edge" :d="rosette" />
    <circle class="face" cx="50" cy="50" r="34" />

    <svg x="35" y="35" width="30" height="30" :viewBox="`0 0 ${checkWidth} ${checkHeight}`">
      <path class="tick" :d="checkPath as string" />
    </svg>
  </svg>
</template>

<style scoped>

.seal-mark {
  display: block;
  overflow: visible;
  filter: drop-shadow(0 3px 5px color-mix(in srgb, var(--mark) 26%, transparent));
}

.edge {
  fill: color-mix(in srgb, var(--mark) 26%, var(--paper));
}

.face {
  fill: var(--mark);
}

.tick {
  fill: #FFF;
}

</style>
