import {computed, onMounted, onUnmounted, ref, type Ref} from "vue";
import type {Box, Edit, QuickStartSession} from "./sessionBuilder";
import {foldLines} from "./codeFolding";

/* A simulated session with a coding agent that plays by itself while the window is mostly on screen. Every pause
   stops while the window is not mostly on screen or the tab is hidden, and goes on from where it was; under
   prefers-reduced-motion the finished session is shown still. */

export interface Line {
  text: string;
  kind: "normal" | "removed" | "added";
  /* how many characters of a line being typed are in (unset: all of them) */
  typed?: number;
  /* the line's height is opening or closing (only while nothing else re-renders the code) */
  state?: "opening" | "closing";
}

export interface OpenFile {
  name: string;
  lines: Line[];
}

/* how many lines, and characters of a line, the code window shows (HomePageQuickStart.vue measures them) */
export interface CodeView {
  lines: Ref<number>;
  columns: Ref<number>;
}

type Phase = "idle" | "working" | "editing" | "built" | "done";

const tick = 16;

/* the session's timing, in ms: slow enough to read each request, follow the diff and look at the page */
const timing = {
  /* from the window coming into view to the first request typing in */
  start: 800,
  /* the composer empties and is clicked into (HomePageQuickStart.vue) before the next request types in */
  beforeTyping: 750,
  /* the typed request stays in the composer this long before it sends itself */
  beforeSend: 1400,
  /* from the send to the page zooming in, or the agent's first edit when it stays */
  working: 1000,
  /* the page's flight (1-1.3s, HomePageQuickStart.vue) ends before the agent edits, so the change happens in close-up */
  zoom: 1350,
  /* a file the agent opens comes to the front before it is edited */
  switchFile: 600,
  /* the code scrolls to where an edit goes (HomePageQuickStart.vue, 0.6s) before it is edited */
  scroll: 600,
  /* the lines an edit replaces turn red before the new ones arrive */
  markRemoved: 800,
  /* the room for the new lines opens */
  openLines: 320,
  /* typing one line, at most, and one edit, at most */
  perLine: 170,
  perEdit: 2600,
  /* the finished diff, a beat before the page changes */
  diffHold: 500,
  /* the diff stays, with the page it made, before it is taken in */
  resultHold: 2500,
  /* the replaced lines close as the diff is taken in */
  closeLines: 320,
  /* the code, taken in, stays before the next request types in (the page stays zoomed while it does) */
  acceptedHold: 2500,
  /* after the last request, the code and the page's overview stay before the session fades out and starts over */
  endHold: 7000,
  fade: 450
};

/* how long the next key takes: a person's uneven rhythm */
function keyDelay(typed: string) {
  const last = typed.at(-1);
  const delay = 26 + Math.random() * 24;

  if (last === " ")
    return delay + 40 + Math.random() * 60;

  if (last === "," || last === ".")
    return delay + 140;

  return Math.random() < 0.05 ? delay + 100 + Math.random() * 120 : delay;
}

/* thrown out of a pause once the component is gone, which ends the loop */
const unmounted = Symbol("unmounted");

