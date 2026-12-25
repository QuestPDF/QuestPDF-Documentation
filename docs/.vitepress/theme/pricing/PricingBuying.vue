<script setup lang="ts">
import { quoteMail } from "../contactMails";
import { resellers } from "./resellers";
import { useFigure } from "../homepage/figures/figure";

/* The quote, drawn as the homepage's figures are: ink bars on a lit sheet, the line's price the one accent. On hover
   the sheet rises and straightens a little about its hidden bottom, while the price lights up: one move. */
const { root: figure, live } = useFigure();

/* The sheet is drawn in units that the card sizes (--unit), not scaled, so every part lands on whole pixels and its
   edges, corners and shadows are the homepage figures' own. */
const unit = (n: number) => `round(${n} * var(--unit), 1px)`;
const box = (x: number, y: number, width: number, height: number) =>
    ({ left: unit(x), top: unit(y), width: unit(width), height: unit(height) });
</script>

<template>
  <article class="content">
    <h2 class="section-title">Buying Through Procurement</h2>

    <div class="panel routes">
      <section class="panel-cell quote-card">
        <div class="layout">
          <div class="text">
            <h3 class="card-title">Need a Formal Quote?</h3>
            <p class="card-description">Get a formal quote your procurement team can approve, then pay by invoice with your purchase order number on it.</p>
            <a class="action" :href="quoteMail">Request a Quote</a>
          </div>

          <div ref="figure" class="sf figure" :class="{ 'sf-live': live }" aria-hidden="true">
            <!-- long enough to run out of the card at every width -->
            <div class="pose">
              <div class="sf-lit-sheet sheet">
                <span class="sf-bar strong" :style="box(24, 26, 72, 9)" />
                <span class="sf-bar" :style="box(24, 43, 48, 5)" />
                <span class="sf-bar strong" :style="box(172, 27, 44, 7)" />

                <span class="sf-bar strong" :style="box(24, 84, 34, 5)" />
                <span class="sf-bar" :style="box(24, 98, 124, 5)" />
                <span class="sf-bar" :style="box(24, 110, 96, 5)" />

                <div class="item" :style="box(12, 140, 216, 46)">
                  <span class="sf-bar strong" :style="box(12, 13, 92, 7)" />
                  <span class="sf-bar" :style="box(12, 28, 120, 5)" />
                  <span class="sf-accent sf-waits price" :style="box(160, 13, 44, 20)" />
                </div>

                <template v-for="(widths, index) of [[104, 72], [112, 64]]" :key="index">
                  <span class="sf-bar strong" :style="box(24, 218 + index * 62, 34, 5)" />
                  <span class="sf-bar" :style="box(24, 232 + index * 62, widths[0], 5)" />
                  <span class="sf-bar" :style="box(24, 244 + index * 62, widths[1], 5)" />
                </template>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="panel-cell reseller-card">
        <h3 class="card-title">Purchasing via a Software Reseller?</h3>
        <p class="card-description">Licenses can be ordered through any software reseller. No partner agreement is required, and the license is issued to your company.</p>

        <div class="resellers">
          <a v-for="reseller of resellers" :key="reseller.name" :href="reseller.link" target="_blank">
            <img :src="'/license/resellers/' + reseller.src" :alt="reseller.name"
                 :style="{ '--size': reseller.size, '--shift': reseller.shift }" />
          </a>
        </div>
      </section>
    </div>
  </article>
</template>

<style scoped>

/* the size, weight and tracking are the shared h2's, as the homepage's section titles */
.section-title {
  margin: 0 0 var(--title-below);
  text-align: center;
}


/* One panel holds both routes, side by side with a divider between them, or stacked on narrower screens. */
.routes {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  width: 100%;
  margin: 0 auto;
  padding: 0;
  overflow: clip;
}

.reseller-card {
  border-left: 1px solid var(--vp-c-divider);
}

@media screen and (max-width: 1240px) {
  .routes {
    grid-template-columns: minmax(0, 1fr);
    max-width: 1040px;
  }

  .reseller-card {
    border-left: none;
    border-top: 1px solid var(--vp-c-divider);
  }
}

.action {
  margin-top: auto;
}


/* Quote card: the sheet starts under the title's line and runs out of the card's bottom edge, which crops it */

.quote-card {
  container-type: inline-size;
  overflow: clip;
}

