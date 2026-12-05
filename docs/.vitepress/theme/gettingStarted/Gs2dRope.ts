/* PROTOTYPE 2d "Camera on a rope": the window's scroll is the only scroll. A position on the track (p, in pixels,
   0 = the moment the stage sticks) maps to what the code pane shows, 1:1: one pixel of scroll moves the code one
   pixel. Every step pans its whole file from the top to the bottom, resting a moment (a "dwell", the code still)
   where each of its bubbles is in view. Between two steps the "handover": the old file keeps rising, 1:1, as it
   fades out; the new file rises in from just below, 1:1, as it fades in. So the code never jumps and never runs
   against the wheel; only the text changes. */

export interface FrameMetrics {
  height: number;        /* the whole file with its bubbles, unclipped */
  tops: number[];        /* per bubble: the top of the first line it is about */
  bottoms: number[];     /* per bubble: the bottom of the bubble itself */
}

export type Segment =
  | { kind: "pan"; start: number; len: number; step: number; a: number; b: number; noteA: number; noteB: number }
  | { kind: "dwell"; start: number; len: number; step: number; cam: number; note: number }
  | { kind: "hand"; start: number; len: number; step: number; prevMax: number };

export interface Rope {
  segments: Segment[];
  total: number;
  /* per step, the track position of its first dwell (where its anchor sits) */
  stepStarts: number[];
  /* the centres of all dwells, for ↑/↓ */
  stops: number[];
}

export interface FrameView {
  index: number;
  cam: number;
  opacity: number;
}

export interface RopeState {
  step: number;
  note: number;
  frames: FrameView[];
  seg: number;           /* the segment p is in, to find the same place again after a re-measure */
  offset: number;        /* p − the segment's start */
  cam: number;           /* the current step's camera */
}

/* where a bubble is in view: its card near the bottom of the pane, the code it is about above it (a block taller than
   the pane was read on the way down; the pause is for the bubble) */
export function focusOf(bottom: number, height: number, max: number) {
  return Math.max(0, Math.min(max, bottom - 0.78 * height));
}

export function buildRope(metrics: (FrameMetrics | undefined)[], notesPerStep: number[], height: number, dwell: number, hand: number): Rope {
  const segments: Segment[] = [];
  const stepStarts: number[] = [];
  const stops: number[] = [];
  let p = 0;
  let prevMax = 0;

  notesPerStep.forEach((count, step) => {
    const m = metrics[step];
    const max = Math.max(0, (m?.height ?? height) - height);

    if (step > 0) {
      segments.push({ kind: "hand", start: p, len: hand, step, prevMax });
      p += hand;
    }

    let cam = 0;

    for (let note = 0; note < count; note++) {
      const focus = Math.max(cam, focusOf(m?.bottoms[note] ?? 0, height, max));

      if (focus > cam + 0.5) {
        segments.push({ kind: "pan", start: p, len: focus - cam, step, a: cam, b: focus, noteA: Math.max(0, note - 1), noteB: note });
        p += focus - cam;
      }

      cam = focus;

      if (note === 0)
        stepStarts.push(p + dwell / 2);

      stops.push(p + dwell / 2);
      segments.push({ kind: "dwell", start: p, len: dwell, step, cam, note });
      p += dwell;
    }

    if (max > cam + 0.5) {
      segments.push({ kind: "pan", start: p, len: max - cam, step, a: cam, b: max, noteA: count - 1, noteB: count - 1 });
      p += max - cam;
    }

    prevMax = max;
  });

  return { segments, total: p, stepStarts, stops };
}

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function evaluate(rope: Rope, notesPerStep: number[], p: number): RopeState {
  const { segments } = rope;
  const position = Math.max(0, Math.min(rope.total, p));
  let index = segments.findIndex(segment => position < segment.start + segment.len);

  if (index < 0)
    index = segments.length - 1;

  const segment = segments[index];
  const offset = position - segment.start;

  if (segment.kind === "pan") {
    const cam = segment.a + offset;
    return { step: segment.step, note: offset < segment.len / 2 ? segment.noteA : segment.noteB, frames: [{ index: segment.step, cam, opacity: 1 }], seg: index, offset, cam };
  }

  if (segment.kind === "dwell")
    return { step: segment.step, note: segment.note, frames: [{ index: segment.step, cam: segment.cam, opacity: 1 }], seg: index, offset, cam: segment.cam };

  /* the handover: both files move up 1:1 with the scroll; the old one is gone a little after the middle, the new one
     is there a little before it */
  const t = offset / segment.len;
  const old = segment.step - 1;
  const frames = [
    { index: old, cam: segment.prevMax + offset, opacity: clamp(1 - t / 0.6) },
    { index: segment.step, cam: offset - segment.len, opacity: clamp((t - 0.4) / 0.6) },
  ];

  return t < 0.5
    ? { step: old, note: notesPerStep[old] - 1, frames, seg: index, offset, cam: frames[0].cam }
    : { step: segment.step, note: 0, frames, seg: index, offset, cam: frames[1].cam };
}

/* after a re-measure (a method unfolded, the window resized): the track position that shows the same step at the same
   camera, so what the reader looks at stays put */
export function locate(before: Rope, state: RopeState, after: Rope): number | undefined {
  const old = before.segments[state.seg];

  if (!old)
    return undefined;

  if (old.kind === "pan") {
    const same = after.segments.find(each => each.kind === "pan" && each.step === old.step && state.cam >= each.a - 0.5 && state.cam <= each.b + 0.5) as Extract<Segment, { kind: "pan" }> | undefined;

    if (same)
      return same.start + Math.max(0, Math.min(same.len, state.cam - same.a));
  }

  if (old.kind === "dwell") {
    const same = after.segments.find(each => each.kind === "dwell" && each.step === old.step && each.note === old.note);

    if (same)
      return same.start + Math.min(same.len, state.offset);
  }

  if (old.kind === "hand") {
    const same = after.segments.find(each => each.kind === "hand" && each.step === old.step);

    if (same)
      return same.start + state.offset / old.len * same.len;
  }

  return undefined;
}
