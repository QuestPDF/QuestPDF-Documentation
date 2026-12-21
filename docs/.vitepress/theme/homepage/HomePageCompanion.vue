<template>
  <div class="panel-cell companion">
    <div class="companion-text">
      <h3 class="card-title">Companion App</h3>
      <p class="card-description">Make a change, see the result. Hot-&#8288;reload keeps the preview in sync, so every tweak is quick and effortless.</p>

      <ul class="points" aria-label="What the Companion App does">
        <li v-for="point of points" :key="point.text">
          <Icon :icon="point.icon" />
          <span>{{ point.text }}</span>
        </li>
      </ul>

      <div class="actions">
        <a class="action primary" href="/companion.html">Get started</a>
        <CompanionDownload />
      </div>
    </div>

    <HomePageCompanionVideo class="companion-media" frame-width="(min-width: 1440px) 704px, (min-width: 1181px) calc(65vw - 231px), (min-width: 1100px) 920px, calc(100vw - 100px)" />
  </div>
</template>

<script setup lang="ts">
import { faArrowPointer, faBug, faCode, faFolderTree, faRulerCombined } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import CompanionDownload from "../CompanionDownload.vue";
import HomePageCompanionVideo from "./HomePageCompanionVideo.vue";

const points = [
  { icon: faFolderTree, text: "Explore the document structure" },
  { icon: faArrowPointer, text: "Inspect any element" },
  { icon: faRulerCombined, text: "Magnify and measure details" },
  { icon: faCode, text: "Jump from preview to code" },
  { icon: faBug, text: "Debug exceptions and layouts" }
];
</script>

<style scoped>

/* below 1440px the text column and the gap narrow first, so the recording stays large on a 13" laptop; 440px still
   holds both buttons on one line ("Download for Windows" is the longest) */
.companion {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(440px, 25vw + 120px, 480px);
  grid-template-areas: "media text";
  gap: clamp(48px, 10vw - 80px, 64px);
  align-items: center;
}

.companion-text {
  grid-area: text;
}

.companion-media {
  grid-area: media;
}


.points {
  margin-top: 24px;
}

.points .icon {
  color: light-dark(var(--action), var(--vp-c-brand-1));
}


.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: var(--actions-gap);
}


@media screen and (max-width: 1180px) {
  .companion {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "text" "media";
    gap: 28px;
  }

  .companion-text,
  .companion-media {
    width: 100%;
    max-width: 920px;
    margin: 0 auto;
  }
}

</style>
