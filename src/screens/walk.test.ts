import { describe, expect, it } from 'vitest';
import { validateCatalog } from '../content/validate';
import { MOVES } from '../content/catalog';
import { workoutSeconds } from '../content/types';
import { PACES, walkWorkout } from './walk';

describe('walkWorkout', () => {
  it('lasts exactly the chosen time and uses real moves, for every pace', () => {
    for (const p of PACES) for (const m of [5, 10, 17, 30]) {
      const w = walkWorkout(p, m);
      expect(workoutSeconds(w)).toBe(m * 60);
      expect(validateCatalog(MOVES, [w])).toEqual([]);
    }
  });
  it('ends with an easy minute from 10 minutes up', () => {
    expect(walkWorkout('brisk', 5).blocks).toHaveLength(1);
    expect(walkWorkout('brisk', 10).blocks.at(-1)).toEqual({ move: 'walk-and-talk', seconds: 60 });
  });
});