/* the sizes live on the layout, not on the card: a container query can restyle only what is inside the container */
.layout {
  --figure: 168px;

  display: grid;
  grid-template-columns: minmax(0, 1fr) var(--figure);
  gap: 32px;
  height: 100%;
}

.text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.text .card-description {
  margin-bottom: var(--actions-gap);
}

/* the sheet reaches into the card's padding, keeping 32px from the card's edge; on narrow cards, whose padding is
   thinner, it stays in the column. Its place and lean are on the pose, so the hover can turn it about another point. */
.pose {
  --unit: 0.75px; /* the sheet is 240 by 380 units */

  position: absolute;
  top: 88px;
  right: min(0px, 32px - var(--panel-padding-x));
  width: round(240 * var(--unit), 1px);
  height: round(380 * var(--unit), 1px);
  transform: rotate(4deg);
  transform-origin: top right;
}

.sheet {
  inset: 0;
  transform-origin: 70% 100%; /* its bottom, under the card's edge: the sheet rises out of the card */
  transition: translate 500ms var(--settle), rotate 500ms var(--settle);
}

.sf-live .sheet {
  translate: 0 -6px;
  rotate: -1deg;
}

/* the line the quote is for */
.item {
  position: absolute;
  border-radius: 8px;
  background-color: var(--ink-wash);
}

.price {
  position: absolute;
  border-radius: 5px;
}

/* no room for the whole sheet: it runs off the corner, so the title keeps its line. The width is the card's content
   box, which is what a container query measures. */
@container (max-width: 540px) {
  .layout {
    --figure: 160px;
  }

  .pose {
    --unit: 0.825px;

    top: 44px;
    right: auto;
    left: 0;
    transform-origin: top left;
  }
}

/* a phone: the sheet under the text */
@container (max-width: 420px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: 1fr auto;
    gap: 28px;
  }

  .figure {
    height: 96px;
  }

  .pose {
    top: 0;
    transform: rotate(3deg);
  }
}


/* Reseller card */

.reseller-card {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
}

.reseller-card .card-description {
  margin-bottom: 32px;
}

/* The row is as tall as a button and sits at the card's bottom, so the logos share a line with Request a Quote in the
   card beside it; the taller logos overflow the row evenly. The padding around each logo is its click area, and the
   negative margin puts the logos back on the card's edges. 387 is the width of the four logos at 1x and 108px keeps
   at least 36px between them, so in a narrower card they shrink instead of wrapping. */
.resellers {
  --inset: 0px;
  --unit: clamp(0.9px, calc((100cqw - 108px - var(--inset)) / 387), 1px);

  display: flex;
  flex-wrap: wrap;
  align-items: center;
  align-content: center;
  justify-content: space-between;
  gap: 4px;
  height: 40px;
  margin: auto calc(var(--inset) - 14px) 0 -14px;
}

/* beside the quote card, the last logo stops short of the card's edge, nearer to where the text ends */
@media screen and (min-width: 1400px) {
  .resellers {
    --inset: 24px;
  }
}

.resellers a {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  padding: 12px 14px;
}

/* the files are a mid grey (#888); the filter brings them close to the tone of the text in each theme */
.resellers img {
  display: block;
  height: calc(var(--size) * var(--unit));
  max-width: 100%;
  object-fit: contain;
  translate: 0 calc(var(--shift) * var(--unit));
  filter: brightness(0.9);
  transition: filter 0.2s ease-in-out, transform 0.2s ease-in-out;
}

html.dark .resellers img {
  filter: brightness(1.1);
}

@media (hover: hover) {
  .resellers a:hover img {
    filter: brightness(0.5);
    transform: scale(1.08);
  }

  html.dark .resellers a:hover img {
    filter: brightness(1.6);
  }
}

/* too narrow for one row: two logos to a line, in columns. 232 is the width of the two columns at 1x, so on the
   narrowest phones the logos shrink a little instead of leaving the card. */
@container (max-width: 449px) {
  .resellers {
    --unit: clamp(0.72px, calc((100cqw - 40px) / 232), 0.9px);

    display: grid;
    grid-template-columns: repeat(2, max-content);
    justify-content: start;
    justify-items: start;
    gap: 4px 12px;
    height: auto;
    margin-block: -12px;
  }
}

</style>
