import type { Block, Workout } from '../content/types';

export interface Segment { block: Block; startMs: number; endMs: number }

/** A lifting set waits for "Set done"; after this long it moves on by itself (someone walked away). */
export const SET_HOLD_MS = 10 * 60 * 1000;

export function buildTimeline(w: Workout): Segment[] {
  let t = 0;
  return w.blocks.map((block) => {
    const ms = 'reps' in block && block.reps ? SET_HOLD_MS : block.seconds * 1000;
    const seg = { block, startMs: t, endMs: t + ms };
    t = seg.endMs;
    return seg;
  });
}

/** Which set of a lift this block is: consecutive sets of the same move, with rests between, count as one exercise. */
export function setInfo(t: Segment[], index: number) {
  const repsOf = (i: number) => { const b = t[i]?.block; return b && 'move' in b && b.reps ? b.move : null; };
  const move = repsOf(index);
  if (!move) return null;
  const same = (i: number) => repsOf(i) === move;
  const isRestAt = (i: number) => t[i] && 'rest' in t[i].block;
  let first = index;
  while (first - 2 >= 0 && isRestAt(first - 1) && same(first - 2)) first -= 2;
  let last = index;
  while (last + 2 < t.length && isRestAt(last + 1) && same(last + 2)) last += 2;
  return { set: (index - first) / 2 + 1, of: (last - first) / 2 + 1 };
}

export function positionAt(t: Segment[], elapsed: number) {
  const index = t.findIndex((s) => elapsed < s.endMs);
  if (index === -1) return { index: t.length - 1, remainingMs: 0, done: true };
  return { index, remainingMs: t[index].endMs - Math.max(0, elapsed), done: false };
}

// Clock works from timestamps, so a hidden tab or locked phone resumes at the right spot.
export interface Clock { startedAt: number; pausedAt: number | null; pausedMs: number; offsetMs: number }

export const startClock = (now: number): Clock => ({ startedAt: now, pausedAt: null, pausedMs: 0, offsetMs: 0 });

/** Real time spent moving: excludes pauses and skips. This is what progress and health get credited. */
export const activeMs = (c: Clock, now: number) => (c.pausedAt ?? now) - c.startedAt - c.pausedMs;

/** Position in the workout: active time plus skips. */
export const elapsedMs = (c: Clock, now: number) => activeMs(c, now) + c.offsetMs;

export const pauseClock = (c: Clock, now: number): Clock => (c.pausedAt === null ? { ...c, pausedAt: now } : c);

export const resumeClock = (c: Clock, now: number): Clock =>
  c.pausedAt === null ? c : { ...c, pausedAt: null, pausedMs: c.pausedMs + (now - c.pausedAt) };

export const skipTo = (c: Clock, t: Segment[], index: number, now: number): Clock => {
  const target = index >= t.length ? t[t.length - 1].endMs : t[index].startMs;
  return { ...c, offsetMs: c.offsetMs + target - elapsedMs(c, now) };
};
