<template>
  <div ref="root" class="companion-video">
    <div class="frame">
      <!-- part of the built page, so the frame is never empty: the recording covers it once its first frame has loaded -->
      <img
        v-for="screenshot of screenshots"
        :key="screenshot.theme"
        :class="`${screenshot.theme}-only`"
        loading="lazy"
        :sizes="frameWidth"
        :srcset="screenshot.srcset"
        :src="screenshot.src"
        alt=""
        width="1280"
        height="720">

      <!-- rendered on the client only: the theme and the frame's size in device pixels are not known during the build -->
      <video
        v-if="source"
        :key="source.src"
        ref="video"
        :src="near ? source.src : undefined"
        :width="source.width"
        :height="source.height"
        muted
        loop
        playsinline
        disablepictureinpicture
        preload="auto"
        aria-label="The QuestPDF Companion App: exploring the document structure, inspecting elements and measuring the preview"
        @loadeddata="sync" />

      <PlaybackButton v-if="source" v-model="playing" subject="video" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useData } from "vitepress";
import PlaybackButton from "./PlaybackButton.vue";
import { observeOnScreen, reducedMotion } from "./motion";

/* the frame's width on the page, as an img `sizes` value: the browser picks the screenshot to download from it */
defineProps<{ frameWidth: string }>();

/* docs/public/companion/video/{theme}-{name}.mp4: H.264 High profile, 60 fps, plays in every browser;
   {theme}-{name}.webp is its first frame, a screenshot of the app; smallest first */
const sizes = [
  { name: "480p", width: 854, height: 480 },
  { name: "720p", width: 1280, height: 720 },
  { name: "1440p", width: 2560, height: 1440 }
];

type Size = typeof sizes[number];

const file = (theme: string, size: Size, extension: string) => `/companion/video/${theme}-${size.name}.${extension}`;

/* one per theme, the other hidden by its class; a hidden lazy image is never downloaded */
const screenshots = ["light", "dark"].map(theme => ({
  theme,
  src: file(theme, sizes[1], "webp"),
  srcset: sizes.map(size => `${file(theme, size, "webp")} ${size.width}w`).join(", ")
}));

const { isDark } = useData();

const root = ref<HTMLElement>();
const video = ref<HTMLVideoElement>();
const size = ref<Size>();
/* the reader wants it to play: from the start, unless they ask for reduced motion, and then as the button says */
const playing = ref(true);

/* the video downloads only once the frame is within a screen of the viewport; until then the screenshot stands in */
const near = ref(false);

const source = computed(() => {
  if (!size.value)
    return undefined;

  return {
    ...size.value,
    src: file(isDark.value ? "dark" : "light", size.value, "mp4")
  };
});

/* the smallest video with at least as many pixels as the frame shows on this screen, so retina screens get a sharper one */
function fittingSize() {
  const devicePixels = root.value!.clientWidth * window.devicePixelRatio;
  return sizes.find(size => size.width >= devicePixels) ?? sizes[sizes.length - 1];
}

/* only ever upgrades: a frame that grows (a wider window, a rotated tablet) gets a sharper video, one that shrinks keeps its own */
function updateSize() {
  const fitting = fittingSize();

  if (!size.value || fitting.width > size.value.width)
    size.value = fitting;
}

let visible = false;
let observer: IntersectionObserver | undefined;
let nearObserver: IntersectionObserver | undefined;
let resizeObserver: ResizeObserver | undefined;

/* plays only while on screen in a visible tab, until it is paused; with reduced motion it stays on the first frame
   until it is played */
function sync() {
  const element = video.value;

  if (!element)
    return;

  if (near.value && visible && !document.hidden && playing.value)
    element.play().catch(error => {
      /* autoplay refused, e.g. in low-power mode: the first frame stays, and the button offers to play */
      if (error.name === "NotAllowedError")
        playing.value = false;
    });
  else
    element.pause();
}

/* a theme switch or a sharper size mounts a new video element */
watch(source, () => nextTick(sync));
watch(playing, sync);

onMounted(() => {
  playing.value = !reducedMotion();
  updateSize();

  resizeObserver = new ResizeObserver(updateSize);
  resizeObserver.observe(root.value!);

  nearObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting))
      return;

    near.value = true;
    nearObserver?.disconnect();
  }, { rootMargin: "100% 0px" });

  nearObserver.observe(root.value!);

  observer = observeOnScreen(root.value!, onScreen => {
    visible = onScreen;
    sync();
  });

  document.addEventListener("visibilitychange", sync);
});

onBeforeUnmount(() => {
  observer?.disconnect();
  nearObserver?.disconnect();
  resizeObserver?.disconnect();
  document.removeEventListener("visibilitychange", sync);
});
</script>

<style scoped>

/* a page can lift the frame further with --film-shadow, or only strengthen the line around it with --film-line */
.frame {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 14px;
  background-color: var(--vp-c-bg);
  box-shadow: var(--film-shadow,
      0 0 0 1px var(--film-line, light-dark(color-mix(in srgb, var(--vp-c-text-1) 10%, transparent), rgba(255, 255, 255, 0.08))),
      0 16px 40px -16px light-dark(rgba(16, 24, 40, 0.22), rgba(0, 0, 0, 0.6)));
}

/* on a phone the app window is shown at about a quarter of its size, so its corners shrink with it */
@media screen and (max-width: 767px) {
  .frame {
    border-radius: 8px;
  }
}

.frame img,
.frame video {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

</style>
