import { afterEach, describe, expect, it, vi } from 'vitest';
import { liftStats, liftSummary, loadLifts, logLift, suggestWeight, type LiftEntry } from './lifts';

const e = (move: string, weight: number, reps: number, at: number): LiftEntry => ({ move, weight, reps, at });
const log = [e('db-curl', 15, 10, 1), e('db-curl', 20, 6, 2), e('db-curl', 20, 8, 3), e('db-curl', 15, 12, 4), e('db-row', 25, 10, 5)];
afterEach(() => vi.unstubAllGlobals());

describe('lift stats', () => {
  it('best is the heaviest weight, more reps breaking a tie; last is the most recent', () => {
    const s = liftStats(log, 'db-curl')!;
    expect(s.best).toEqual(e('db-curl', 20, 8, 3));
    expect(s.last).toEqual(e('db-curl', 15, 12, 4));
    expect(s.sets).toBe(4);
  });
  it('is null for a move never lifted', () => {
    expect(liftStats(log, 'goblet-squat')).toBeNull();
  });
  it('summarizes each move, most recent first', () => {
    expect(liftSummary(log).map((r) => r.move)).toEqual(['db-row', 'db-curl']);
  });
});

describe('suggestWeight', () => {
  it('adds weight after hitting every rep, small steps for light weights', () => {
    expect(suggestWeight(e('m', 20, 10, 1), 10)).toBe(25);
    expect(suggestWeight(e('m', 10, 12, 1), 10)).toBe(12.5);
  });
  it('stays at the same weight when reps fell short, or for bodyweight', () => {
    expect(suggestWeight(e('m', 20, 7, 1), 10)).toBe(20);
    expect(suggestWeight(e('m', 0, 15, 1), 10)).toBe(0);
    expect(suggestWeight(undefined, 10)).toBeNull();
  });
});

describe('storage', () => {
  it('appends sets and ignores corrupt data', () => {
    const data: Record<string, string> = { 'move.lifts': '[{"move":1}]' };
    vi.stubGlobal('localStorage', { getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => { data[k] = v; } });
    expect(loadLifts()).toEqual([]);
    logLift(e('db-curl', 15, 10, 1));
    expect(loadLifts()).toEqual([e('db-curl', 15, 10, 1)]);
  });
});
