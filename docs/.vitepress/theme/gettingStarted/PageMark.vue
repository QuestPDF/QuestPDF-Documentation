<script setup lang="ts">
import type { Mark } from "./steps.data";

/* What a step changed on a page, drawn over the page's image: a blue frame, or numbered rings. */
defineProps<{ mark: Mark }>();
</script>

<template>
  <span v-if="mark.badges" class="badges" aria-hidden="true">
    <span v-for="badge of mark.badges" :key="badge.label" class="badge"
          :style="{ left: `${badge.x * 100}%`, top: `${badge.y * 100}%` }">{{ badge.label }}</span>
  </span>
  <span v-else class="mark" aria-hidden="true"
        :style="{ left: `${mark.x! * 100}%`, top: `${mark.y! * 100}%`, width: `${mark.w! * 100}%`, height: `${mark.h! * 100}%` }"></span>
</template>

<style scoped>
/* the box is the element's own area on the page: the frame lies just outside it, so it covers none of the element */
.mark {
  position: absolute;
  z-index: 1;
  border-radius: 4px;
  box-shadow: 0 0 0 2px #1976D2, 0 0 0 6px color-mix(in srgb, #1976D2 16%, transparent);
  pointer-events: none;
}

.badges {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  container-type: inline-size;
}

.badge {
  position: absolute;
  display: grid;
  place-items: center;
  width: clamp(22px, 9cqw, 44px);
  aspect-ratio: 1;
  translate: -50% -50%;
  border: 1.5px solid #1976D2;
  border-radius: 50%;
  font-size: clamp(0.75rem, 4.2cqw, 1.125rem);
  font-weight: 700;
  line-height: 1;
  color: #1976D2;
  background-color: rgba(255, 255, 255, 0.9);
  box-shadow: 0 0 0 4px color-mix(in srgb, #1976D2 14%, transparent);
}
</style>
