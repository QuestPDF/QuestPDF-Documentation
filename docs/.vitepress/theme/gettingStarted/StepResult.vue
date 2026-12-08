<script setup lang="ts">
import { computed, ref } from "vue";
import { faChevronDown, faChevronUp } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import PageMark from "./PageMark.vue";
import PagePreview from "./PagePreview.vue";
import type { Mark } from "./steps.data";

/* A step's result inside the step, for screens with no room for the page beside the code: a band of the page the
   step changed, around the change. A tap on the band, or the button under it, shows the whole page and the step's
   other pages. */
const props = defineProps<{ pages: string[]; focus: number; marks: (Mark | null)[] }>();

const mark = computed(() => props.marks[props.focus]);

/* numbered rings spread over the page: no band holds them, so such a step opens on the whole page */
const whole = ref(!!mark.value?.badges);

/* where the band looks, in fractions of the page's height: the change's top and its middle, else the page's top */
const top = computed(() => mark.value?.y ?? 0);
const middle = computed(() => top.value + (mark.value?.h ?? 0) / 2);
</script>

<template>
  <div class="step-result">
    <div v-if="whole" class="whole" :style="{ '--behind': pages.length - 1 }">
      <PagePreview :pages="pages" :focus="focus" :marks="marks" />
    </div>
    <div v-else class="band" @click="whole = true">
      <div class="sheet" :style="{ '--top': top, '--middle': middle }">
        <img :src="pages[focus]" alt="" loading="lazy" />
        <PageMark v-if="mark" :mark="mark" />
      </div>
    </div>
    <button type="button" class="toggle" :aria-expanded="whole" @click="whole = !whole">
      <Icon :icon="whole ? faChevronUp : faChevronDown" />
      <span>{{ whole ? "Show less" : "Show the whole page" }}</span>
    </button>
  </div>
</template>

<style scoped>
/* on a tablet the whole page still fits the screen */
.step-result {
  --band: 176px;
  max-width: 520px;
}

/* the look of the preview's page (PagePreview.vue) */
.band {
  height: var(--band);
  border-radius: 4px;
  background-color: #FFF;
  box-shadow: 0 0 0 1px rgba(16, 24, 40, 0.08), 0 12px 32px -12px rgba(16, 24, 40, 0.35);
  overflow: hidden;
  cursor: pointer;
}

html.dark .band {
  opacity: 0.85;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.06);
}

/* the page at the band's width, moved up until the change sits in the band's middle; a change taller than the band
   shows from its top; never past the page's ends */
.sheet {
  position: relative;
  aspect-ratio: 210 / 297;
  transform: translateY(clamp(var(--band) - 100%, max(var(--band) / 2 - var(--middle) * 100%, 16px - var(--top) * 100%), 0px));
}

.sheet img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

/* the preview sizes itself to this box, which has a page's shape; its pages behind lie 14px apart to the left */
.whole {
  box-sizing: content-box;
  display: grid;
  aspect-ratio: 210 / 297;
  padding-left: calc(var(--behind) * 14px);
}

/* a button of the code pane's kind, its icon in line with the band's left edge */
.toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  margin: 4px 0 0 -10px;
  border-radius: 8px;
  padding: 4px 10px;
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
}

.toggle:hover {
  color: var(--vp-c-text-1);
  background-color: var(--surface-hover);
}

.toggle .icon {
  width: 1rem;
  height: 1rem;
}
</style>
