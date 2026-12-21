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
   firmer shadow and its icon makes one move; in the dark theme the primary also gives off a soft blue glow. */

.cta-button {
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
  transition: transform 0.25s ease, box-shadow 0.35s ease, background-color 0.25s ease; /* slower than .action's 0.15s; the
     shadow as slow as the lift layer's fade, so the halo and the shadow outside it go together */
}

/* The primary shows a halo on hover. The halo is the first shadow, clear at rest, and the hover keeps every shadow
   with a clear colour, so leaving the button plays the same path back. The lift shadow is set at rest, not on hover,
   so it does not swap while it fades. */
.cta-button.primary {
  --halo: 5px;
}

/* on the homepage's band (CustomPages.css), in both themes: the primary is white, its label the band's blue, and the
   secondary a translucent white; the shadows are in the band's deep navy. The selectors name the theme either way, to
   outweigh .action's own dark rules. */
html:is(.dark, :not(.dark)) .cta-button.primary {
  --lift-shadow: 0 10px 24px -8px rgba(5, 25, 80, 0.55), 0 18px 32px -12px rgba(5, 25, 80, 0.7);

  background-color: #FFF;
  color: var(--band-mid);
  box-shadow:
      0 0 0 var(--halo) rgba(255, 255, 255, 0),
      0 1px 2px rgba(5, 25, 80, 0.2),
      0 8px 20px -8px rgba(5, 25, 80, 0.45);
}

html:is(.dark, :not(.dark)) .cta-button:not(.primary) {
  --lift-shadow: 0 12px 24px -10px rgba(5, 25, 80, 0.4);

  background-color: rgba(255, 255, 255, 0.14);
  color: #FFF;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.32);
}

/* dark: both a step quieter on the darker band */
html.dark .cta-button.primary {
  /* the lift shadow plus a soft blue-white glow, so on hover the button lights the night band round it; the glow is
     last, so it paints under the navy shadow */
  --lift-shadow:
      0 10px 24px -8px rgba(5, 25, 80, 0.55),
      0 18px 32px -12px rgba(5, 25, 80, 0.7),
      0 0 28px 2px rgba(160, 195, 255, 0.35),
      0 0 64px 8px rgba(110, 160, 255, 0.22);

  background-color: #F6F8FF;
  /* an ink blue: the night band's own blue is nearly black on white, and the light theme's mid blue looks thin and
     glows on a white button once the page around it is dark */
  color: #123E92;
}

html.dark .cta-button:not(.primary) {
  background-color: rgba(255, 255, 255, 0.1);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.24);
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
  transition: opacity 0.35s ease;
}

/* primary: the shadow layer is the size of the hover halo, so the translucent halo sits on the page and the shadow falls
   below it (a box-shadow never paints inside its own box) */
.cta-button.primary::before {
  inset: calc(-1 * var(--halo));
  border-radius: calc(var(--radius-button) + var(--halo));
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

  /* the primary keeps its fill, a soft white halo opens round it and the lift shadow sinks deeper; the secondary
     turns a little more opaque */
  html:is(.dark, :not(.dark)) .cta-button.primary:is(:hover, :focus-visible) {
    background-color: #FFF; /* named here too: .action's own hover would turn a filled button blue */
    box-shadow:
        0 0 0 var(--halo) rgba(255, 255, 255, 0.28),
        0 1px 2px rgba(5, 25, 80, 0),
        0 8px 20px -8px rgba(5, 25, 80, 0);
  }

  /* dark: a 28% white halo on the night band reads as a muddy grey-blue, so here it is a firmer, cleaner white */
  html.dark .cta-button.primary:is(:hover, :focus-visible) {
    background-color: #F6F8FF;
    box-shadow:
        0 0 0 var(--halo) rgba(255, 255, 255, 0.55),
        0 1px 2px rgba(5, 25, 80, 0),
        0 8px 20px -8px rgba(5, 25, 80, 0);
  }

  html:is(.dark, :not(.dark)) .cta-button:not(.primary):hover {
    background-color: rgba(255, 255, 255, 0.22);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.45);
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
