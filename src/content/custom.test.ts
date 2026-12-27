import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { deleteMine, loadMine, saveMine } from './custom';
import type { Workout } from './types';

const w: Workout = {
  id: 'w1', audience: 'adults', intensity: 1, title: { en: 'Mine', es: 'Mío' }, summary: { en: 'S', es: 'S' },
  type: { en: 'Custom', es: 'Personalizado' }, blocks: [{ move: 'squat', seconds: 40 }],
};
let data: Record<string, string>;
beforeEach(() => {
  data = {};
  vi.stubGlobal('localStorage', { getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => { data[k] = v; } });
});
afterEach(() => vi.unstubAllGlobals());

describe('custom workouts', () => {
  it('saves, replaces and deletes my workouts', () => {
    saveMine(w);
    saveMine({ ...w, title: { en: 'Renamed', es: 'Renombrado' } });
    expect(loadMine()).toEqual([{ ...w, title: { en: 'Renamed', es: 'Renombrado' }, source: 'mine' }]);
    deleteMine('w1');
    expect(loadMine()).toEqual([]);
  });
  it('drops stored workouts that fail catalog checks', () => {
    data['move.mine'] = JSON.stringify([w, { ...w, id: 'bad', blocks: [{ move: 'not-a-move', seconds: 30 }] }, 'junk']);
    expect(loadMine().map((x) => x.id)).toEqual(['w1']);
  });
});
