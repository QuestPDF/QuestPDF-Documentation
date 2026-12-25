<script setup lang="ts">
import { faCheck } from "@fortawesome/pro-solid-svg-icons";
import { useFigure } from "./figure";

/* The seal: a scalloped badge with a check, drawn in a 100-unit box. Unlike the other figures it is always in colour:
   alone and grey it would read as not validated. On hover it straightens. */
const { root, live } = useFigure();

const LOBES = 10;

const lobe = (index: number) => {
  const angle = index * 2 * Math.PI / LOBES - Math.PI / 2;
  return `${(50 + 42 * Math.cos(angle)).toFixed(2)},${(50 + 42 * Math.sin(angle)).toFixed(2)}`;
};

const rosette = `M ${lobe(0)}${Array.from({ length: LOBES }, (_, index) => ` A 14.5,14.5 0 0 1 ${lobe(index + 1)}`).join("")} Z`;

const [checkWidth, checkHeight, , , checkPath] = faCheck.icon;
</script>

<template>
  <div ref="root" class="sf sf-live seal-figure" :class="{ straight: live }" aria-hidden="true">
    <svg class="badge" viewBox="0 0 100 100">
      <circle class="glow" cx="50" cy="50" r="46" />
      <path class="edge" :d="rosette" />
      <circle class="face" cx="50" cy="50" r="34" />

      <svg x="35" y="35" width="30" height="30" :viewBox="`0 0 ${checkWidth} ${checkHeight}`">
        <path class="tick" :d="checkPath as string" />
      </svg>
    </svg>
  </div>
</template>

<style scoped>

.seal-figure {
  width: 136px;
  height: 136px;
}

.badge {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  rotate: 8deg;
  transition: rotate 500ms var(--settle), scale 500ms var(--settle);
}

.straight .badge {
  rotate: 0deg;
  scale: 1.05;
}

/* dark mode only */
.glow {
  fill: light-dark(transparent, var(--mark));
  filter: blur(8px);
  opacity: 0.25;
}

/* the shadow is in the box's units */
.edge {
  fill: light-dark(color-mix(in srgb, var(--mark) 28%, var(--paper)), color-mix(in srgb, var(--mark) 38%, var(--paper)));
  filter: drop-shadow(0 2.2px 3.7px light-dark(rgba(16, 24, 40, 0.14), rgba(0, 0, 0, 0.3)));
}

.face {
  fill: var(--mark-lit);
}

.tick {
  fill: #FFF;
}

</style>
