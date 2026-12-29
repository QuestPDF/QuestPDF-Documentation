<script setup lang="ts">
import type { FeatureArea } from "./featureTree";
import { slugOf } from "./treeFilter";

/* The areas by name under the search field, each a jump to its heading: the first screen shows everything the tree
   goes on to list. Names only and few rows, so the tree still starts on that screen. */
defineProps<{ areas: FeatureArea[] }>();
</script>

<template>
  <nav class="feature-contents" aria-label="Feature areas">
    <ul>
      <li v-for="area in areas" :key="area.name">
        <a class="entry" :href="`#${slugOf(area.name)}`">{{ area.name }}</a>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
/* the names, not their rounded rows, start at the search field's icon */
.feature-contents ul {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 0;
  padding: 0 4px;
  list-style: none;
}

.entry {
  display: block;
  border-radius: 10px;
  padding: 6px 12px;
  font-size: 1rem;
  line-height: 1.5rem;
  font-weight: 500;
  color: var(--ink-link);
}

.entry:is(:hover, :focus-visible) {
  background-color: var(--surface-hover);
}

.entry:focus-visible {
  outline: var(--focus-ring);
  outline-offset: -2px;
}

/* on phones two columns, with rows tall enough for a finger */
@media (max-width: 40rem) {
  .feature-contents ul {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .entry {
    padding-block: 10px;
  }
}
</style>
