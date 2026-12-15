<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import PerimeterFigure from "./figures/PerimeterFigure.vue";

/* The platform card's figure: nested frames on the left, a row for each on the right. The figure gets each row's
   middle, so its leaders end at the rows however the text wraps. No-break spaces keep a value on one line. */
const layers = [
  { name: "Runtime", values: ".NET 6+, .NET Framework 4.6.2+, Native AOT" },
  { name: "Operating system", values: "Windows, Linux, Alpine, macOS" },
  { name: "Hosting", values: "Docker, Kubernetes, Azure, AWS, Google Cloud" }
];

const list = ref<HTMLElement>();
const middles = ref([-96, 0, 96]); /* from the list's middle, which is the figure's too */
let observer: ResizeObserver | undefined;

onMounted(() => {
  observer = new ResizeObserver(() => {
    const middle = (element: Element) => {
      const { top, height } = element.getBoundingClientRect();
      return top + height / 2;
    };

    middles.value = Array.from(list.value!.children, row => middle(row) - middle(list.value!));
  });

  observer.observe(list.value!);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div class="platform-body">
    <div class="platform-figure">
      <PerimeterFigure :rows="middles" />
    </div>

    <ul ref="list" class="platform-rows">
      <li v-for="layer of layers" :key="layer.name" class="platform-row">
        <span class="platform-marker"></span>
        <div>
          <strong class="platform-name">{{ layer.name }}</strong>
          <p class="platform-values">{{ layer.values }}</p>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>

/* the leaders cross the gap: its width and the figure's are known to PerimeterFigure.vue */
.platform-body {
  display: grid;
  grid-template-columns: 208px minmax(0, 1fr);
  gap: 28px;
  margin-top: 36px;
}

.platform-figure {
  position: relative;
  min-height: 232px;
}

.platform-rows {
  display: flex;
  flex-direction: column;
  align-self: center;
  gap: 20px;
}

.platform-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

.platform-marker {
  position: relative; /* over the end of its leader */
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: light-dark(#8E8E93, #8B8E94); /* the leaders' joints (PerimeterFigure.vue) */
}

.platform-name {
  display: block;
  margin-bottom: 2px;
  font-size: 1rem;
  line-height: 1.5rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.platform-values {
  font-size: 1rem;
  line-height: 1.5rem;
  color: var(--vp-c-text-2);
}

@media screen and (max-width: 600px) {
  .platform-body {
    grid-template-columns: minmax(0, 1fr);
  }

  .platform-figure {
    width: 208px;
    margin-inline: auto;
  }

  .platform-rows {
    align-self: auto;
  }

  .platform-marker {
    display: none;
  }
}

</style>
