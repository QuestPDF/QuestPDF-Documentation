<script setup lang="ts">
import HomePageCompanionVideo from "./HomePageCompanionVideo.vue";
</script>

<template>
  <div class="panel-cell companion">
    <div class="companion-text">
      <h3 class="card-title">Companion App</h3>
      <p class="card-description">Make a change, see the result. Hot-&#8288;reload keeps the preview in sync, so every tweak is effortless.</p>
      <p class="card-description">Explore the document structure, inspect and measure any element, jump from preview to code, and debug exceptions and layouts.</p>
      <a class="action primary" href="/companion.html">Get started</a>
    </div>

    <HomePageCompanionVideo class="companion-media" frame-width="(min-width: 1440px) 772px, (min-width: 1101px) calc(100vw - 660px), calc(100vw - 100px)" />
  </div>
</template>

<style scoped>

/* the text column holds the first paragraph in two lines and the second in three (from 406px) */
.companion {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 420px;
  grid-template-areas: "media text";
  gap: 56px;
  align-items: center;
}

.companion-text {
  grid-area: text;
}

/* the app window's title bar is close to the card's colour in both themes, and its shadow falls below it: the line
   around it is about twice as strong as the frame's own, so the window keeps its edge on every side
   (HomePageCompanionVideo.vue takes it as --film-line) */
.companion-media {
  --film-line: light-dark(color-mix(in srgb, var(--vp-c-text-1) 20%, transparent), rgba(255, 255, 255, 0.18));

  grid-area: media;
}

.custom-page .card-description + .card-description {
  margin-top: 20px;
}

.action {
  margin-top: var(--actions-gap);
}

@media screen and (max-width: 1100px) {
  .companion {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "text" "media";
    gap: 32px;
  }
}

</style>
