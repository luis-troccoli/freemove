import { readJson, writeJson } from '../storage';

/** One logged set. Weight in pounds; 0 means bodyweight. Kept on the device only, like the rest of progress. */
// shortcut: pounds only (US libraries); add a kg setting if libraries outside the US sign up.
export interface LiftEntry { move: string; weight: number; reps: number; at: number }

const KEY = 'move.lifts';
const isEntries = (v: unknown): v is LiftEntry[] =>
  Array.isArray(v) && v.every((e) => e && typeof e.move === 'string' && Number.isFinite(e.weight) && Number.isFinite(e.reps) && typeof e.at === 'number');

export const loadLifts = () => readJson<LiftEntry[]>(KEY, [], isEntries);
export const logLift = (e: LiftEntry) => writeJson(KEY, [...loadLifts(), e]);

/** Best = heaviest weight, more reps breaking a tie. Last = the most recent set. */
export function liftStats(entries: LiftEntry[], move: string) {
  const mine = entries.filter((e) => e.move === move);
  if (!mine.length) return null;
  const best = mine.reduce((b, e) => (e.weight > b.weight || (e.weight === b.weight && e.reps > b.reps) ? e : b));
  const last = mine.reduce((l, e) => (e.at >= l.at ? e : l));
  return { best, last, sets: mine.length };
}

/** Progressive overload: hit every target rep last time → a little heavier; otherwise stay and build reps. */
export function suggestWeight(last: LiftEntry | undefined, targetReps: number) {
  if (!last) return null;
  if (last.weight === 0 || last.reps < targetReps) return last.weight;
  return last.weight + (last.weight < 15 ? 2.5 : 5);
}

/** Every lifted move with its best and last set, most recently trained first. */
export function liftSummary(entries: LiftEntry[]) {
  return [...new Set(entries.map((e) => e.move))]
    .map((move) => ({ move, ...liftStats(entries, move)! }))
    .sort((a, b) => b.last.at - a.last.at);
}
