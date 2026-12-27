export type BreathStep = 'in' | 'hold' | 'out';
export type Steps = readonly (readonly [BreathStep, number])[];
/** Ready-made patterns as [step, seconds] cycles. Each starts with an in-breath. */
export const PATTERNS = {
  calm: [['in', 4], ['out', 6]],
  box: [['in', 4], ['hold', 4], ['out', 4], ['hold', 4]],
  '478': [['in', 4], ['hold', 7], ['out', 8]],
} as const satisfies Record<string, Steps>;
export type Pattern = keyof typeof PATTERNS | 'custom';

/** A custom pattern from its four times (seconds): in, hold, out, hold. Zero-second holds drop out. */
export const customSteps = ([i, h1, o, h2]: readonly number[]): Steps =>
  ([['in', i], ['hold', h1], ['out', o], ['hold', h2]] as const).filter(([, n]) => n > 0);

/**
 * Where a session is `sec` seconds in: the step, seconds left in it, how long it lasts,
 * and whether the lungs are full (in-breath, or a hold after one), which sets the circle's size.
 */
export function breathAt(steps: Steps, sec: number) {
  const live = steps.filter(([, n]) => n > 0);
  const cycle = live.reduce((s, [, n]) => s + n, 0);
  if (!cycle) return { step: 'in' as BreathStep, left: 0, length: 0, full: false };
  let t = ((sec % cycle) + cycle) % cycle;
  let full = false;
  for (const [step, n] of live) {
    if (step !== 'hold') full = step === 'in';
    if (t < n) return { step, left: n - t, length: n, full };
    t -= n;
  }
  throw new Error('unreachable');
}
