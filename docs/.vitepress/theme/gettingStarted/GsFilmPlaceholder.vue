<script setup lang="ts">
import { faPlay } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";

/* PROTOTYPE: where the getting-started film will play, at the top of the page as on the Companion App page. The same
   frame as HomePageCompanionVideo (16:9, rounded, the same edge and shadow), with a quiet stand-in inside; swap it
   for the real video component once the film exists. */
</script>

<template>
  <div class="gs-film">
    <div class="frame">
      <div class="placeholder">
        <span class="play" aria-hidden="true"><Icon :icon="faPlay" /></span>
        <span class="label">Getting started video</span>
        <span class="note">Placeholder: the video goes here</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gs-film {
  max-width: 1120px;
  margin: 0 auto;
}

/* the frame as in HomePageCompanionVideo */
.frame {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 14px;
  background-color: var(--vp-c-bg);
  box-shadow:
      0 0 0 1px light-dark(color-mix(in srgb, var(--vp-c-text-1) 10%, transparent), rgba(255, 255, 255, 0.08)),
      0 16px 40px -16px light-dark(rgba(16, 24, 40, 0.22), rgba(0, 0, 0, 0.6));
}

/* as on the Companion App page: on the light theme the window floats, from a hairline to a far, soft shadow */
html:not(.dark) .frame {
  box-shadow:
      0 0 0 1px rgba(16, 24, 40, 0.08),
      0 1px 2px rgba(16, 24, 40, 0.06),
      0 4px 8px -2px rgba(16, 24, 40, 0.06),
      0 16px 32px -8px rgba(16, 24, 40, 0.12),
      0 48px 96px -24px rgba(50, 50, 93, 0.3);
}

.placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background:
      radial-gradient(ellipse at center, color-mix(in srgb, #1976D2 8%, transparent), transparent 70%),
      var(--vp-c-bg-soft);
}

/* the delicate ringed button of the rest of the site */
.play {
  display: grid;
  place-items: center;
  width: 72px;
  height: 72px;
  margin-bottom: 6px;
  padding-left: 4px;
  border: 1px solid color-mix(in srgb, #1976D2 55%, transparent);
  border-radius: 50%;
  font-size: 1.5rem;
  color: #1976D2;
  background-color: color-mix(in srgb, #1976D2 8%, transparent);
}

html.dark .play {
  border-color: color-mix(in srgb, #64B5F6 55%, transparent);
  color: #64B5F6;
}

.label {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.note {
  font-size: 0.875rem;
  color: var(--vp-c-text-3);
}
</style>
