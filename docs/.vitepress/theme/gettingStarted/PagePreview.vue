<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";

/* PROTOTYPE: the step's rendered pages, as paper. One page shown at a time with page dots, or all side by side
   (`spread`). A change of step crossfades: the old image stays under the new one until it has loaded. */
const props = defineProps<{ pages: string[]; spread?: boolean; caption?: string; fit?: boolean; stack?: boolean; edge?: boolean; column?: boolean; focus?: number }>();

/* a preview made for one step opens on its `focus` page straight away */
const page = ref(props.focus !== undefined && props.focus > 0 ? Math.min(props.focus, props.pages.length - 1) : 0);
const sheetsEl = ref<HTMLElement>();
/* a new step opens on `focus` (the page that changed) when given; otherwise the page shown stays, if it still exists */
watch(() => props.pages, pages => {
  if (props.focus !== undefined && props.focus >= 0)
    page.value = Math.min(props.focus, pages.length - 1);
  else if (page.value >= pages.length)
    page.value = 0;
});

/* stacked pages: scroll the column to the changed page instead */
watch(() => props.pages, async () => {
  if (!props.stack || props.focus === undefined || props.focus < 0)
    return;

  await nextTick();
  const sheet = sheetsEl.value?.children[props.focus] as HTMLElement | undefined;

  if (sheet && sheetsEl.value)
    sheetsEl.value.scrollTo({ top: sheet.offsetTop - 4, behavior: "smooth" });
});

const shown = computed(() => props.spread || props.stack || props.column ? props.pages : [props.pages[page.value] ?? props.pages[0]]);
</script>

<template>
  <figure class="page-preview" :class="{ spread, fit, stack, column }">
    <div ref="sheetsEl" class="sheets">
      <div v-for="(src, index) of shown" :key="index" class="sheet">
        <Transition name="fade">
          <img :key="src" :src="src" alt="" loading="lazy" />
        </Transition>
        <template v-if="edge && !spread && !stack && pages.length > 1">
          <button v-if="page > 0" type="button" class="edge prev" aria-label="Previous page" @click="page--">‹</button>
          <button v-if="page < pages.length - 1" type="button" class="edge next" aria-label="Next page" @click="page++">›</button>
        </template>
      </div>
    </div>
    <figcaption v-if="!edge && !spread && !column && pages.length > 1 || caption" class="caption">
      <span v-if="caption">{{ caption }}</span>
      <span v-if="stack" class="count">{{ pages.length }} pages, scroll to see them all</span>
      <span v-else-if="!spread && pages.length > 1" class="pager">
        <button type="button" class="arrow" :disabled="page === 0" aria-label="Previous page" @click="page--">‹</button>
        <span class="count">Page {{ page + 1 }} of {{ pages.length }}</span>
        <button type="button" class="arrow" :disabled="page === pages.length - 1" aria-label="Next page" @click="page++">›</button>
      </span>
    </figcaption>
  </figure>
</template>

<style scoped>
.page-preview {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
}

.page-preview.fit {
  height: 100%;
}

.fit .sheets {
  flex: 1;
  container-type: size;
  align-items: flex-start;
}

.fit .sheet {
  flex: none;
  width: min(100cqw, 100cqh * 210 / 297);
  height: auto;
}

.sheets {
  display: flex;
  gap: 12px;
  justify-content: center;
  min-height: 0;
}

.sheet {
  position: relative;
  aspect-ratio: 210 / 297;
  width: 100%;
  max-height: 100%;
  border-radius: 4px;
  background-color: #FFF;
  box-shadow: 0 0 0 1px rgba(16, 24, 40, 0.08), 0 12px 32px -12px rgba(16, 24, 40, 0.35);
  overflow: hidden;
}

.spread .sheet {
  flex: 1 1 0;
  min-width: 0;
}

.sheet img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.35s ease;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

.caption {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  font-size: 0.8125rem;
  color: var(--vp-c-text-2);
}

.pager {
  display: flex;
  align-items: center;
  gap: 6px;
}

.arrow {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid var(--vp-c-divider);
  font-size: 1.25rem;
  line-height: 1;
  color: var(--vp-c-text-1);
}

.arrow:disabled {
  opacity: 0.3;
}

.arrow:not(:disabled):hover {
  border-color: #1976D2;
}

.count {
  min-width: 90px;
  text-align: center;
}


.page-preview.stack {
  height: 100%;
}

.stack .sheets {
  position: relative; /* the pages' offsetTop counts from here */
  flex: 1;
  flex-direction: column;
  justify-content: flex-start;
  gap: 16px;
  overflow-y: auto;
  padding: 4px 4px 16px;
}

/* each stacked page fits the column whole, in width and in height; the next one is a scroll away */
.stack .sheets {
  container-type: size;
  align-items: center;
}

.stack .sheet {
  flex: none;
  width: min(100cqw, 100cqh * 210 / 297);
  max-height: none;
}
/* `edge`: the page arrows sit on the page's edges at half height: see-through with a thin ring, as the outlined
   buttons at the top of the homepage; the ring lights up blue when pointed at */
.edge {
  position: absolute;
  top: 50%;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  margin-top: -18px;
  border: 1px solid rgba(16, 24, 40, 0.22);
  border-radius: 50%;
  font-size: 1.375rem;
  line-height: 1;
  color: rgba(16, 24, 40, 0.55);
  background: none;
  transition: border-color 0.2s, color 0.2s;
}

.edge.prev {
  left: 10px;
}

.edge.next {
  right: 10px;
}

.edge:hover,
.edge:focus-visible {
  border-color: #1976D2;
  color: #1976D2;
}
/* `column`: every page, one under the other, at the column's width; no scrolling of its own */
.column .sheets {
  flex-direction: column;
  gap: 12px;
}

.column .sheet {
  flex: none;
  width: 100%;
  max-height: none;
}
</style>
