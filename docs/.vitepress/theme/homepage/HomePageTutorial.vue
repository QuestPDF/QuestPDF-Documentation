<script setup lang="ts">
import HomePageCtaButton from "./HomePageCtaButton.vue";

/* The page's last word: the getting started tutorial, on a piece of the hero's blue band. Its picture is the invoice the
   tutorial ends with (the pages of its last step), the first page in front of the last. While the button is hovered or
   focused, the pages open a little further. The tutorial ends on the same band (gettingStarted/FinishBand.vue): change
   the colours in both. */
const page = (index: number) => `/getting-started/steps/step-21-${index}.webp`;
</script>

<template>
  <div class="panel tutorial">
    <div class="text">
      <h3 class="title">Build your first invoice</h3>
      <p class="lead">Go from an empty project to a professional invoice. <br>Learn layouts, tables and styling along the way.</p>
      <HomePageCtaButton class="start" primary icon="book" title="Read the tutorial" href="/getting-started.html" />
    </div>

    <div class="stage" aria-hidden="true">
      <img class="page is-last" :src="page(2)" width="1190" height="1684" alt="" loading="lazy" decoding="async">
      <img class="page is-first" :src="page(0)" width="1190" height="1684" alt="" loading="lazy" decoding="async">
    </div>
  </div>
</template>

<style scoped>

/* the hero's band (CustomPages.css) in a panel: its blues a good deal lighter, a violet pool under the text and a cyan
   bloom behind the pages. The white text keeps its contrast on the lighter blue with a whiter lead and a heavier shadow
   than the band's. */
.tutorial {
  --from: #3464D0;
  --mid: #3A71DC; /* the lightest that carries the lead's white at 4.5:1 */
  --to: #5DAFFF;
  --violet: rgba(96, 64, 235, 0.5);
  --cyan: rgba(64, 210, 255, 0.55);
  --navy: rgba(5, 25, 80, 0.45); /* the pages' shadows */
  --band-ink-2: #FFF;
  --band-text-shadow: 0 1px 2px rgba(5, 25, 80, 0.45), 0 2px 16px rgba(5, 25, 80, 0.42);
  --surface-rim: linear-gradient(180deg, rgba(255, 255, 255, 0.28), rgba(255, 255, 255, 0.08) 50%);
  --focus-ring: 2px solid #FFF;

  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 5fr); /* the text's side holds the lead in two lines */
  align-items: center;
  min-height: clamp(360px, 31vw, 448px);
  padding: 0;
  overflow: clip;
  background-color: var(--mid);
  background-image:
      radial-gradient(ellipse 50% 90% at 4% 110%, var(--violet), transparent 70%),
      radial-gradient(ellipse 45% 90% at var(--bloom, 78% 0%), var(--cyan), transparent 70%),
      linear-gradient(var(--angle, 115deg), var(--from), var(--mid) 45%, var(--to));
  /* the shadow, and a faint glow in the panel's own colours: cyan off the bloom's corner, violet off the pool's */
  box-shadow:
      0 24px 48px -24px rgba(16, 60, 160, 0.5),
      24px -12px 88px -20px rgba(64, 170, 255, 0.1),
      -24px 20px 88px -20px rgba(96, 84, 235, 0.08);
}

/* dark: the band's blues at night, a deep navy as saturated as the hero's dark band (87%, HSV) and no more, but still
   the brightest thing on the page's lower half */
html.dark .tutorial {
  --from: #0A1D50;
  --mid: #0E2E6E;
  --to: #134F98;
  --violet: rgba(96, 64, 235, 0.42);
  --cyan: rgba(40, 170, 240, 0.4);
  --navy: rgba(2, 10, 40, 0.6);
  --band-ink-2: rgba(255, 255, 255, 0.86);
  --band-text-shadow: 0 1px 2px rgba(2, 10, 40, 0.45), 0 2px 14px rgba(2, 10, 40, 0.38);

  /* no shadow shows on the dark page, so the glow alone: the band lights the night round it */
  box-shadow:
      24px -12px 120px -16px rgba(40, 150, 240, 0.09),
      -24px 16px 120px -16px rgba(96, 74, 235, 0.09);
}

.text {
  padding: var(--panel-padding-y) 0 var(--panel-padding-y) var(--panel-padding-x);
}

/* between a card's title and the section's, which stands above the band */
.title {
  margin: 0;
  font-size: clamp(1.625rem, 23px + 0.75vw, 2rem);
  line-height: 1.25;
  font-weight: 700;
  letter-spacing: var(--tracking-display);
  color: #FFF;
  text-shadow: var(--band-text-shadow);
}

.lead {
  max-width: var(--measure);
  margin: var(--title-gap) 0 0;
  font-size: 1.25rem; /* a step above the cards' text */
  line-height: 2rem;
  font-weight: 450; /* a regular weight reads thin on the blue */
  text-wrap: balance;
  color: var(--band-ink-2);
  text-shadow: var(--band-text-shadow);
}

.start {
  width: fit-content;
  margin-top: var(--actions-gap);
  padding: 12px 26px 12px 20px;
  font-size: 1.0625rem;
}


/* The pages are sized by the stage (cqw). The panel's bottom edge cuts the first, its top edge the last, whose foot,
   with the total and the payment box, is the part to see. */

.stage {
  position: relative;
  align-self: stretch;
  container-type: inline-size;
}

.page {
  position: absolute;
  width: 44cqw;
  max-width: none;
  height: auto;
  border-radius: 4px;
  box-shadow:
      0 2px 4px color-mix(in srgb, var(--navy) 40%, transparent),
      0 24px 48px -12px var(--navy);
  transition: translate 500ms cubic-bezier(0.2, 0.7, 0.2, 1), rotate 500ms cubic-bezier(0.2, 0.7, 0.2, 1); /* as the figures' (figures/figure.css) */
}

.is-first {
  left: 11cqw;
  top: 15%;
  rotate: -4deg;
}

.is-last {
  right: 1cqw;
  bottom: 9%;
  rotate: 4deg;
}

/* the pages answer the button, not the panel: they open with its lift (HomePageCtaButton.vue), so never on touch, and
   not with reduced motion */
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .tutorial:has(.start:is(:hover, :focus-visible)) .is-first { translate: -6px -6px; rotate: -5deg; }
  .tutorial:has(.start:is(:hover, :focus-visible)) .is-last { translate: 6px 4px; rotate: 5deg; }
}

/* a white sheet is a step softer on a dark page */
html.dark .page {
  filter: brightness(0.94);
}

@media screen and (max-width: 960px) {
  .tutorial {
    /* the light parts go behind the pages, off the text */
    --bloom: 90% 75%;
    --angle: 165deg;

    grid-template-columns: minmax(0, 1fr);
    min-height: 0;
  }

  .text {
    padding: var(--panel-padding-y) var(--panel-padding-x) 0;
  }

  .stage {
    height: clamp(230px, 50vw, 400px);
    margin-top: 16px;
  }

  /* the text is above the pages here, so the last page starts under it: the bottom edge cuts both, and the sides their
     outer corners */
  .page {
    width: 57cqw;
  }

  .is-first {
    left: -3cqw;
  }

  .is-last {
    right: -3cqw;
    top: 8%;
    bottom: auto;
  }
}

/* where a sentence does not fit on one line, the two run on instead of each leaving a short line */
@media screen and (max-width: 559px), screen and (min-width: 961px) and (max-width: 1279px) {
  .lead br {
    display: none;
  }
}

/* a step smaller with the cards' text */
@media screen and (max-width: 768px) {
  .lead {
    font-size: var(--text-lead);
    line-height: var(--leading-lead);
  }
}

</style>
