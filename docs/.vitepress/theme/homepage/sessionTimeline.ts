import type { SessionLine, SessionRound, Token } from "./sessionBuilder";

/* The coding session as a timeline: a frame for every change the window goes through, with the time it comes at.
   agentSession.ts plays it; everything the window shows follows from the frame alone. */

export interface Frame {
  /* when it comes, in ms from the start */
  at: number;
  /* preview: the finished document, until the session first plays; asking: a request arrives in the composer; working: it
     is sent, and the agent edits the code; done: the page shows the result; ended: the composer holds the link to the
     tutorial */
  stage: "preview" | "asking" | "working" | "done" | "ended";
  /* the request in the composer, and how many of its characters are in */
  request: number;
  typed: number;
  /* a wait the composer shows as a ring filling around the send button (a new key starts a new ring) */
  ring?: { key: number; ms: number };
  code: CodeState;
  /* how many requests the page shows the result of */
  page: number;
  /* the window fades out before the session starts over */
  resetting: boolean;
}

export interface CodeState {
  /* the request the code shows: the next one is asked for while the code of the last one is still in view; unset, it is
     the finished document */
  round?: number;
  /* how far its change has come: the replaced lines turn red, the room for an edit's new lines opens, they are typed in,
     the replaced lines close, and the change is taken in */
  change: "before" | "marked" | "opening" | "typing" | "closing" | "accepted";
  /* the last edit with its new lines in, and how many of their characters are typed */
  edit: number;
  typed: number;
  /* how many of the request's new lines the code has scrolled to; unset, it is at the top of the file */
  scrolledTo?: number;
}

export interface ShownLine {
  /* its place in the request's lines, the same from frame to frame */
  key: number;
  kind: SessionLine["kind"];
  /* its height is opening or closing */
  state?: "opening" | "closing";
  /* as an IDE numbers it once the change is taken in, folded lines counted: a removed line has none */
  number?: number;
  tokens: Token[];
  folded: boolean;
}

/* one step of typing code */
const tick = 16;

/* in ms: a request, its code and its page, each in view long enough to read */
const timing = {
  /* the composer comes in before the finished document clears for the session's first play */
  beforeStart: 400,
  /* the first request is in the composer from the start, so the page changes within seconds */
  firstRead: 1200,
  /* the composer empties and is clicked into before the next request types in */
  beforeTyping: 350,
  /* the typed request stays in the composer this long before it sends itself */
  beforeSend: 700,
  /* from the send to the agent's first edit; the code scrolls to it meanwhile */
  working: 400,
  /* the lines an edit replaces turn red before the new ones arrive */
  markRemoved: 400,
  /* the room for the new lines opens */
  openLines: 240,
  /* typing one line, at most, and one edit, at most */
  perLine: 150,
  perEdit: 1400,
  /* the finished diff, a beat before the page changes */
  diffHold: 250,
  /* the new page and the diff that made it are looked at before the diff is taken in */
  resultHold: 3000,
  /* the replaced lines close as the diff is taken in */
  closeLines: 240,
  /* the code, taken in, before the next request types in */
  acceptedHold: 300,
  /* the finished document, with the link to the tutorial */
  endHold: 8000,
  fade: 450
};

/* how long a key takes: a person's uneven rhythm */
function keyDelay(key: string) {
  const delay = 18 + Math.random() * 16;

  if (key === " ")
    return delay + 16 + Math.random() * 24;

  return key === "," ? delay + 90 : delay;
}

/* the finished document: how the window looks until the session first plays, with the first request already in the
   composer, and as it ends */
const finished = (rounds: SessionRound[]): Frame => ({
  at: 0,
  stage: "preview",
  request: 0,
  typed: rounds[0].prompt.length,
  code: { change: "accepted", edit: Infinity, typed: 0 },
  page: rounds.length,
  resetting: false
});

/* the finished session, for a window that does not play it */
export const still = (rounds: SessionRound[]): Frame => ({ ...finished(rounds), stage: "ended" });

