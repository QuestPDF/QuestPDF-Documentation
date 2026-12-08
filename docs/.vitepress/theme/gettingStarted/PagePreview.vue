<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { faArrowLeft, faArrowRight } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import type { Mark } from "./steps.data";

/* The step's rendered pages as a pile: the page shown in front, at the preview's full height, the others behind it,
   each 14px further left and 3% smaller, so it is plain there is more than one page. The ‹ › buttons on the page's
   two edges turn the pages. A change of step crossfades: the old image stays under the new one until it has loaded. */
const props = defineProps<{ pages: string[]; focus?: number; marks?: (Mark | null)[] }>();

/* a preview made for one step opens on its `focus` page straight away */
const page = ref(props.focus !== undefined && props.focus > 0 ? Math.min(props.focus, props.pages.length - 1) : 0);

/* a new step opens on `focus` (the page that changed) when given; otherwise the page shown stays, if it still exists */
watch(() => props.pages, pages => {
  if (props.focus !== undefined && props.focus >= 0)
    page.value = Math.min(props.focus, pages.length - 1);
  else if (page.value >= pages.length)
    page.value = 0;
});

/* the part of the page shown that the step changed; framed in blue so the eye knows where to look */
const mark = computed(() => props.marks?.[page.value] ?? null);

/* a page owning the keyboard can turn the pages: `turn(1)` and `turn(-1)`; false when there is no page that way */
function turn(delta: number) {
  const to = page.value + delta;

  if (to < 0 || to >= props.pages.length)
    return false;

  page.value = to;
  return true;
}

defineExpose({ turn });

/* how far behind the page shown another page lies, the nearest first; at equal distance the next page before the
   previous one */
const rank = (index: number) => {
  if (index === page.value)
    return 0;

  const others = props.pages.map((_, other) => other).filter(other => other !== page.value)
    .sort((a, b) => Math.abs(a - page.value) - Math.abs(b - page.value) || b - a);

  return others.indexOf(index) + 1;
};
</script>

<template>
  <figure class="page-preview">
    <div class="sheets">
      <!-- keyed by page number, so a new step with as many pages only swaps the images -->
      <div class="pile-frame">
        <!-- the sheets in a layer of their own: a page can fade the pile as a whole (dark theme) without the pile showing
             through the page in front, and without fading the buttons -->
        <div class="pile-sheets">
          <div v-for="(src, index) of pages" :key="index" class="sheet" :class="{ behind: index !== page }"
               :style="{ '--r': rank(index) }" :aria-hidden="index !== page">
            <Transition name="fade">
              <img :key="src" :src="src" alt="" loading="lazy" />
            </Transition>
            <template v-if="index === page">
              <Transition name="mark">
                <span v-if="mark?.w" :key="src" class="mark" aria-hidden="true"
                      :style="{ left: `${mark.x! * 100}%`, top: `${mark.y! * 100}%`, width: `${mark.w * 100}%`, height: `${mark.h! * 100}%` }"></span>
              </Transition>
              <Transition name="mark">
                <span v-if="mark?.badges" :key="src" class="badges" aria-hidden="true">
                  <span v-for="badge of mark.badges" :key="badge.label" class="badge"
                        :style="{ left: `${badge.x * 100}%`, top: `${badge.y * 100}%` }">{{ badge.label }}</span>
                </span>
              </Transition>
            </template>
          </div>
        </div>
        <template v-if="pages.length > 1">
          <button v-if="page > 0" type="button" class="edge prev" aria-label="Previous page" @click="page--"><Icon :icon="faArrowLeft" /></button>
          <button v-if="page < pages.length - 1" type="button" class="edge next" aria-label="Next page" @click="page++"><Icon :icon="faArrowRight" /></button>
        </template>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.page-preview {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  min-height: 0;
}

.sheets {
  flex: 1;
  display: flex;
  gap: 12px;
  justify-content: center;
  align-items: flex-start;
  min-height: 0;
  container-type: size;
}

