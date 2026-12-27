import { describe, expect, it } from 'vitest';
import { breathAt, customSteps, PATTERNS } from './breath';

describe('breathAt', () => {
  it('walks through a 4-6 calm cycle and wraps around', () => {
    expect(breathAt(PATTERNS.calm, 0)).toEqual({ step: 'in', left: 4, length: 4, full: true });
    expect(breathAt(PATTERNS.calm, 3)).toEqual({ step: 'in', left: 1, length: 4, full: true });
    expect(breathAt(PATTERNS.calm, 4)).toEqual({ step: 'out', left: 6, length: 6, full: false });
    expect(breathAt(PATTERNS.calm, 10)).toEqual({ step: 'in', left: 4, length: 4, full: true });
  });
  it('keeps the lungs full on a hold after breathing in, empty after breathing out', () => {
    expect(breathAt(PATTERNS.box, 4)).toMatchObject({ step: 'hold', full: true });
    expect(breathAt(PATTERNS.box, 12)).toMatchObject({ step: 'hold', full: false });
    expect(breathAt(PATTERNS['478'], 11)).toEqual({ step: 'out', left: 8, length: 8, full: false });
  });
  it('custom patterns skip zero-second holds and survive all zeros', () => {
    const s = customSteps([5, 0, 7, 0]);
    expect(s).toEqual([['in', 5], ['out', 7]]);
    expect(breathAt(s, 5)).toMatchObject({ step: 'out', left: 7 });
    expect(breathAt(customSteps([0, 0, 0, 0]), 3)).toMatchObject({ left: 0 });
  });
});
