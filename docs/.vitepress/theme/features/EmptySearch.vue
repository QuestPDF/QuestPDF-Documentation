<script setup lang="ts">
/* What the page says when the filter leaves nothing: the way back to the whole list, then the two places where a
   missing feature may be, the roadmap and a question to the team. The count beside the field ("0 matches") is what a
   screen reader announces; this block is read on from there. */
defineProps<{ query: string }>();
defineEmits<{ clear: [] }>();
</script>

<template>
  <div class="empty-search">
    <p class="verdict">Nothing in the feature list matches “{{ query }}”.</p>
    <p class="advice">It may be listed under another name, or it may not be part of the library. What is planned is on the roadmap.</p>

    <div class="actions">
      <button type="button" class="action primary" @click="$emit('clear')">See all features</button>
      <a class="action" href="/roadmap.html">See the roadmap</a>
      <a class="action" href="https://github.com/QuestPDF/QuestPDF/issues" target="_blank">Ask on GitHub</a>
    </div>
  </div>
</template>

<style scoped>
.custom-page .verdict {
  margin: 0;
  font-size: var(--text-lead);
  line-height: var(--leading-lead);
  font-weight: 600;
  overflow-wrap: anywhere; /* a long word typed into the field */
  color: var(--vp-c-text-1);
}

.custom-page .advice {
  margin: 8px 0 0;
  max-width: var(--measure);
  line-height: var(--leading-prose);
  text-wrap: pretty;
  color: var(--vp-c-text-2);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}

/* The second and third buttons stand on the page's canvas here, not on a card. The button's usual fill
   (--surface-inner) is made for a white card and in light is nearly the canvas's own tone, so on this page they take
   the card's white, a firmer edge and a small lift. Dark keeps the button's own fill, which stands out from the
   canvas as it is. */
html:not(.dark) .action:not(.primary) {
  background-color: var(--surface);
  box-shadow:
      inset 0 0 0 1px color-mix(in srgb, var(--vp-c-text-1) 20%, transparent),
      0 1px 2px rgba(16, 24, 40, 0.08);
}

html:not(.dark) .action:not(.primary):hover {
  background-color: var(--surface);
  box-shadow:
      inset 0 0 0 1px color-mix(in srgb, var(--vp-c-text-1) 32%, transparent),
      0 4px 12px -4px rgba(16, 24, 40, 0.18);
}
</style>