export function useAgentSession(root: Ref<HTMLElement | null>, session: QuickStartSession, view: CodeView) {
  const { rounds } = session;

  const files = ref<OpenFile[]>([]);
  const active = ref("");
  /* the round the code shows */
  const phase = ref<Phase>("idle");
  const roundIndex = ref(0);
  /* the round whose prompt is in the composer: the next one types in while the previous diff is still shown */
  const promptIndex = ref(0);
  const promptTyped = ref(0);
  /* how many rounds the page shows the result of */
  const applied = ref(0);
  /* the part of the page the viewer is zoomed in on, from a moment after a request is sent until another request
     zooms elsewhere, and the finished document after the last one (none: the page's overview) */
  const zoom = ref<Box>();
  /* the page outlines what the last request changed, from the page changing until the diff is taken in */
  const marked = ref(false);
  /* the method the code shows unfolded (none: nothing folds) */
  const unfold = ref<string>();
  /* the next request is arriving in the composer: from it emptying until it is sent */
  const asking = ref(false);
  /* a wait the composer shows as a ring filling around the send button (the key restarts it) */
  const countdown = ref<{ key: number, ms: number }>();
  /* how many lines the code is scrolled by: a file longer than the window scrolls as an editor does, to where an
     edit goes before it types in, only as far as it must */
  const scrolled = ref(0);
  /* how many characters the code is moved sideways by, where the window is narrower than the edit's lines */
  const shifted = ref(0);
  /* the window is not mostly on screen, so the session and the composer's motion stand still */
  const paused = ref(true);
  /* the reader lets the session play; the pause button turns it off, and the session stands still, undimmed, where it is */
  const playing = ref(true);
  /* there is a session to play: not in the built page, and not with reduced motion */
  const playable = ref(false);
  /* the page is scrolled away from the top; until then the composer is hidden and the session waits */
  const scrolledDown = ref(false);
  /* the session fades out before it starts over */
  const resetting = ref(false);

  const round = computed(() => rounds[roundIndex.value]);
  const prompt = computed(() => rounds[promptIndex.value].prompt);
  const promptText = computed(() => prompt.value.slice(0, promptTyped.value));

  const sent = computed(() => phase.value !== "idle" && promptIndex.value === roundIndex.value);
  const typing = computed(() => !sent.value && promptTyped.value > 0 && promptTyped.value < prompt.value.length);
  /* from the send until the page shows the result: the agent edits and QuestPDF renders */
  const working = computed(() => phase.value === "working" || phase.value === "editing" || phase.value === "built");
  const finished = computed(() => phase.value === "done" && sent.value);

  /* the lines of the file in front, with every method but the one the request works on folded */
  const lines = computed(() => foldLines(files.value.find(file => file.name === active.value)?.lines ?? [], unfold.value));


  /* Edits on the files */

  function resetSession() {
    files.value = session.files.map(({ name, lines }) => ({ name, lines: lines.map(text => ({ text, kind: "normal" as const })) }));
    active.value = session.files[0].name;
    roundIndex.value = 0;
    promptIndex.value = 0;
    promptTyped.value = 0;
    applied.value = 0;
    zoom.value = undefined;
    marked.value = false;
    unfold.value = session.unfold;
    scrolled.value = 0;
    shifted.value = 0;
    asking.value = false;
    countdown.value = undefined;
    phase.value = "idle";
  }

  function acceptDiff() {
    for (const file of files.value)
      file.lines = file.lines.filter(line => line.kind !== "removed").map(line => ({ text: line.text, kind: "normal" as const }));
  }

  /* scrolls the shown line at `index` into the window, only as far as it must, so the code around it stays put */
  function scrollTo(index: number) {
    if (index >= 0)
      scrolled.value = Math.min(Math.max(scrolled.value, index - view.lines.value + 1), index);
  }

  /* moves the code once, before an edit, so all its new lines will fit with a line to spare below (the room under
     the file may stay empty): as little as it must, and not past the signature of the method it is in, or the line
     above the edit, while the edit leaves room for them; returns whether it moved */
  function scrollToEdit(edit: Edit) {
    const { after, remove = 0, add } = edit;
    const at = after === undefined ? 0 : lines.value.findIndex(({ line }) => line.text === after && line.kind === "normal");
    const last = (after === undefined ? 0 : at + Math.max(remove, 1)) + add.length - 1;
    const signature = lines.value.findIndex(({ line }) => line.text === unfold.value);
    const lowest = last - view.lines.value + 2;
    const highest = Math.min(signature >= 0 && signature < at ? signature : at, at - 1);
    const top = Math.max(0, lowest > highest ? lowest : Math.min(Math.max(scrolled.value, lowest), highest));
    const left = shiftFor(edit);
    const moved = top !== scrolled.value || left !== shifted.value;
    scrolled.value = top;
    shifted.value = left;
    return moved;
  }

  /* how far sideways the code goes for an edit: as little as it must for its longest new line to fit, and never past
     where the change starts: the new lines' indent, or the first character that one line replacing another changes */
  function shiftFor({ after, remove = 0, add }: Edit) {
    const written = add.filter(text => text.trim());
    const overflow = Math.max(0, ...written.map(text => text.length)) + 1 - view.columns.value;

    if (overflow <= 0)
      return 0;

    let start = Math.min(...written.map(text => text.length - text.trimStart().length));

    if (remove === 1 && after !== undefined && written.length === 1)
      while (start < after.length && after[start] === written[0][start])
        start++;

    return Math.min(overflow, start);
  }

  /* the file's reactive proxy, added if the edit creates it */
  function open(name: string) {
    if (!files.value.some(file => file.name === name))
      files.value.push({ name, lines: [] });

    return files.value.find(file => file.name === name)!;
  }

  /* marks the replaced lines and returns where the new lines go */
  function prepare(file: OpenFile, { after, remove = 0 }: Edit) {
    if (after === undefined)
      return 0;

    const at = file.lines.findIndex(line => line.text === after && line.kind === "normal");

    for (let index = at; index < at + remove; index++)
      file.lines[index].kind = "removed";

    return at + Math.max(remove, 1);
  }

  function showFinishedSession() {
    resetSession();

    for (const r of rounds) {
      for (const edit of r.edits) {
        const file = open(edit.file);
        const at = prepare(file, edit);
        file.lines.splice(at, 0, ...edit.add.map(text => ({ text, kind: "added" as const })));
        active.value = edit.file;
      }

      acceptDiff();
      unfold.value = r.unfold ?? unfold.value;
    }

    roundIndex.value = rounds.length - 1;
    promptIndex.value = roundIndex.value;
    promptTyped.value = prompt.value.length;
    applied.value = rounds.length;
    zoom.value = session.ending;
    phase.value = "done";
  }


  /* Animation engine: one async loop, paused while the window is not mostly on screen, stopped on unmount */

  let running = false;
  let inView = false;
  let alive = true;
  let observer: IntersectionObserver | undefined;
  let countdowns = 0;

  function sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /* the session plays while the window is mostly on screen in a shown tab and the page is scrolled away from the top:
     on a tall screen the window shows under the hero right after load, before anyone has looked at it */
  function updatePaused() {
    paused.value = !inView || !scrolledDown.value || document.hidden;

    if (!paused.value && !running)
      void loop();
  }

  /* waits ms of time with the window in view and the session playing: a pause cut by scrolling away, or by the pause
     button, goes on where it stopped */
  async function pause(ms: number) {
    let left = ms;

    while (left > 0) {
      if (paused.value || !playing.value) {
        await sleep(100);
      }
      else {
        const slice = Math.min(left, 100);
        await sleep(slice);
        left -= slice;
      }

      if (!alive)
        throw unmounted;
    }
  }

  /* a pause the composer shows filling up */
  async function wait(ms: number) {
    countdown.value = { key: ++countdowns, ms };
    await pause(ms);
    countdown.value = undefined;
  }

  async function askNext(index: number) {
    promptIndex.value = index;
    promptTyped.value = 0;
    asking.value = true;
    await pause(timing.beforeTyping);

    while (promptTyped.value < prompt.value.length) {
      promptTyped.value++;
      await pause(keyDelay(promptText.value));
    }

    await wait(timing.beforeSend);
    asking.value = false;
  }

  async function takeInDiff() {
    marked.value = false;
    const removed = files.value.flatMap(file => file.lines.filter(line => line.kind === "removed"));

    if (removed.length) {
      removed.forEach(line => line.state = "closing");
      await pause(timing.closeLines);
    }

    acceptDiff();
  }

  async function playEdit(edit: Edit) {
    const file = open(edit.file);

    if (active.value !== edit.file) {
      active.value = edit.file;
      await pause(timing.switchFile);
    }

    if (scrollToEdit(edit))
      await pause(timing.scroll);

    const at = prepare(file, edit);

    if (edit.remove)
      await pause(timing.markRemoved);

    const kind: Line["kind"] = edit.after === undefined ? "normal" : "added";
    file.lines.splice(at, 0, ...edit.add.map(text => ({ text, kind, typed: 0, state: "opening" as const })));
    await pause(timing.openLines);

    for (let index = at; index < at + edit.add.length; index++)
      file.lines[index].state = undefined;

    /* the new lines the window shows (one inside a folded method takes no time), as reactive proxies, so each step
       re-renders the window */
    const shown = new Set(lines.value.map(({ line }) => line));
    const added = file.lines.slice(at, at + edit.add.length).filter(line => shown.has(line));
    const lineTicks = Math.max(1, Math.round(Math.min(timing.perLine, timing.perEdit / added.length) / tick));

    for (const line of added) {
      scrollTo(lines.value.findIndex(shown => shown.line === line));

      if (!line.text)
        await pause(tick * lineTicks);

      while (line.typed! < line.text.length) {
        line.typed = Math.min(line.text.length, line.typed! + Math.ceil(line.text.length / lineTicks));
        await pause(tick);
      }
    }
  }

  async function playRound(index: number) {
    roundIndex.value = index;
    phase.value = "working";
    unfold.value = round.value.unfold ?? unfold.value;

    /* the code moves to where the first edit goes while the agent works, so it then types in place */
    if (round.value.edits[0].file === active.value)
      scrollToEdit(round.value.edits[0]);

    await pause(timing.working);

    /* compared by value: two requests may change the same part of the page */
    if (String(round.value.zoom) !== String(zoom.value)) {
      zoom.value = round.value.zoom;
      await pause(timing.zoom);
    }

    phase.value = "editing";
    for (const edit of round.value.edits)
      await playEdit(edit);

    phase.value = "built";
    await pause(timing.diffHold);
    phase.value = "done";
    applied.value = index + 1;
    marked.value = true;
  }

  async function loop() {
    running = true;

    try {
      await pause(timing.start);

      while (alive) {
        for (let index = 0; index < rounds.length; index++) {
          await askNext(index);
          await playRound(index);
          await pause(timing.resultHold);
          await takeInDiff();

          if (index === rounds.length - 1) {
            zoom.value = session.ending;
            await wait(timing.endHold);
          }
          else
            await wait(timing.acceptedHold);
        }

        resetting.value = true;
        await pause(timing.fade);
        resetSession();
        resetting.value = false;
        await pause(timing.fade);
      }
    }
    catch (error) {
      if (error !== unmounted)
        throw error;
    }
  }

  resetSession();

  onMounted(() => {
    scrolledDown.value = window.scrollY > 0;
    window.addEventListener("scroll", onScroll, { passive: true });

    /* nothing waits to start, so nothing is dimmed as paused */
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showFinishedSession();
      paused.value = false;
      return;
    }

    playable.value = true;

    /* mostly on screen: 60% of the window, or of the screen when the window is taller than it */
    observer = new IntersectionObserver(([entry]) => {
      const screen = entry.rootBounds?.height ?? window.innerHeight;
      inView = entry.intersectionRect.height >= 0.6 * Math.min(entry.boundingClientRect.height, screen);
      updatePaused();
    }, { threshold: Array.from({ length: 21 }, (_, index) => index / 20) });

    observer.observe(root.value!);
    document.addEventListener("visibilitychange", updatePaused);
  });

  function onScroll() {
    if (scrolledDown.value === window.scrollY > 0)
      return;

    scrolledDown.value = !scrolledDown.value;

    /* with reduced motion there is no observer, and no session to play */
    if (observer)
      updatePaused();
  }

  onUnmounted(() => {
    alive = false;
    observer?.disconnect();
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", updatePaused);
  });

  return { files, active, lines, promptIndex, promptText, typing, sent, working, finished, applied, zoom, marked, scrolled, shifted, asking, countdown, paused, playing, playable, scrolledDown, resetting, unfold };
}
