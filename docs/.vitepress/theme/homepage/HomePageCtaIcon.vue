<script setup lang="ts">
export type CtaIconName = "book" | "layouts";

defineProps<{ name: CtaIconName }>();
</script>

<template>
  <!-- drawn on a 32px grid with a 2px line, so the edges fall on whole pixels -->
  <svg class="cta-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g v-if="name === 'book'">
      <path class="pages" d="M16 9C13 6.5 8.5 6 3 6.5v18c5.5-.5 10 .5 13 3c3-2.5 7.5-3.5 13-3v-18C23.5 6 19 6.5 16 9zM16 9v18.5" />
      <path class="lines left" stroke-width="1.5" d="M7 11.5c2 0 3.75.3 5.25 1M7 15.5c2 0 3.75.3 5.25 1M7 19.5c2 0 3.75.3 5.25 1" />
      <path class="lines right" stroke-width="1.5" d="M25 11.5c-2 0-3.75.3-5.25 1M25 15.5c-2 0-3.75.3-5.25 1M25 19.5c-2 0-3.75.3-5.25 1" />
      <path class="leaf" d="M16 9c1.5-3 4-5 7.5-6v17c-3.5 1-6 3.5-7.5 7.5z" />
    </g>

    <g v-else stroke="none" fill="currentColor">
      <rect class="block top-left" x="3" y="3" width="11" height="15" rx="3" />
      <rect class="block faint bottom-left" x="3" y="21" width="11" height="8" rx="3" />
      <rect class="block faint top-right" x="18" y="3" width="11" height="8" rx="3" />
      <rect class="block bottom-right" x="18" y="14" width="11" height="15" rx="3" />
    </g>
  </svg>
</template>

<style scoped>

.cta-icon {
  --ease: cubic-bezier(0.3, 0.7, 0.2, 1);

  display: block;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  margin-block: -2px; /* taller than the label's line; the button keeps its height */
  overflow: visible;
  stroke-width: 2;
}

.pages {
  fill: currentColor;
  fill-opacity: 0.16;
}

.lines {
  opacity: 0.5;
  transition: opacity 0.25s;
}

/* under the leaf until it turns */
.lines.right {
  opacity: 0;
}

.leaf {
  fill: currentColor;
  transform-origin: 16px 16px;
  transition: transform 0.5s var(--ease);
}

.block {
  transition: height 0.4s var(--ease), y 0.4s var(--ease);
}

.block.faint {
  opacity: 0.5;
}


/* One gesture while the link is hovered or focused: the book's leaf turns, the blocks trade heights. Touch screens
   keep :hover after a tap, so they stay on the resting pose. */

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  a:is(:hover, :focus-visible) .leaf {
    transform: scaleX(-1);
  }

  a:is(:hover, :focus-visible) .lines.left {
    opacity: 0;
  }

  a:is(:hover, :focus-visible) .lines.right {
    opacity: 0.5;
  }

  a:is(:hover, :focus-visible) .top-left {
    height: 8px;
  }

  a:is(:hover, :focus-visible) .bottom-left {
    height: 15px;
    y: 14px;
  }

  a:is(:hover, :focus-visible) .top-right {
    height: 15px;
  }

  a:is(:hover, :focus-visible) .bottom-right {
    height: 8px;
    y: 21px;
  }
}

</style>