/* the whole session; from its end, it goes on at `loopFrom` */
export function buildTimeline(rounds: SessionRound[]) {
  const frames: Frame[] = [];
  let at = 0;

  /* changes the window and leaves it so for `ms` */
  function show(ms: number, { code, ...change }: Partial<Omit<Frame, "code">> & { code?: Partial<CodeState> } = {}) {
    const last = frames.at(-1) ?? finished(rounds);
    frames.push({ ...last, ...change, code: code ? { ...last.code, ...code } : last.code, at });
    at += ms;
  }

  const ring = (ms: number) => ({ key: at, ms });

  function ask(request: number) {
    const { prompt } = rounds[request];

    /* the first request is there from the start: only its click and its wait are played */
    if (request === 0) {
      show(timing.firstRead, {
        stage: "asking", request, typed: prompt.length, ring: ring(timing.firstRead),
        code: { round: 0, change: "before", edit: -1, typed: 0, scrolledTo: undefined },
        page: 0, resetting: false
      });
      return;
    }

    show(timing.beforeTyping, { stage: "asking", request, typed: 0 });

    for (let typed = 1; typed <= prompt.length; typed++)
      show(keyDelay(prompt[typed - 1]), { typed });

    show(timing.beforeSend, { ring: ring(timing.beforeSend) });
  }

  function typeIn(lines: SessionLine[], edit: number) {
    const added = lines.filter(line => line.kind === "added" && line.edit === edit);
    const ticks = Math.max(1, Math.round(Math.min(timing.perLine, timing.perEdit / added.length) / tick));
    let { scrolledTo = 0 } = frames.at(-1)!.code;
    let typed = 0;

    show(timing.openLines, { code: { change: "opening", edit, typed } });

    for (const { length } of added) {
      const end = typed + length;
      scrolledTo++;

      if (!length)
        show(tick * ticks, { code: { change: "typing", scrolledTo } });

      while (typed < end) {
        typed = Math.min(end, typed + Math.ceil(length / ticks));
        show(tick, { code: { change: "typing", typed, scrolledTo } });
      }
    }
  }

  function play(round: number) {
    const { lines, editRows } = rounds[round];
    const replaces = lines.some(line => line.kind === "removed");

    /* the code moves to where the edits go while the agent works, so they then type in place */
    show(timing.working, { stage: "working", ring: undefined, code: { round, change: "before", edit: -1, scrolledTo: 0 } });

    /* every line the request replaces turns red at once, then the new ones arrive in order */
    if (replaces)
      show(timing.markRemoved, { code: { change: "marked" } });

    for (const edit of editRows.keys())
      typeIn(lines, edit);

    show(timing.diffHold);
    show(timing.resultHold, { stage: "done", page: round + 1 });

    if (replaces)
      show(timing.closeLines, { code: { change: "closing" } });

    show(timing.acceptedHold, { code: { change: "accepted" } });
  }

  show(timing.beforeStart);
  show(timing.fade, { resetting: true });
  const loopFrom = frames.length;

  for (const round of rounds.keys()) {
    ask(round);
    play(round);
  }

  show(timing.endHold, { stage: "ended" });
  show(timing.fade, { resetting: true });

  return { frames, loopFrom, duration: at };
}

/* the first `length` characters of a line */
function cut(tokens: Token[], length: number) {
  const shown: Token[] = [];

  for (const { content, style } of tokens) {
    if (length <= 0)
      break;

    shown.push({ content: content.slice(0, length), style });
    length -= content.length;
  }

  return shown;
}

export function linesOf({ lines }: Pick<SessionRound, "lines">, { change, edit, typed }: CodeState) {
  const shown: ShownLine[] = [];
  const isDiff = change !== "before" && change !== "accepted";
  let number = 0;

  for (const [key, line] of lines.entries()) {
    const removed = line.kind === "removed";

    if (removed ? change === "accepted" : line.edit! > edit)
      continue;

    const typing = line.kind === "added" && line.edit === edit;
    const state = typing && change === "opening" ? "opening" : removed && change === "closing" ? "closing" : undefined;

    if (!removed || !isDiff)
      number++;

    shown.push({
      key,
      kind: isDiff ? line.kind : "normal",
      state,
      number: state || removed && isDiff ? undefined : number,
      tokens: typing ? cut(line.tokens, typed) : line.tokens,
      folded: line.folded > 0
    });

    number += line.folded;

    if (typing)
      typed = Math.max(0, typed - line.length);
  }

  return shown;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/* How many lines the code is scrolled by, for each round and its `scrolledTo`, in a window of `height` lines. It moves
   only as far as it must, so the code around an edit stays put. */
export function scrollsOf(rounds: SessionRound[], height: number) {
  let top = 0;

  return rounds.map(({ lines, methodRow, editRows }) => {
    /* once before the edits, so that they fit with a line to spare below (the room under the file may stay empty), the
       first one above all, and not past the first line of their method while an edit leaves room for it */
    for (const row of [editRows.at(-1)!, editRows[0]]) {
      const lowest = row - height + 2;
      top = Math.max(0, lowest > methodRow ? lowest : clamp(top, lowest, methodRow));
    }

    /* then with each new line, where they do not fit */
    const added = [...lines.keys()].filter(row => lines[row].kind === "added");
    return [top, ...added.map(row => top = clamp(top, row - height + 1, row))];
  });
}

/* how many characters the code is moved sideways by in a window of `columns`: only as far as it must */
export const shiftOf = ({ width, maxShift }: SessionRound, columns: number) => clamp(width - columns, 0, maxShift);
