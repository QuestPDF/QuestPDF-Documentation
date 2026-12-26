<script setup lang="ts">
import InvoicePages from "./InvoicePages.vue";

/* The celebration: the homepage's tutorial band (HomePageTutorial.vue), whose picture promised this invoice, now with
   the invoice built. The colours are that band's: change them in both. */
defineProps<{ pages: string[] }>();
</script>

<template>
  <div class="panel finish-band">
    <div class="text">
      <h2 id="finish-title" class="title">Your first invoice is ready</h2>
      <p class="lead">You went from an empty project to a professional PDF. <br>Use what you learned to build your own documents.</p>
      <div class="actions">
        <a class="action keep" href="/getting-started/invoice.pdf" download="invoice.pdf">Download the PDF</a>
        <a class="action see" href="https://github.com/QuestPDF/QuestPDF-ExampleInvoice" target="_blank" rel="noopener">Get the source code</a>
      </div>
    </div>

    <InvoicePages class="stage" :first="pages[0]" :last="pages[pages.length - 1]" />
  </div>
</template>

<style scoped>
.finish-band {
  --from: #3464D0;
  --mid: #3A71DC; /* the lightest that carries the lead's white at 4.5:1 */
  --to: #5DAFFF;
  --violet: rgba(96, 64, 235, 0.5);
  --cyan: rgba(64, 210, 255, 0.55);
  --band-ink-2: #FFF;
  --band-text-shadow: 0 1px 2px rgba(5, 25, 80, 0.45), 0 2px 16px rgba(5, 25, 80, 0.42);
  --surface-rim: linear-gradient(180deg, rgba(255, 255, 255, 0.28), rgba(255, 255, 255, 0.08) 50%);
  --focus-ring: 2px solid #FFF;

  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 5fr);
  align-items: center;
  min-height: clamp(360px, 31vw, 448px);
  padding: 0;
  overflow: clip;
  background-color: var(--mid);
  background-image:
      radial-gradient(ellipse 50% 90% at 4% 110%, var(--violet), transparent 70%),
      radial-gradient(ellipse 45% 90% at var(--bloom, 78% 0%), var(--cyan), transparent 70%),
      linear-gradient(var(--angle, 115deg), var(--from), var(--mid) 45%, var(--to));
  box-shadow:
      0 24px 48px -24px rgba(16, 60, 160, 0.5),
      24px -12px 88px -20px rgba(64, 170, 255, 0.1),
      -24px 20px 88px -20px rgba(96, 84, 235, 0.08);
}

html.dark .finish-band {
  --from: #0A1D50;
  --mid: #0E2E6E;
  --to: #134F98;
  --violet: rgba(96, 64, 235, 0.42);
  --cyan: rgba(40, 170, 240, 0.4);
  --band-ink-2: rgba(255, 255, 255, 0.86);
  --band-text-shadow: 0 1px 2px rgba(2, 10, 40, 0.45), 0 2px 14px rgba(2, 10, 40, 0.38);

  box-shadow:
      24px -12px 120px -16px rgba(40, 150, 240, 0.09),
      -24px 16px 120px -16px rgba(96, 74, 235, 0.09);
}

.text {
  padding: var(--panel-padding-y) 0 var(--panel-padding-y) var(--panel-padding-x);
}

.custom-page .title {
  margin: 0;
  font-size: clamp(1.875rem, 24px + 1vw, 2.5rem);
  line-height: 1.2;
  color: #FFF;
  text-shadow: var(--band-text-shadow);
}

.custom-page .lead {
  margin: var(--title-gap) 0 0;
  font-size: 1.25rem;
  line-height: 2rem;
  font-weight: 450;
  text-wrap: balance;
  color: var(--band-ink-2);
  text-shadow: var(--band-text-shadow);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: var(--actions-gap);
}

/* on the band the main button is white and the other a translucent white, as the hero's */
html:is(.dark, :not(.dark)) .action.keep {
  color: #1F56BE;
  background-color: #FFF;
  box-shadow: 0 1px 2px rgba(5, 25, 80, 0.2), 0 8px 20px -8px rgba(5, 25, 80, 0.45);
}

html:is(.dark, :not(.dark)) .action.see {
  color: #FFF;
  background-color: rgba(255, 255, 255, 0.14);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.32);
}

html:is(.dark, :not(.dark)) .action.see:hover {
  background-color: rgba(255, 255, 255, 0.22);
}

.stage {
  align-self: stretch;
}

@media screen and (max-width: 960px) {
  .finish-band {
    --bloom: 90% 75%;
    --angle: 165deg;

    grid-template-columns: minmax(0, 1fr);
  }

  .text {
    padding: var(--panel-padding-y) var(--panel-padding-x) 0;
  }

  /* tall enough for the last page down to its payment box */
  .stage {
    --page-width: 44cqw;
    --first-left: 6cqw;
    --last-right: 6cqw;
    --last-bottom: auto;

    height: 57vw;
    margin-top: 24px;
  }

  .stage :deep(.is-last) {
    top: 6%;
  }
}

/* phones: larger pages, their outer corners cut by the sides */
@media screen and (max-width: 559px) {
  .stage {
    --page-width: 54cqw;
    --first-left: -2cqw;
    --last-right: -2cqw;

    height: 64vw;
  }
}

/* where a sentence does not fit on one line, the two run on */
@media screen and (max-width: 559px), screen and (min-width: 961px) and (max-width: 1400px) {
  .lead br {
    display: none;
  }
}

@media screen and (max-width: 768px) {
  .custom-page .lead {
    font-size: var(--text-lead);
    line-height: var(--leading-lead);
  }
}
</style>
