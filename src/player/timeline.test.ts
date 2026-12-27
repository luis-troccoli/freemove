import { describe, expect, it } from 'vitest';
import type { Workout } from '../content/types';
import { activeMs, buildTimeline, elapsedMs, pauseClock, positionAt, resumeClock, SET_HOLD_MS, setInfo, skipTo, startClock } from './timeline';

const w: Workout = {
  id: 'w', audience: 'adults', intensity: 1,
  title: { en: '', es: '' }, summary: { en: '', es: '' }, type: { en: '', es: '' },
  blocks: [{ move: 'a', seconds: 30 }, { rest: true, seconds: 10 }, { move: 'b', seconds: 20 }],
};
const t = buildTimeline(w);

describe('timeline', () => {
  it('lays segments end to end', () => {
    expect(t.map((s) => [s.startMs, s.endMs])).toEqual([[0, 30000], [30000, 40000], [40000, 60000]]);
  });
  it('finds the position at start, mid-block, a boundary and past the end', () => {
    expect(positionAt(t, 0)).toEqual({ index: 0, remainingMs: 30000, done: false });
    expect(positionAt(t, 35000)).toEqual({ index: 1, remainingMs: 5000, done: false });
    expect(positionAt(t, 40000)).toEqual({ index: 2, remainingMs: 20000, done: false });
    expect(positionAt(t, 60000).done).toBe(true);
  });
});

describe('lifting sets', () => {
  const lift = buildTimeline({ ...w, blocks: [
    { move: 'a', seconds: 30 }, { rest: true, seconds: 10 },
    { move: 'b', seconds: 40, reps: 10 }, { rest: true, seconds: 60 }, { move: 'b', seconds: 40, reps: 10 }, { rest: true, seconds: 60 }, { move: 'b', seconds: 40, reps: 10 },
    { rest: true, seconds: 60 }, { move: 'c', seconds: 40, reps: 8 },
  ] });
  it('waits on a set instead of counting down its estimate', () => {
    expect(positionAt(lift, 40000 + 5 * 60000).index).toBe(2);
    expect(lift[2].endMs - lift[2].startMs).toBe(SET_HOLD_MS);
  });
  it('numbers the sets of each exercise', () => {
    expect([2, 4, 6].map((i) => setInfo(lift, i))).toEqual([{ set: 1, of: 3 }, { set: 2, of: 3 }, { set: 3, of: 3 }]);
    expect(setInfo(lift, 8)).toEqual({ set: 1, of: 1 });
    expect(setInfo(lift, 0)).toBeNull();
  });
});

describe('clock', () => {
  it('excludes paused time', () => {
    let c = startClock(1000);
    c = pauseClock(c, 11000);
    expect(elapsedMs(c, 99000)).toBe(10000);
    c = resumeClock(c, 21000);
    expect(elapsedMs(c, 26000)).toBe(15000);
  });
  it('skips to the start of a segment', () => {
    const c = skipTo(startClock(0), t, 2, 5000);
    expect(elapsedMs(c, 5000)).toBe(40000);
    expect(positionAt(t, elapsedMs(c, 5000)).index).toBe(2);
  });
  it('credits only real time, not skipped time', () => {
    const c = skipTo(startClock(0), t, 2, 5000);
    expect(activeMs(c, 7000)).toBe(7000);
  });
  it('skipping past the last segment finishes the workout', () => {
    const c = skipTo(startClock(0), t, 3, 5000);
    expect(positionAt(t, elapsedMs(c, 5000)).done).toBe(true);
  });
  it('stays correct after a long gap with no ticks (hidden tab)', () => {
    const c = startClock(0);
    expect(positionAt(t, elapsedMs(c, 45000))).toEqual({ index: 2, remainingMs: 15000, done: false });
  });
});