/* the page in front keeps A4's shape within the preview's width and height */
.pile-frame {
  position: relative;
  flex: none;
  width: min(100cqw, 100cqh * 210 / 297);
  aspect-ratio: 210 / 297;
}

.pile-sheets {
  position: absolute;
  inset: 0;
}

.sheet {
  position: absolute;
  inset: 0;
  z-index: 10;
  aspect-ratio: 210 / 297;
  width: 100%;
  border-radius: 4px;
  background-color: #FFF;
  box-shadow: 0 0 0 1px rgba(16, 24, 40, 0.08), 0 12px 32px -12px rgba(16, 24, 40, 0.35);
  overflow: hidden;
  transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1), opacity 0.3s ease;
}

.sheet.behind {
  --shade: calc(0.03 + var(--r) * 0.04);
  z-index: calc(10 - var(--r));
  transform-origin: left center;
  transform: translateX(calc(var(--r) * -14px)) scale(calc(1 - var(--r) * 0.03));
}

/* a page that comes with a new step (one page to three) fades in where it lies */
@starting-style {
  .sheet.behind {
    opacity: 0;
  }
}

/* the deeper a page lies, the darker; in dark mode a lot darker, so the white does not glare */
.sheet.behind::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background-color: rgba(16, 24, 40, var(--shade));
}

html.dark .sheet.behind {
  --shade: calc(0.3 + var(--r) * 0.12);
}

.sheet img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* the changed part: a blue ring with a soft halo; it appears once the new page has faded in */
.mark {
  position: absolute;
  z-index: 1;
  border: 2px solid #1976D2;
  border-radius: 6px;
  box-shadow: 0 0 0 4px color-mix(in srgb, #1976D2 16%, transparent);
  pointer-events: none;
}

/* numbered rings, as the step numbers: a thin blue ring on a light disc, the number in blue; sized with the page */
.badges {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  container-type: inline-size;
}

.badge {
  position: absolute;
  display: grid;
  place-items: center;
  width: clamp(22px, 9cqw, 44px);
  aspect-ratio: 1;
  translate: -50% -50%;
  border: 1.5px solid #1976D2;
  border-radius: 50%;
  font-size: clamp(0.75rem, 4.2cqw, 1.125rem);
  font-weight: 700;
  line-height: 1;
  color: #1976D2;
  background-color: rgba(255, 255, 255, 0.9);
  box-shadow: 0 0 0 4px color-mix(in srgb, #1976D2 14%, transparent);
}

.mark-enter-active {
  transition: opacity 0.4s ease 0.3s, transform 0.4s ease 0.3s;
}

.mark-leave-active {
  transition: opacity 0.2s ease;
}

.mark-enter-from {
  opacity: 0;
  transform: scale(1.03);
}

.mark-leave-to {
  opacity: 0;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.35s ease;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

/* the page arrows sit on the page's edges at half height, half over it: a thin ring on an opaque white disc, as the
   outlined buttons at the top of the homepage; the ring lights up blue when pointed at. The arrow is an icon, centred
   by the flex box, not a text glyph sitting on its font's baseline. They show while the pointer is over the page or
   one has the keyboard focus; a touch screen, with no pointer to show them, has them always */
.edge {
  position: absolute;
  top: 50%;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  margin-top: -18px;
  border: 1px solid rgba(16, 24, 40, 0.35);
  border-radius: 50%;
  padding: 0;
  font-size: 1.125rem;
  line-height: 1;
  color: rgba(16, 24, 40, 0.75);
  /* a tight shadow for the rim, a wide one for the lift */
  background-color: #FFF;
  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.2), 0 6px 16px -2px rgba(16, 24, 40, 0.3);
  transition: border-color 0.2s, color 0.2s;
  visibility: hidden;
}

.edge.prev {
  left: -18px;
}

.edge.next {
  right: -18px;
}

.edge:hover,
.edge:focus-visible {
  border-color: #1976D2;
  color: #1976D2;
}

.pile-frame:hover .edge,
.edge:focus-visible {
  visibility: visible;
}

@media (hover: none) {
  .edge {
    visibility: visible;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sheet {
    transition: none;
  }
}
</style>
