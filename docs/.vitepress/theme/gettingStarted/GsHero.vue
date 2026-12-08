<script setup lang="ts">
import GsFilmPlaceholder from "./GsFilmPlaceholder.vue";
import GsQuickInstall from "./GsQuickInstall.vue";

/* PROTOTYPE: the merged page's title and lead, then the film at the top, as on the Companion App page; the page
   under it goes over the film's content again, calmly and in order */
/* `plain`: the title and the lead alone, no film, install line or dots under them (option 5) */
defineProps<{ lead?: string; plain?: boolean }>();

</script>

<template>
  <header class="section-header with-lead gs-hero">
    <h1>Getting started</h1>
    <p class="sub-header">{{ lead ?? "Build a real invoice from scratch, and watch it take shape as you type." }}</p>
  </header>
  <template v-if="!plain">
    <GsFilmPlaceholder class="gs-hero-film" />
    <GsQuickInstall class="gs-hero-install" />
    <!-- the same dots as between the Companion App page's sections: the introduction ends, the tutorial begins -->
    <div class="dotted-divider gs-hero-divider"></div>
  </template>
</template>


<style scoped>
/* the setup used to stand between the video and the tutorial; now the tutorial follows the video directly */
.gs-hero-film {
  margin-top: 3rem;
}

/* the one line step 1 needs, between the video and the tutorial */
.gs-hero-install {
  margin-top: 40px;
}

.custom-page .gs-hero-divider {
  margin-block: var(--section-gap, 72px);
}
</style>
