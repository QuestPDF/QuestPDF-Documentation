<script setup lang="ts">
import { faArrowRight, faArrowUp, faCheck } from "@fortawesome/pro-regular-svg-icons";
import { faSparkles } from "@fortawesome/pro-solid-svg-icons";
import { computed } from "vue";
import Icon from "../Icon.vue";
import type { Frame } from "./sessionTimeline";

/* The quick start's composer, where the requests to the agent are typed and sent. It plays by itself and ends as a
   link to the tutorial. */

const props = defineProps<{
  frame: Frame;
  prompts: string[];
  /* the window is not on screen: a plain field instead of the purple one, and its motion stands still */
  paused: boolean;
  /* hidden until the page scrolls */
  waiting: boolean;
}>();

/* the reader points at the link, or has it in focus, so it must not go */
const held = defineModel<boolean>("held", { required: true });

const placeholder = "Ask the agent to change the invoice…";
const closing = "Your turn. Build your first PDF in C#.";

const stage = computed(() => props.frame.stage);
const prompt = computed(() => props.prompts[props.frame.request]);
const text = computed(() => prompt.value.slice(0, props.frame.typed));
const typing = computed(() => stage.value === "asking" && text.value !== "" && text.value !== prompt.value);

const classes = computed(() => ({
  asking: stage.value === "asking",
  sent: stage.value === "working" || stage.value === "done" || stage.value === "ended",
  working: stage.value === "working",
  paused: props.paused,
  waiting: props.waiting
}));
</script>

<template>
  <div class="composer" :class="classes">
    <Icon class="composer-icon" :icon="faSparkles" />

    <!-- every request and the closing words, hidden, under the typed one: the box is as tall as the longest from the
         start, so neither a request that wraps while it types nor the session's end moves the page -->
    <div class="composer-text">
      <span v-if="stage === 'ended'" class="composer-closing">{{ closing }}</span>
      <template v-else>
        <span v-for="each of prompts" :key="each" class="composer-sizer" aria-hidden="true">{{ each }}</span>
        <span class="composer-sizer closing" aria-hidden="true">{{ closing }}</span>
        <span v-if="!text" class="composer-placeholder">{{ placeholder }}</span>
        <span>{{ text }}<span v-if="stage === 'asking'" class="caret" :class="{ steady: typing }"></span></span>
      </template>
    </div>

    <!-- the session waits while the link is pointed at or in focus, so it does not go from under the reader -->
    <a v-if="stage === 'ended'" class="composer-link" href="/getting-started.html" @pointerenter="held = true" @pointerleave="held = false" @focus="held = true" @blur="held = false">
      Start the tutorial <Icon :icon="faArrowRight" />
    </a>

    <template v-else>
      <span class="composer-step" aria-hidden="true">{{ frame.request + 1 }} / {{ prompts.length }}</span>

      <!-- decoration only, as the session plays by itself -->
      <span class="composer-send" aria-hidden="true">
        <svg v-if="frame.ring" :key="frame.ring.key" class="countdown" viewBox="0 0 40 40" :style="{ '--countdown': `${frame.ring.ms}ms` }">
          <circle cx="20" cy="20" r="18.5" pathLength="100" />
        </svg>

        <i v-if="stage === 'working'" class="spinner"></i>
        <Icon v-else :icon="stage === 'done' ? faCheck : faArrowUp" />
      </span>
    </template>
  </div>
</template>

<style scoped>

/* registered, so the fill can fade between the purple and the muted look */
@property --composer-from {
  syntax: "<color>";
  inherits: true;
  initial-value: transparent;
}

@property --composer-to {
  syntax: "<color>";
  inherits: true;
  initial-value: transparent;
}

