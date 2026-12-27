import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadHistory, summarize, type SessionRecord } from './progress';

// Wednesday 2026-10-28, 18:00 local
const now = new Date(2026, 9, 28, 18).getTime();
const at = (month: number, day: number, minutes = 10): SessionRecord => {
  const start = new Date(2026, month, day, 9).getTime();
  return { workoutId: 'w', start, end: start + minutes * 60000, minutes };
};

describe('summarize', () => {
  it('handles empty history', () => {
    expect(summarize([], now)).toEqual({ minutesThisWeek: 0, streakDays: 0, total: 0 });
  });
  it('counts minutes since Monday only', () => {
    expect(summarize([at(9, 25, 30), at(9, 26, 12), at(9, 28, 8)], now).minutesThisWeek).toBe(20);
  });
  it('counts consecutive days ending today', () => {
    expect(summarize([at(9, 26), at(9, 27), at(9, 28)], now).streakDays).toBe(3);
  });
  it('keeps a streak that ended yesterday', () => {
    expect(summarize([at(9, 26), at(9, 27)], now).streakDays).toBe(2);
  });
  it('breaks the streak on a missed day', () => {
    expect(summarize([at(9, 24), at(9, 26)], now).streakDays).toBe(0);
  });
});

describe('loadHistory', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('returns [] for corrupt storage', () => {
    vi.stubGlobal('localStorage', { getItem: () => '{not json', setItem: () => {} });
    expect(loadHistory()).toEqual([]);
  });
  it('returns [] when storage throws', () => {
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('blocked'); }, setItem: () => {} });
    expect(loadHistory()).toEqual([]);
  });
});

import { dayKey, daysAgo } from '../storage';
describe('daysAgo', () => {
  it('steps by calendar day across a clock change', () => {
    const now = new Date(2026, 10, 12, 0, 30).getTime(); // 12 Nov, after the 1 Nov change in the US
    const days = Array.from({ length: 28 }, (_, i) => dayKey(daysAgo(now, 27 - i)));
    expect(new Set(days).size).toBe(28);
    expect(days[0]).toBe('2026-10-16');
  });
});
