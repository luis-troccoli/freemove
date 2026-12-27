import { describe, expect, it } from 'vitest';
import { MOVES, WORKOUTS } from '../content/catalog';
import type { SessionRecord } from '../progress/progress';
import { homePicks } from './Home';

const rec = (workoutId: string, start: number): SessionRecord => ({ workoutId, start, end: start + 6e5, minutes: 10 });
const now = new Date(2026, 10, 13, 12).getTime();

describe('homePicks', () => {
  it('with no history: no continue, one pick per audience plus an adult one', () => {
    const { last, picks } = homePicks([], WORKOUTS, now);
    expect(last).toBeUndefined();
    expect(picks.map((w) => w.audience)).toEqual(['seniors', 'adults', 'kids', 'adults']);
    expect(new Set(picks.map((w) => w.id)).size).toBe(4);
  });
  it('continues the last session and picks four more for the audience you train most', () => {
    const seniors = WORKOUTS.filter((w) => w.audience === 'seniors');
    const { last, picks } = homePicks([rec(seniors[0].id, now - 2e8), rec(seniors[1].id, now - 1e8)], WORKOUTS, now);
    expect(last?.id).toBe(seniors[1].id);
    expect(picks).toHaveLength(4);
    expect(picks.every((w) => w.audience === 'seniors' && w.id !== last?.id)).toBe(true);
  });
  it('ignores history for sessions that no longer exist, and keeps the move of the day for the whole day', () => {
    expect(homePicks([rec('deleted-one', now)], WORKOUTS, now).last).toBeUndefined();
    const a = homePicks([], WORKOUTS, now).move, b = homePicks([], WORKOUTS, now + 3 * 36e5).move;
    expect(a).toBe(b);
    expect(MOVES).toContain(a);
  });
});

describe('homePicks with your own sessions', () => {
  it('never suggests your own sessions as picks', () => {
    const mine = { ...WORKOUTS[0], id: 'mine-1', source: 'mine' as const };
    const { picks } = homePicks([rec('mine-1', now)], [mine, ...WORKOUTS], now);
    expect(picks.some((w) => w.source === 'mine')).toBe(false);
  });
});