/* the tint is laid on the page colour, as the composer is see-through in dark mode */
.composer {
  --composer-from: light-dark(#7A5BB0, #6B509B);
  --composer-to: light-dark(#6D49AB, #583E84);
  --composer-border: transparent;
  --composer-text: #FFFFFF;
  --composer-icon: rgba(255, 255, 255, 0.9);
  --composer-step: rgba(255, 255, 255, 0.85);
  --composer-placeholder: rgba(255, 255, 255, 0.9);
  --composer-ink: #FFFFFF;
  --composer-button-ink: light-dark(#6D49AB, #583E84);
  --composer-sheen: rgba(255, 255, 255, 0.14);
  --composer-ring: light-dark(color-mix(in srgb, #7E57C2 12%, transparent), color-mix(in srgb, #9575CD 20%, transparent));
  --composer-ring-strong: light-dark(color-mix(in srgb, #7E57C2 30%, transparent), color-mix(in srgb, #9575CD 45%, transparent));
  --composer-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 10px 28px -10px light-dark(rgba(109, 73, 171, 0.3), rgba(0, 0, 0, 0.6));

  position: sticky;
  bottom: 16px;
  z-index: 1;
  isolation: isolate; /* keeps the band (z-index: -1) above the composer's background but below its content */
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin: 12px 24px 24px;
  padding: 10px 10px 10px 16px;
  border: 1px solid var(--composer-border);
  border-radius: 14px;
  background-image: linear-gradient(110deg, var(--composer-from) 0%, var(--composer-to) 100%);
  box-shadow: var(--composer-shadow);
  overflow: hidden;
  transition: box-shadow 0.4s ease, opacity 0.45s ease, translate 0.6s cubic-bezier(0.2, 0.8, 0.2, 1), --composer-from 0.5s ease, --composer-to 0.5s ease, border-color 0.5s ease;
}

/* while the session is not playing, the composer is a plain field, so it does not pull the eye from the hero's
   buttons; it turns purple as the session starts */
.composer.paused {
  --composer-from: light-dark(color-mix(in srgb, var(--vp-c-text-1) 4%, var(--vp-c-bg)), color-mix(in srgb, var(--vp-c-text-1) 6%, var(--vp-c-bg)));
  --composer-to: var(--composer-from);
  --composer-border: var(--vp-c-divider);
  --composer-text: var(--vp-c-text-1);
  --composer-icon: var(--vp-c-text-2);
  --composer-step: var(--vp-c-text-2);
  --composer-placeholder: var(--vp-c-text-2);
  --composer-ink: var(--vp-c-text-2);
  --composer-button-ink: var(--vp-c-bg);
  --composer-ring: transparent;
  --composer-ring-strong: transparent;
  --composer-shadow: inset 0 1px 0 rgba(255, 255, 255, 0), 0 1px 3px rgba(20, 38, 48, 0.08), 0 12px 28px -10px rgba(20, 38, 48, 0.28);
}

html.dark .composer.paused {
  --composer-shadow: inset 0 1px 0 rgba(255, 255, 255, 0), 0 1px 3px rgba(0, 0, 0, 0.4), 0 12px 28px -8px rgba(0, 0, 0, 0.8);
}

/* important, as every animation set below would start it again */
.composer.paused,
.composer.paused *,
.composer.paused::before {
  animation-play-state: paused !important;
}

/* at the top of the page the window is only a glimpse under the hero, so the composer stays out of it until the page
   scrolls; it keeps its place, so nothing moves. Beside the page it rises from under the bottom edge, the screen's or
   the panel's, whichever cuts the window off: 48px covers its distance from either and its shadow. With the link in
   focus it shows, so the focus is never on something unseen. */
.composer.waiting:not(:focus-within) {
  translate: 0 calc(100% + 48px);
  pointer-events: none;
}

/* under the code it would cross the page's window, so there, as with reduced motion, it fades in */
@media (max-width: 1023px), (prefers-reduced-motion: reduce) {
  .composer.waiting:not(:focus-within) {
    opacity: 0;
    translate: none;
  }
}

.composer-icon,
.composer-text,
.composer-placeholder,
.composer-step,
.caret {
  transition: color 0.5s ease, background-color 0.5s ease;
}

/* each click has its keyframes under its own name: an animation whose name stays on the element from one state to
   the next carries on instead of playing again */
.composer.sent {
  animation: keystroke 0.35s ease, ripple 0.9s ease-out;
}

.composer.asking {
  box-shadow: 0 0 0 4px var(--composer-ring), var(--composer-shadow);
  animation: keystroke-in 0.35s ease, ripple-in 0.9s ease-out;
}

@keyframes keystroke {
  35% { transform: translateY(2px) scale(0.99); }
}

@keyframes keystroke-in {
  35% { transform: translateY(2px) scale(0.99); }
}

@keyframes ripple {
  from { box-shadow: 0 0 0 0 var(--composer-ring-strong), var(--composer-shadow); }
  40% { box-shadow: 0 0 0 8px var(--composer-ring), var(--composer-shadow); }
}

@keyframes ripple-in {
  from { box-shadow: 0 0 0 0 var(--composer-ring-strong), var(--composer-shadow); }
  40% { box-shadow: 0 0 0 8px var(--composer-ring), var(--composer-shadow); }
}

.composer::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: linear-gradient(100deg,
      transparent 20%,
      var(--composer-sheen) 50%,
      transparent 80%);
  background-size: 250% 100%;
  background-position: 120% 0;
  opacity: 0;
  transition: opacity 1.2s ease;
  /* the sweep always runs, invisible at opacity 0, so only the opacity follows the state: stopping it would
     snap the band back and cut the fade-out short */
  animation: sweep 3.2s linear infinite;
}

.composer.working::before {
  opacity: 1;
}

@keyframes sweep {
  from { background-position: 120% 0; }
  to { background-position: -120% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .composer::before {
    animation: none;
    background-position: 50% 0;
  }
}

.composer-icon {
  flex: 0 0 auto;
  font-size: 1rem;
  margin-top: 0.5rem;
  color: var(--composer-icon);
}

.composer-text {
  display: grid;
  flex: 1 1 auto;
  padding: 5px 0;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.375rem;
  color: var(--composer-text);
}

.composer-text > span {
  grid-area: 1 / 1;
}

.composer-sizer {
  visibility: hidden;
}

.composer-placeholder {
  font-weight: 500;
  color: var(--composer-placeholder);
}

/* as wide as the caret, which follows a request until it is sent, so a request wraps where its sizer does */
.composer-sizer:not(.closing)::after {
  content: "";
  display: inline-block;
  width: 3px;
}

.caret {
  display: inline-block;
  width: 2px;
  height: 1.125rem;
  margin-left: 1px;
  vertical-align: -0.1875rem;
  background-color: var(--composer-ink);
  animation: blink 1s step-end infinite;
}

.caret.steady {
  animation: none;
}

@keyframes blink {
  50% { opacity: 0; }
}

/* the session's last word: the composer keeps its place and holds a link */
.composer-closing {
  animation: arrive 0.5s ease both;
}

.composer-link {
  flex: 0 0 auto;
  align-self: center;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 16px;
  border-radius: 16px;
  background-color: #FFF;
  color: var(--composer-to);
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.5rem;
  white-space: nowrap;
  text-decoration: none;
  animation: arrive 0.5s ease 0.1s both;
  transition: box-shadow 0.2s ease;
}

.composer-link:hover {
  color: var(--composer-to);
  box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.3);
}

.composer-link:focus-visible {
  outline: 2px solid #FFF;
  outline-offset: 2px;
}

@keyframes arrive {
  from { opacity: 0; transform: translateY(6px); }
}

.composer-step {
  flex: 0 0 auto;
  align-self: flex-end;
  font-size: 0.875rem;
  line-height: 2rem;
  font-variant-numeric: tabular-nums;
  color: var(--composer-step);
}

.composer-send {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  align-self: flex-end;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: color-mix(in srgb, var(--composer-ink) 16%, transparent);
  color: var(--composer-ink);
  font-size: 1rem;
  transition: background-color 0.3s ease, color 0.3s ease;
}

.composer.asking .composer-send,
.composer.sent .composer-send {
  background-color: var(--composer-ink);
  color: var(--composer-button-ink);
}

.composer.sent .composer-send {
  animation: press 0.35s ease;
}

@keyframes press {
  35% { transform: scale(0.84); }
}

.countdown {
  position: absolute;
  inset: -4px;
  width: 40px;
  height: 40px;
  transform: rotate(-90deg);
  pointer-events: none;
}

.countdown circle {
  fill: none;
  stroke: var(--composer-ink);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: countdown var(--countdown) linear forwards;
}

@keyframes countdown {
  to { stroke-dashoffset: 0; }
}

.spinner {
  display: block;
  width: 16px;
  height: 16px;
  border: 2px solid color-mix(in srgb, var(--composer-button-ink) 35%, transparent);
  border-top-color: var(--composer-button-ink);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (prefers-reduced-motion: reduce) {
  .spinner,
  .composer.asking,
  .composer.sent,
  .composer-closing,
  .composer-link,
  .composer.sent .composer-send {
    animation: none;
  }

  .spinner {
    border-color: var(--composer-button-ink);
  }
}


/* under the code, with the page's window under it */
@media screen and (max-width: 1023px) {
  .composer {
    position: relative;
    bottom: auto;
  }
}

@media screen and (max-width: 760px) {
  .composer {
    margin: 4px 16px 16px;
  }
}

/* phones: compact */
@media screen and (max-width: 600px) {
  .composer {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 12px;
    margin: 4px 12px 16px;
    padding-left: 14px;
  }

  .composer-icon,
  .composer-step {
    display: none;
  }

  .composer-text {
    grid-column: 1;
    grid-row: 1;
  }

  /* the link is this much wider than the send button, so the closing words have less room than a request */
  .composer-sizer.closing {
    padding-right: 140px;
  }

  .composer-link,
  .composer-send {
    grid-column: 2;
    grid-row: 1;
  }
}

/* on narrow phones the link gives up its arrow, so the closing words keep to two rows, as the requests do, down to 360px */
@media (max-width: 389px) {
  .composer-link {
    padding: 4px 12px;
  }

  .composer-sizer.closing {
    padding-right: 109px;
  }

  .composer-link .icon {
    display: none;
  }
}

</style>
