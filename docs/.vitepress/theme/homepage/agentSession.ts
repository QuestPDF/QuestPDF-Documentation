import { computed, onMounted, onUnmounted, ref, shallowRef, watch, type Ref } from "vue";
import { observeOnScreen, reducedMotion } from "./motion";
import type { QuickStartSession } from "./sessionBuilder";
import { buildTimeline, still } from "./sessionTimeline";

/* Plays the simulated session with a coding agent (sessionTimeline.ts) by itself, over and over, while the window is
   mostly on screen. Its clock stops while the window is not, or the tab is hidden, and goes on from where it was; under
   prefers-reduced-motion the finished session is shown still. */

/* the longest step of the clock, in ms: when the browser stalls, the session waits instead of jumping ahead */
const maxStep = 100;

export function useAgentSession(root: Ref<HTMLElement | null>, { rounds }: QuickStartSession) {
  const { frames, loopFrom, duration } = buildTimeline(rounds);
  const frame = shallowRef(frames[0]);

  /* there is a session to play: not in the built page, and not with reduced motion */
  const playable = ref(false);
  const isStill = ref(false);
  /* the reader points at the link to the tutorial, or has it in focus, so the session waits */
  const held = ref(false);

  const onScreen = ref(false);
  const tabHidden = ref(false);
  /* the page is scrolled away from the top; until then the composer is hidden and the session waits: on a tall screen the
     window shows under the hero right after load, before anyone has looked at it */
  const scrolledDown = ref(false);
  /* the session and the composer's motion stand still, and the window is dimmed; not with reduced motion, where nothing
     waits to start */
  const paused = computed(() => !isStill.value && (!onScreen.value || !scrolledDown.value || tabHidden.value));

  /* the fade goes on in any case: paused halfway, it would leave the window empty */
  const running = computed(() => playable.value && !paused.value && !held.value || frame.value.resetting);

  let time = 0;
  let index = 0;
  let request = 0;
  let last: number | undefined;

  function step(now: number) {
    request = requestAnimationFrame(step);
    time += Math.min(now - (last ?? now), maxStep);
    last = now;

    if (time >= duration) {
      time -= duration - frames[loopFrom].at;
      index = loopFrom;
    }

    while (index + 1 < frames.length && frames[index + 1].at <= time)
      index++;

    frame.value = frames[index];
  }

  function stop() {
    cancelAnimationFrame(request);
    last = undefined;
  }

  watch(running, () => running.value ? request = requestAnimationFrame(step) : stop());

  let observer: IntersectionObserver | undefined;
  const onScroll = () => { scrolledDown.value = window.scrollY > 0; };
  const onVisibilityChange = () => { tabHidden.value = document.hidden; };

  onMounted(() => {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (reducedMotion()) {
      frame.value = still(rounds);
      isStill.value = true;
      return;
    }

    playable.value = true;
    onVisibilityChange();
    document.addEventListener("visibilitychange", onVisibilityChange);
    observer = observeOnScreen(root.value!, value => { onScreen.value = value; });
  });

  onUnmounted(() => {
    stop();
    observer?.disconnect();
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVisibilityChange);
  });

  return { frame, held, paused, scrolledDown };
}
