<script setup lang="ts">
import HomePageCtaIcon, { type CtaIconName } from "./HomePageCtaIcon.vue";

defineProps<{
  title: string;
  href: string;
  icon: CtaIconName;
  primary?: boolean;
}>();
</script>

<template>
  <a class="action cta-button" :class="{ primary }" :href="href">
    <HomePageCtaIcon :name="icon" />
    <span>{{ title }}</span>
  </a>
</template>

<style scoped>

/* The shared button at the hero's size: its colours and press come from .action. On hover the button lifts on a
   firmer shadow and its icon makes one move; no light. */

.cta-button {
  --lift-shadow: 0 10px 20px -8px rgba(16, 24, 40, 0.28);

  position: relative;
  isolation: isolate; /* keeps the shadow layer (z-index: -1) behind the label */
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  border-radius: var(--radius-button);
  padding: 16px 32px 16px 26px; /* less on the icon's side, as the glyph carries its own air */
  font-size: 1.125rem;
  line-height: 1.75rem;
}

html.dark .cta-button {
  --lift-shadow: 0 12px 24px -8px rgba(0, 0, 0, 0.7);
}

.cta-button.primary {
  --lift-shadow: 0 12px 24px -10px color-mix(in srgb, var(--action) 80%, transparent);
}

html.dark .cta-button.primary {
  --lift-shadow: 0 8px 28px -8px color-mix(in srgb, var(--action) 90%, transparent);
}

/* light theme: the shared grey fill hardly shows on the page canvas, so here the secondary button is white, with a firmer
   line and a small shadow */
html:not(.dark) .cta-button:not(.primary) {
  background-color: var(--surface);
  box-shadow:
      inset 0 0 0 1px color-mix(in srgb, var(--vp-c-text-1) 18%, transparent),
      0 1px 2px rgba(16, 24, 40, 0.06),
      0 6px 14px -8px rgba(16, 24, 40, 0.18);
}

/* the firmer shadow is its own layer, so it fades in instead of the button's shadow being redrawn */
.cta-button::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  box-shadow: var(--lift-shadow);
  opacity: 0;
  transition: opacity 0.25s ease;
}


/* Hover and keyboard focus. A tap leaves :hover stuck on touch screens, which would keep the button lifted. */

@media (hover: hover) {
  /* while lifted, the hit area reaches the lift's 2px below the button, so it still covers the spot the button rose
     from and a pointer at its bottom edge does not flip it between hovered and not. Only while hovered: at rest those
     2px would hover the button from below its edge, then leave the pointer outside once it rose. */
  .cta-button:hover::after {
    content: "";
    position: absolute;
    inset: 0 0 -2px;
  }

  .cta-button:is(:hover, :focus-visible) {
    transform: translateY(-2px);
  }

  .cta-button:is(:hover, :focus-visible)::before {
    opacity: 1;
  }

  /* light theme: the white fill takes a touch of grey and a darker line */
  html:not(.dark) .cta-button:not(.primary):hover {
    background-color: color-mix(in srgb, var(--surface), var(--vp-c-text-1) 4%);
    box-shadow:
        inset 0 0 0 1px color-mix(in srgb, var(--vp-c-text-1) 26%, transparent),
        0 1px 2px rgba(16, 24, 40, 0.06);
  }

  .cta-button:active {
    transform: none;
  }
}

/* stacked (HomePageHero.vue), the buttons are as wide as the column: less side padding keeps the longer label on one
   line at 360px */
@media screen and (max-width: 719px) {
  .cta-button {
    padding: 14px 24px 14px 20px;
  }
}

/* and a smaller label at 320px */
@media screen and (max-width: 359px) {
  .cta-button {
    padding-inline: 16px;
    font-size: 1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cta-button,
  .cta-button::before {
    transition: none;
  }

  .cta-button:is(:hover, :focus-visible) {
    transform: none;
  }
}

</style>
