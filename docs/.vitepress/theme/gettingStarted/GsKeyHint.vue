<script setup lang="ts">
/* PROTOTYPE: how to move, said once before the first step instead of on every step: one quiet line with the keys as
   small outlined keycaps. `pages` adds ← → for steps with several pages. Hidden on a narrow screen, where the steps
   are a plain page of text. */
defineProps<{ pages?: boolean }>();
</script>

<template>
  <p class="gs-key-hint">
    <kbd>↑</kbd><kbd>↓</kbd> steps
    <template v-if="pages"><span class="sep">·</span> <kbd>←</kbd><kbd>→</kbd> pages</template>
    <span class="sep">·</span> or just scroll
  </p>
</template>

<style scoped>
.gs-key-hint {
  margin: 0 0 8px;
  text-align: center;
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
}

kbd {
  display: inline-grid;
  place-items: center;
  min-width: 22px;
  height: 22px;
  margin-right: 3px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 5px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.75rem;
  color: var(--vp-c-text-2);
}

.sep {
  margin: 0 6px;
}

@media (max-width: 959px) {
  .gs-key-hint {
    display: none;
  }
}
</style>
