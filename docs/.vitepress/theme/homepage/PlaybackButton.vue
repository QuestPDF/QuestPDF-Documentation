<script setup lang="ts">
import { faPause, faPlay } from "@fortawesome/pro-solid-svg-icons";
import Icon from "../Icon.vue";

/* Stops and starts a visual that plays by itself (the quick start, the Companion App's film): anything that moves for
   more than five seconds needs a way to stop it (WCAG 2.2.2). It lies in the visual's bottom right corner, or as far
   from it as --playback-right and --playback-bottom say. */
const playing = defineModel<boolean>({ required: true });

defineProps<{ subject: string }>();
</script>

<template>
  <button type="button" class="playback" :aria-label="`${playing ? 'Pause' : 'Play'} ${subject}`" @click="playing = !playing">
    <Icon :icon="playing ? faPause : faPlay" />
  </button>
</template>

<style scoped>

/* one dark glass in both themes, as what plays under it is white in one place and near black in another */
.playback {
  position: absolute;
  right: var(--playback-right, 16px);
  bottom: var(--playback-bottom, 16px);
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: rgba(20, 30, 45, 0.66);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.16);
  color: #FFF;
  font-size: 0.875rem;
  transition: background-color 0.15s ease;
}

/* 44px to the finger */
.playback::after {
  content: "";
  position: absolute;
  inset: -4px;
  border-radius: inherit;
}

/* a white ring inside a dark one, so that either shows on whatever is under them */
.playback:focus-visible {
  outline: 2px solid #FFF;
  outline-offset: 0;
  box-shadow: 0 0 0 4px rgb(20, 30, 45);
}

@media (hover: hover) {
  .playback:hover {
    background-color: rgba(20, 30, 45, 0.86);
  }
}

@media screen and (max-width: 600px) {
  .playback {
    right: var(--playback-right, 8px);
    bottom: var(--playback-bottom, 8px);
    width: 28px;
    height: 28px;
    font-size: 0.6875rem;
  }

  .playback::after {
    inset: -8px;
  }
}

</style>
