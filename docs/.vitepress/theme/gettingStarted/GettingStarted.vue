<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useDotWings } from "../dotWings";
import { data as points } from "./steps.data";
import { useStepKeys } from "./arrowKeys";
import NextSteps from "./NextSteps.vue";
import CodePane from "./CodePane.vue";
import PagePreview from "./PagePreview.vue";
import StepResult from "./StepResult.vue";

/* the steps' elements, in the order of `points` */
const steps: HTMLElement[] = [];

/* the step being read: the last one whose top has crossed this fraction of the window's height */
const band = 0.45;
const active = ref(0);
const preview = computed(() => points[active.value]);

/* Below 960px there is no room for the page beside the steps: each step that changed the pages shows its result above
   its code (StepResult.vue), and the finished invoice closes the tutorial */
const finished = points[points.length - 1].pages;

/* the step whose heading is pinned under the navbar: only that heading covers the code passing under it. At rest the
   cover would hide the canvas's glow, dots and grain behind the heading */
const stuck = ref(-1);
let frame = 0;

function update() {
  frame = 0;
  active.value = Math.max(0, steps.findLastIndex(step => step.getBoundingClientRect().top <= window.innerHeight * band));

  /* pinned: moved down from where it rests in its step, and still on screen (the end of its step carries it away) */
  stuck.value = steps.findIndex(step => {
    const heading = step.firstElementChild as HTMLElement;
    const box = heading.getBoundingClientRect();
    const resting = step.getBoundingClientRect().top + parseFloat(getComputedStyle(heading).marginTop);
    return box.top > resting + 0.5 && box.bottom > 0;
  });
}

const schedule = () => frame ||= requestAnimationFrame(update);

onMounted(() => {
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", schedule);
  window.removeEventListener("resize", schedule);
  cancelAnimationFrame(frame);
});

const track = ref<HTMLElement>();
const closing = ref<InstanceType<typeof NextSteps>>();
useStepKeys(steps, active, track, band, () => closing.value!.$el);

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
            <article :id="`step-${n + 1}`" :ref="element => steps[n] = element as HTMLElement" class="step" :class="{ current: n === active }">
              <div class="step-heading" :class="{ stuck: n === stuck }">
                <span class="number" aria-hidden="true">{{ n + 1 }}</span>
                <h3 class="card-title">{{ point.title }}</h3>
              </div>
              <div v-if="point.text" class="intro">
                <p v-for="paragraph of point.text" :key="paragraph">{{ paragraph }}</p>
              </div>
              <div v-if="point.links" class="links">
                <a v-for="link of point.links" :key="link.href" class="action" :href="link.href">{{ link.label }}</a>
              </div>
              <StepResult v-if="point.focusPage >= 0" class="result" :pages="point.pages" :focus="point.focusPage" :marks="point.marks" />
              <CodePane class="code" :html="point.html" :code="point.code" :whole-html="point.wholeHtml" />
            </article>
          </template>
        </div>

        <div class="paper">
          <PagePreview :pages="preview.pages" :focus="preview.focusPage" :marks="preview.marks" />
        </div>
      </div>

      <div class="dotted-divider closing-divider" aria-hidden="true"></div>
      <div class="finished">
        <PagePreview :pages="finished" :focus="0" :marks="[]" />
      </div>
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

.steps > .dotted-divider {
  margin: 0; /* the column's gap spaces it */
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

.code,
.result {
  margin-top: calc(32px - var(--title-gap));
}

.result,
.finished {
  display: none;
}

/* the licence point's links, between its text and its code */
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
  height: calc(100vh - var(--vp-nav-height) - 48px);
  margin-top: var(--steps-top);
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

  .result {
    display: block;
  }

  .result + .code {
    margin-top: calc(8px - var(--title-gap));
  }

  /* a page's shape for the preview to fill, with room on the left for its two pages behind */
  .finished {
    box-sizing: content-box;
    display: grid;
    aspect-ratio: 210 / 297;
    width: min(100% - 28px, 520px);
    margin: 0 auto 48px;
    padding-left: 28px;
  }

  /* here the navbar scrolls away and VitePress pins its 48px "Return to top" bar to the top instead */
  .step-heading {
    top: 48px;
  }
}
</style>
