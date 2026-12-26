<script setup lang="ts">
import { data as statistics } from "virtual:statistics";
import { data as featureCount } from "../features/featureCount.data";
import HomePageCtaButton from "./HomePageCtaButton.vue";

/* The hero reads from the left edge, the edge the quick start window and its code start from. The title splits by
   meaning, "Code-first / PDF library for C#"; the numbers are a 2 × 2 sheet of facts beside the text, with a hairline
   over each, like the totals of an invoice. */
</script>

<template>
  <div class="hero">
    <section class="content">
      <div class="text">
        <h1><span class="no-break title-first">Code-first</span> PDF library for C#</h1>

        <p class="lead">
          Confidently generate documents with reviewable code, <span class="no-break">hot-reload</span> preview and your favorite AI coding agents.
        </p>

        <div class="actions">
          <HomePageCtaButton
              primary
              icon="book"
              title="Get started in 15 minutes"
              href="/getting-started.html" />

          <HomePageCtaButton
              icon="layouts"
              :title="`Explore ${featureCount}+ features`"
              href="/features-overview.html" />
        </div>
      </div>

      <ul class="facts">
        <li v-for="statistic in statistics" :key="statistic.label">
          <a :href="statistic.link" :target="statistic.link.startsWith('http') ? '_blank' : undefined" class="fact">
            <!-- the space parts the two where the text is read without the styles -->
            <span class="value">{{ statistic.value }}</span>{{ " " }}<span class="label">{{ statistic.label }}</span>
          </a>
        </li>
      </ul>
    </section>
  </div>
</template>


<style scoped>

/* Layout: seven columns of text, five of facts, their bottoms aligned, so the facts end level with the buttons */

.hero {
  --hero-title-size: clamp(2.75rem, 1.5rem + 4.2vw, 4.5rem);
  --focus-ring: 2px solid #FFF; /* the pages' blue ring does not show on the band */
}

/* dark: the band's light rises from behind the quick start, which begins at the hero's bottom edge: a pale core and
   a royal blue around it, both on the bell curve. The layer reaches from the top of the page to 480px under the hero,
   behind everything on the page and over its canvas. */
html.dark .hero {
  --horizon-core: oklch(0.84 0.1 230 / 0.13);
  --horizon-blue: oklch(0.62 0.19 256 / 0.23);

  position: relative;
}

html.dark .hero::after {
  content: "";
  position: absolute;
  inset: calc(-1 * var(--vp-nav-height)) 0 -480px;
  z-index: -1;
  pointer-events: none;
  background-image:
      radial-gradient(ellipse 38% 170px at 50% calc(100% - 464px),
          var(--horizon-core), color-mix(in oklab, var(--horizon-core) 88%, transparent) 20%,
          color-mix(in oklab, var(--horizon-core) 59%, transparent) 40%, color-mix(in oklab, var(--horizon-core) 26.5%, transparent) 60%,
          color-mix(in oklab, var(--horizon-core) 5.3%, transparent) 80%, transparent),
      radial-gradient(ellipse 68% 380px at 50% calc(100% - 446px),
          var(--horizon-blue), color-mix(in oklab, var(--horizon-blue) 88%, transparent) 20%,
          color-mix(in oklab, var(--horizon-blue) 59%, transparent) 40%, color-mix(in oklab, var(--horizon-blue) 26.5%, transparent) 60%,
          color-mix(in oklab, var(--horizon-blue) 5.3%, transparent) 80%, transparent);
}

.content {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  column-gap: 64px;
  align-items: end;
  padding-block: 56px 72px;
}


/* Title: two lines, the angle, then the category. −0.035em at its 72px; 1.125 between the lines (81px), so the
   descender of "first" and the capitals under it keep apart. The words get back a little of the space the tracking
   takes from them (+0.075em), so they do not crowd, nor float. */

h1 {
  margin: 0;
  font-size: var(--hero-title-size);
  font-weight: 650;
  line-height: 1.125;
  letter-spacing: -0.035em;
  word-spacing: 0.075em;
  text-wrap: balance;
  color: #FFF; /* on the homepage's band, in both themes (CustomPages.css) */
  text-shadow: var(--band-text-shadow);
}

.title-first {
  display: block;
}


/* Lead: 28px from 1280px up, at a leading of 1.45, balanced in the column's full width so the two lines break after
   "code," and "hot-reload preview" stays together */

