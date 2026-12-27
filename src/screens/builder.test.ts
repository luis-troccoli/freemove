import { describe, expect, it } from 'vitest';
import type { Workout } from '../content/types';
import { validateCatalog } from '../content/validate';
import { MOVES } from '../content/catalog';
import { blocksFrom, itemsFrom } from './Builder';

const w: Workout = {
  id: 'x', audience: 'adults', intensity: 2, title: { en: 'X', es: 'X' }, summary: { en: 'S', es: 'S' }, type: { en: 'Custom', es: 'Personalizado' },
  blocks: [
    { move: 'march-in-place', seconds: 60 }, { rest: true, seconds: 30 },
    { move: 'goblet-squat', reps: 10, seconds: 40, weight: 20 }, { rest: true, seconds: 30 }, { move: 'goblet-squat', reps: 10, seconds: 40, weight: 20 },
    { rest: true, seconds: 30 }, { move: 'plank', reps: 5, seconds: 20 },
  ],
};

describe('Build my own items', () => {
  it('turns a session into items and back without changing it', () => {
    const { items, restSec } = itemsFrom(w);
    expect(items.map((i) => [i.move, i.mode, i.sets, i.weight])).toEqual([['march-in-place', 'time', 3, 0], ['goblet-squat', 'reps', 2, 20], ['plank', 'reps', 1, 0]]);
    expect(blocksFrom(items, restSec)).toEqual(w.blocks);
  });
  it('lets any move switch to reps with a weight, and the result passes catalog checks', () => {
    const blocks = blocksFrom([{ move: 'squat', mode: 'reps', seconds: 40, sets: 2, reps: 12, weight: 15 }], 45);
    expect(blocks).toEqual([{ move: 'squat', reps: 12, seconds: 48, weight: 15 }, { rest: true, seconds: 45 }, { move: 'squat', reps: 12, seconds: 48, weight: 15 }]);
    expect(validateCatalog(MOVES, [{ ...w, blocks }])).toEqual([]);
    expect(validateCatalog(MOVES, [{ ...w, blocks: [{ move: 'squat', reps: 5, seconds: 20, weight: -3 }] }])).toEqual(['workout x: block 0 has bad weight']);
  });
});
