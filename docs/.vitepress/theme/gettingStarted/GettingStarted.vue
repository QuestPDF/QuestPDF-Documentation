<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useDotWings } from "../dotWings";
import { data, type Listing, type Step } from "./steps.data";
import { useActiveIndex, usePageKeys, useStepScroll } from "./stepNavigation";
import NextSteps from "./NextSteps.vue";
import CodePane from "./CodePane.vue";
import PagePreview from "./PagePreview.vue";

/* The tutorial's points, numbered and anchored in this order: the setup (beside it, the finished invoice), then every
   step, with invoice.json as a point of its own before the step that loads it, and the licence after the first page
   is styled. Each point names the pages shown beside it. */
type Preview = Pick<Step, "pages" | "focusPage" | "marks">;
type Point = { title: string; preview: Preview; text?: string[]; file?: Step["file"]; outline?: string; whole?: string; code?: string; firstChange?: number; links?: { label: string; href: string }[] };

/* a copy of the last step's pages: the preview opens a point on its focus page only when it gets other pages */
const last = data.steps[data.steps.length - 1];
const finished: Preview = { pages: [...last.pages], focusPage: 0, marks: [] };
const still = (step: Step): Preview => ({ pages: step.pages, focusPage: -1, marks: [] });

/* the first step's code is the whole file already: no Expand */
const listing = (point: Listing, preview: Preview, first = false): Point =>
  ({ title: point.title, preview, outline: point.outlineHtml, whole: first ? undefined : point.wholeHtml, code: point.code, firstChange: point.firstChange });

const points: Point[] = [
  { title: data.setup.title, preview: finished, outline: data.setup.html, code: data.setup.code },
  ...data.steps.flatMap((step, index) => [
    ...step.file ? [{ title: "Add the invoice data", preview: still(step), file: step.file,
      text: ["So far, the invoice shows placeholders. To fill it with realistic content, save the sample data below as invoice.json, next to Program.cs. The next step loads it."] }] : [],
    listing(step, { pages: step.pages, focusPage: step.focusPage, marks: step.marks }, index === 0),
    ...step.title === "Position and style the text" ? [{
      ...listing(data.license, still(step)),
      text: [
        "QuestPDF is free for individuals, non-profits, open-source projects and companies with less than $1M in annual gross revenue. Larger companies need a paid license.",
        "Setting the license takes one line of code: there is no key to enter and no account to create. The Evaluation license is enough for this tutorial; before you go to production, change it to the one that applies to you."
      ],
      links: [{ label: "Compare Tiers", href: "/pricing" }, { label: "License FAQ", href: "/pricing#faq" }]
    }] : []
  ])
];

const open = ref<Set<number>>(new Set());
const toggle = (n: number) => open.value.has(n) ? open.value.delete(n) : open.value.add(n);

/* the step crossing this fraction of the window's height is the one being read */
const band = 0.45;
const stepEls = ref<HTMLElement[]>([]);
const active = useActiveIndex(stepEls, band);
const preview = computed(() => points[active.value].preview);

/* ↑ and ↓ jump to the previous and the next step, and on to the closing card */
const track = ref<HTMLElement>();
const closing = ref<InstanceType<typeof NextSteps>>();
useStepScroll(stepEls, active, track, band, () => closing.value?.$el);

/* ← and → turn the pages of a step with more than one */
const pagePreview = ref<InstanceType<typeof PagePreview>>();
usePageKeys(() => pagePreview.value);

/* the step whose heading is pinned under the navbar: only that heading covers the code passing under it. At rest the
   cover would hide the canvas's glow, dots and grain behind the heading */
const stuck = ref(-1);
let frame = 0;

/* pinned: moved down from where it rests in its step, and still on screen (the end of its step carries it away) */
const updateStuck = () => {
  frame = 0;
  const pinned = stepEls.value.find(element => {
    const heading = element.firstElementChild as HTMLElement;
    const box = heading.getBoundingClientRect();
    const resting = element.getBoundingClientRect().top + parseFloat(getComputedStyle(heading).marginTop);
    return box.top > resting + 0.5 && box.bottom > 0;
  });
  stuck.value = pinned ? Number(pinned.dataset.index) : -1;
};

const scheduleStuck = () => frame ||= requestAnimationFrame(updateStuck);

onMounted(() => {
  window.addEventListener("scroll", scheduleStuck, { passive: true });
  window.addEventListener("resize", scheduleStuck);
  updateStuck();
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", scheduleStuck);
  window.removeEventListener("resize", scheduleStuck);
  cancelAnimationFrame(frame);
});

const root = ref<HTMLElement>();
useDotWings(root);
</script>

<template>
  <div ref="root" class="custom-page getting-started texture-dots">
    <div class="content">
      <header class="section-header with-lead">
        <h1>Getting started</h1>
        <p class="sub-header">QuestPDF is a .NET library for creating PDF documents in C#. Learn it by building a professional, multi-page invoice, one small step at a time.</p>
      </header>

      <div ref="track" class="columns">
        <div class="steps">
          <template v-for="(point, n) of points" :key="n">
            <div v-if="n > 0" class="dotted-divider" aria-hidden="true"></div>
            <article :id="`step-${n + 1}`" ref="stepEls" :data-index="n" class="step" :class="{ current: n === active }">
              <div class="step-heading" :class="{ stuck: n === stuck }">
                <span class="number" aria-hidden="true">{{ n + 1 }}</span>
                <h3 class="card-title">{{ point.title }}</h3>
              </div>
              <div v-if="point.text" class="intro">
                <p v-for="paragraph of point.text" :key="paragraph">{{ paragraph }}</p>
              </div>
              <!-- a file of its own (invoice.json): its text names it, since the panes have no title bar -->
              <CodePane v-if="point.file" class="code" :html="point.file.html" :code="point.file.code" />
              <CodePane v-else-if="point.outline && !open.has(n)" class="code" :html="point.outline" :code="point.code!" :expandable="!!point.whole" @expand="toggle(n)" />
              <CodePane v-else-if="point.outline" class="code whole" :html="point.whole!" :code="point.code!" :scroll-to="point.firstChange" numbers expandable expanded @expand="toggle(n)" />
              <div v-if="point.links" class="links">
                <a v-for="link of point.links" :key="link.href" class="action" :href="link.href">{{ link.label }}</a>
              </div>
            </article>
          </template>
        </div>

        <div class="paper">
          <PagePreview ref="pagePreview" :pages="preview.pages" :focus="preview.focusPage" :marks="preview.marks" />
        </div>
      </div>

      <div class="dotted-divider closing-divider" aria-hidden="true"></div>
      <NextSteps ref="closing" />
    </div>
  </div>