.lead {
  margin: 36px 0 0;
  font-size: clamp(1.125rem, 0.15rem + 2vw, 1.75rem);
  line-height: 1.45;
  font-weight: 400;
  letter-spacing: -0.01em; /* under the title's tight letters, untracked text at this size looks loose */
  text-wrap: balance;
  color: var(--band-ink-2);
  text-shadow: var(--band-text-shadow);
}

/* light: a regular weight reads thin on the brighter band, so the lead is half a step up */
html:not(.dark) .lead {
  font-weight: 450;
}

.no-break {
  white-space: nowrap;
}


/* Buttons: the shared button at 52px, the label a step smaller, the icon as tall as its line, the corners rounder in
   proportion. Its own hover, halo and press are untouched. */

.actions {
  --radius-button: 16px;

  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 40px;
}

.actions :deep(.cta-button) {
  gap: 10px;
  padding: 12px 26px 12px 20px;
  font-size: 1.0625rem;
  line-height: 1.75rem;
}

.actions :deep(.cta-icon) {
  width: 28px;
  height: 28px;
  margin-block: 0;
}


/* Facts: a hairline over each, the value large and the label under it. A compact sheet, 30rem wide at the column's
   right edge, so the text keeps the weight of the hero */

.facts {
  --rule: rgba(255, 255, 255, 0.22);

  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px 32px;
  justify-self: end;
  width: min(100%, 30rem);
  margin: 0;
  padding: 0;
  list-style: none;
}

html:not(.dark) .facts {
  --rule: rgba(255, 255, 255, 0.28);
}

.facts li {
  margin: 0;
}

/* each fact is a link whose parts set their own colours, so the global link hover never reaches them */
.fact {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 16px;
  border-top: 1px solid var(--rule);
  text-decoration: none;
}

/* dark: the rule is the band's own pale blue, not a grey line on it, and it runs out towards the right, as a line
   catching the light does */
html.dark .fact {
  border-image: linear-gradient(to right, rgba(150, 200, 255, 0.5), rgba(150, 200, 255, 0.1)) 1;
}

.fact:focus-visible {
  outline: var(--focus-ring);
  outline-offset: 6px;
  border-radius: 2px;
}

.value {
  font-size: 2rem;
  line-height: 1;
  font-weight: 600;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
  color: #FFF;
  text-shadow: var(--band-text-shadow);
  transition: transform 0.2s ease;
  transform-origin: left bottom;
}

.label {
  font-size: 1rem;
  line-height: 1.5rem;
  color: var(--band-ink-2);
  text-shadow: var(--band-text-shadow);
}

/* light: regular text looks thinner on the brighter band, so the facts are half a weight step up */
html:not(.dark) .value {
  font-weight: 650;
}

html:not(.dark) .label {
  font-weight: 500;
}

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .fact:hover .value {
    transform: scale(1.06);
  }
}


/* the narrowest two columns: a step smaller, the buttons still stand side by side and each label keeps to one line */
@media screen and (min-width: 1024px) and (max-width: 1111px) {
  .actions {
    gap: 12px;
  }

  .actions :deep(.cta-button) {
    gap: 8px;
    padding-inline: 16px 20px;
    font-size: 1rem;
  }

  .facts {
    column-gap: 24px;
  }

  .label {
    font-size: 0.9375rem;
  }
}


/* One column from 1024px down: the facts go under the buttons, four across while they fit */

@media screen and (max-width: 1023px) {
  .content {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 56px;
  }

  .facts {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 24px;
    justify-self: stretch;
    width: auto;
  }

  .value {
    font-size: 1.75rem;
  }
}

/* four across in less room: a smaller label keeps to one line */
@media screen and (max-width: 860px) {
  .facts {
    column-gap: 16px;
  }

  .label {
    font-size: 0.875rem;
    line-height: 1.25rem;
  }
}

/* phones: the buttons stack, as wide as the longer label allows, and the facts go two by two */
@media screen and (max-width: 719px) {
  .content {
    row-gap: 48px;
    padding-block: 40px 48px;
  }

  .lead {
    margin-top: 24px;
  }

  .actions {
    flex-direction: column;
    align-items: stretch;
    max-width: 22rem;
    margin-top: 32px;
  }

  .actions :deep(.cta-button) {
    padding-inline: 20px;
  }

  .facts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 24px;
  }
}

/* the narrowest phones: the labels a step smaller and the padding tighter, so "Get started in 15 minutes" keeps to
   one line */
@media screen and (max-width: 374px) {
  .actions :deep(.cta-button) {
    padding-inline: 16px;
    font-size: 1rem;
  }
}

</style>
