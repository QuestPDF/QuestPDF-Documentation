<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { observeOnScreen, reducedMotion } from "../homepage/motion";

/* The tutorial's finished invoice, its first page in front of its last. Once, when the reader gets here, the two pages
   slide out of one pile. Without script or with reduced motion they lie open. */
defineProps<{ first: string; last: string }>();

const root = ref<HTMLElement>();
const state = ref<"" | "waiting" | "opening">("");
let observer: IntersectionObserver | undefined;

onMounted(() => {
  if (reducedMotion())
    return;

  state.value = "waiting";
  observer = observeOnScreen(root.value!, onScreen => {
    if (!onScreen)
      return;

    state.value = "opening";
    observer!.disconnect();
  });
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div ref="root" class="invoice-pages" :class="state" aria-hidden="true">
    <div class="page is-last">
      <img :src="last" width="1190" height="1684" alt="" loading="lazy" decoding="async">
    </div>
    <div class="page is-first">
      <img :src="first" width="1190" height="1684" alt="" loading="lazy" decoding="async">
    </div>
  </div>
</template>

<style scoped>
.invoice-pages {
  --navy: rgba(5, 25, 80, 0.45);
  --settle: cubic-bezier(0.4, 0, 0.2, 1); /* a soft start too: the pile is seen before it opens */
  position: relative;
  container-type: inline-size;
}

html.dark .invoice-pages {
  --navy: rgba(2, 10, 40, 0.6);
}

.page {
  position: absolute;
  width: var(--page-width, 44cqw);
  border-radius: 4px;
  box-shadow:
      0 2px 4px color-mix(in srgb, var(--navy) 40%, transparent),
      0 24px 48px -12px var(--navy);
}

.page img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: inherit;
}

html.dark .page {
  filter: brightness(0.94);
}

.is-first {
  left: var(--first-left, 9cqw);
  top: var(--first-top, 13%);
  rotate: -4deg;
}

.is-last {
  right: var(--last-right, 2cqw);
  bottom: var(--last-bottom, 7%);
  rotate: 4deg;
}

/* the opening: until the reader gets here the pages lie in one pile, the animation held on its first frame; then they
   slide apart */
:is(.waiting, .opening) .is-first {
  animation: open-first 600ms var(--settle) backwards;
}

:is(.waiting, .opening) .is-last {
  animation: open-last 600ms var(--settle) backwards;
}

.waiting .page {
  animation-play-state: paused;
}

@keyframes open-first {
  from { translate: 14cqw 24px; rotate: 0deg; }
}

@keyframes open-last {
  from { translate: -14cqw 24px; rotate: 0deg; }
}
</style>
