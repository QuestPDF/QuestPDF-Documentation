<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import type { QuickStartSession } from "./sessionBuilder";
import { type CodeState, linesOf, scrollsOf, shiftOf } from "./sessionTimeline";

/* The quick start's code window: the lines of one state of the session, scrolled to the ones being edited. */

const props = defineProps<{ session: QuickStartSession; code: CodeState; file: string }>();

const pane = ref<HTMLElement | null>(null);
const probe = ref<HTMLElement | null>(null);
/* how many lines and characters the pane shows, measured once mounted (narrow layouts show fewer) */
const height = ref(props.session.lines);
const columns = ref(Infinity);

const round = computed(() => props.code.round === undefined ? undefined : props.session.rounds[props.code.round]);
const lines = computed(() => linesOf(round.value ?? props.session.finished, props.code));
const scrolls = computed(() => scrollsOf(props.session.rounds, height.value));

const position = computed(() => {
  const { round: index, scrolledTo } = props.code;
  return index === undefined || scrolledTo === undefined
    ? { top: 0, left: 0 }
    : { top: scrolls.value[index][scrolledTo], left: shiftOf(props.session.rounds[index], columns.value) };
});

/* a line's text starts after the line's 24px padding, the gutter and its 12px margin, and keeps 4px on the right */
function measure() {
  const box = pane.value;
  if (!box || !probe.value)
    return;

  const lineHeight = parseFloat(getComputedStyle(box).lineHeight);
  const ch = probe.value.getBoundingClientRect().width;
  height.value = Math.max(1, Math.round(box.clientHeight / lineHeight));
  columns.value = Math.floor((box.clientWidth - 40) / ch) - props.session.digits;
}

let observer: ResizeObserver | undefined;

onMounted(() => {
  observer = new ResizeObserver(measure);
  observer.observe(pane.value!);
  void document.fonts.ready.then(measure);
});

onUnmounted(() => observer?.disconnect());
</script>

<template>
  <div class="code-source" :style="{ '--session-lines': session.lines, '--gutter-digits': session.digits, '--scroll': position.top, '--shift': position.left }">
    <!-- the markup Shiki writes; no line breaks between the tags, as a pre shows them -->
    <pre ref="pane" class="shiki" tabindex="0" role="region" :aria-label="`${file}, source code`"><code><span
      v-for="line of lines" :key="`${code.round ?? 'finished'}-${line.key}`" class="line" :class="[line.kind !== 'normal' && `line-${line.kind}`, line.state && `line-${line.state}`]"><span
        class="gutter">{{ line.number ?? " " }}</span><span
        class="text"><span v-for="(token, index) of line.tokens" :key="index" :style="token.style">{{ token.content }}</span><span v-if="line.folded" class="fold">{ … }</span></span></span></code><span ref="probe" class="probe" aria-hidden="true">0</span></pre>
  </div>
</template>

<style scoped>

/* the code keeps its height through the session; a longer file scrolls by --scroll, and where the window is narrower than
   an edit, its lines move sideways by --shift */
@property --shift {
  syntax: "<number> | <length>";
  inherits: true;
  initial-value: 0;
}

/* The page beside the code is as tall as the code, so the taller the code, the larger the page. It takes the height the
   screen has left, in whole lines: 204px go to the site's bar, the window's title bar and the composer, all but the
   margin under it. */
.code-source {
  --code-height: clamp(26lh, round(down, 100svh - 204px, 1lh), 36lh);

  flex-grow: 1;
  padding-bottom: 12px;
  font-size: 0.875rem;
  line-height: 1.5;
  transition: opacity 0.45s ease, --shift 0.6s ease;
}

.code-source pre {
  height: min(var(--session-lines) * 1lh, var(--code-height));
  overflow-x: auto;
  overflow-y: hidden;
}

/* inside its edge, where the panel does not clip it */
.code-source pre:focus-visible {
  outline: var(--focus-ring);
  outline-offset: -2px;
}

.code-source .probe {
  position: absolute;
  visibility: hidden;
  pointer-events: none;
}

.code-source code {
  display: block;
  translate: 0 calc(var(--scroll) * -1lh);
  transition: translate 0.6s ease;
}

/* the lines' rules start with .code-source to win over the site's own for highlighted code */

/* lines are blocks, so the room for new lines can open in one move before they type in */
.code-source .line {
  display: block;
  width: max-content;
  min-width: 100%;
  min-height: 1lh;
  padding: 0 4px 0 24px;
}

/* the code moves under the line numbers, so the part moved past the text's start is cut off */
.code-source .text {
  display: inline-block;
  translate: calc(var(--shift) * -1ch) 0;
  clip-path: inset(-4px 0 -4px calc(var(--shift) * 1ch));
}

/* a blank slot holds a space, so every line keeps one baseline */
.code-source .gutter {
  display: inline-block;
  width: calc(var(--gutter-digits) * 1ch);
  margin-right: 12px;
  text-align: right;
  color: var(--code-gutter);
  user-select: none;
}

.code-source .line-opening {
  overflow: hidden;
  animation: line-open 0.3s ease both;
}

.code-source .line-closing {
  overflow: hidden;
  animation: line-close 0.3s ease both;
}

@keyframes line-open {
  from { height: 0; min-height: 0; }
  to { height: 1lh; min-height: 0; }
}

@keyframes line-close {
  from { height: 1lh; min-height: 0; }
  to { height: 0; min-height: 0; }
}

.code-source .line-removed {
  background-color: #F4433622;
  box-shadow: inset 3px 0 0 #F44336AA;
}

.code-source .line-added {
  background-color: #4CAF5022;
  box-shadow: inset 3px 0 0 #4CAF50AA;
}

.code-source .fold {
  margin-left: 6px;
  padding: 0 6px;
  border-radius: 4px;
  background-color: var(--surface-inner);
  color: var(--code-gutter);
}

@media screen and (max-width: 1343px) {
  .code-source {
    font-size: 0.8125rem;
  }
}

/* the page's window is under the code here; the code shows fewer lines, so the code, the request and the page fit on one
   screen */
@media screen and (max-width: 1023px) {
  .code-source {
    --code-height: 16lh;

    padding-top: 12px;
  }
}

@media screen and (max-width: 760px) {
  .code-source {
    --code-height: 12lh;

    font-size: 0.75rem;
  }
}

/* phones: tighter line numbers */
@media screen and (max-width: 600px) {
  .code-source {
    padding-top: 16px;
  }

  .code-source .line {
    padding-left: 12px;
  }

  .code-source .gutter {
    margin-right: 8px;
  }
}

</style>