</template>

<style scoped>
/* the page's column is as wide as the page itself: A4 at the preview's height (.paper), at most 45% of the row, so the
   code takes the rest */
.columns {
  --page-width: calc((100vh - var(--vp-nav-height) - 48px) * 210 / 297);
  --steps-top: 128px; /* from the hero to step 1 and to the page beside it */
  display: grid;
  grid-template-columns: minmax(0, 1fr) min(45%, var(--page-width));
  gap: 72px;
}

/* the top padding keeps step 1's title level with the top of the page on the right */
.steps {
  display: flex;
  flex-direction: column;
  gap: 72px;
  padding: var(--steps-top) 0 0;
}

/* the steps not being read are faded as a whole */
.step {
  display: flex;
  flex-direction: column;
  gap: var(--title-gap);
  scroll-margin-top: calc(var(--vp-nav-height) + 32px);
  opacity: 0.25;
  transition: opacity 0.5s ease;
}

.step.current {
  opacity: 1;
}

.code {
  margin-top: calc(32px - var(--title-gap));
}

.code.whole {
  height: 560px;
}

/* the licence point's links, under its code */
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: calc(24px - var(--title-gap));
}

/* the columns end where the last step ends (no bottom padding): the sticky page beside the steps travels down to that
   edge, so both sit 72px above the divider */
.content > .closing-divider {
  margin-block: 72px;
}

/* the only prose in the steps: what invoice.json is for (JSON takes no comments) and what the licences are */
.intro {
  max-width: 62ch;
  font-size: 1rem;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

/* the custom pages give every p a 1.5rem line */
.intro p {
  margin: 0;
  line-height: inherit;
}

.intro p + p {
  margin-top: 12px;
}

/* the step heading as on the Companion App page. It stays under the navbar while its step is read; the end of the
   step carries it away. The padding and the negative margin give the code room to pass under it without moving
   anything in the page */
.step-heading {
  position: sticky;
  top: var(--vp-nav-height);
  z-index: 2; /* over the code's floating Expand and Copy */
  display: flex;
  align-items: center;
  gap: 16px;
  margin-block: -16px;
  padding-block: 16px;
}

/* the cover over the code passing under a pinned heading, as the Features Overview's path line: the page's colour and
   grain, past the column and faded out at the sides and below, so no edge shows against the canvas */
.step-heading.stuck::before {
  --overhang: 24px;
  --fade: 16px;
  content: "";
  position: absolute;
  inset: 0 calc(-1 * var(--overhang)) calc(-1 * var(--fade));
  z-index: -1;
  background-color: var(--custom-page-bg);
  background-image: var(--canvas-grain);
  mask-image:
    linear-gradient(to right, transparent, #000 var(--overhang), #000 calc(100% - var(--overhang)), transparent),
    linear-gradient(to bottom, #000 calc(100% - var(--fade)), transparent);
  mask-composite: intersect;
}

/* the primary button's blue, in both themes */
.number {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  font-weight: 700;
  color: #FFF;
  background-color: #1976D2;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 1px 2px rgba(16, 24, 40, 0.12);
}

.paper {
  position: sticky;
  top: calc(var(--vp-nav-height) + 24px);
  align-self: start;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: calc(100vh - var(--vp-nav-height) - 48px);
  margin-top: var(--steps-top);
}

.paper :deep(.page-preview) {
  flex: 1;
  min-height: 0;
}

/* the page keeps A4's shape at the window's height, so it is often narrower than the column: it sits on the right,
   level with the navigation bar's last item, not centred */
.paper :deep(.sheets) {
  justify-content: flex-end;
}

/* dark theme: the white page is toned down a little and lit softly, so it does not glare against the dark canvas. The
   opacity is on the whole pile of pages, not on each sheet or image: the images crossfade between steps, and two
   half-faded images over the canvas would dip darker mid-fade; a sheet faded on its own would let the pages behind
   show through it */
html.dark .paper :deep(.sheet) {
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.06);
}

/* the glow once, around the page in front: on every sheet of the pile it added up */
html.dark .paper :deep(.sheet:not(.behind)) {
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.06), 0 0 48px 0 rgba(255, 255, 255, 0.06);
}

html.dark .paper :deep(.pile-sheets) {
  opacity: 0.85;
}


@media (max-width: 959px) {
  /* 128px would be a sixth of a phone's screen */
  .columns {
    --steps-top: 96px;
    grid-template-columns: minmax(0, 1fr);
  }

  .paper {
    display: none;
  }

  /* here the navbar scrolls away and VitePress pins its 48px "Return to top" bar to the top instead */
  .step-heading {
    top: 48px;
  }
}
</style>
