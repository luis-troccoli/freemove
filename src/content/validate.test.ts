import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MOVES, TAGS, WORKOUTS } from './catalog';
import type { Workout } from './types';
import { validateCatalog } from './validate';

const base: Workout = {
  id: 'w', audience: 'adults', intensity: 1,
  title: { en: 'T', es: 'T' }, summary: { en: 'S', es: 'S' }, type: { en: 'X', es: 'X' },
  blocks: [{ move: 'squat', seconds: 30 }],
};

describe('validateCatalog', () => {
  it('accepts the shipped catalog', () => {
    expect(validateCatalog(MOVES, WORKOUTS)).toEqual([]);
  });
  it('every move image and clip exists in public/', () => {
    const missing = MOVES.flatMap((m) => [m.image, m.media]).filter((p) => p && !existsSync(`public${p}`));
    expect(missing).toEqual([]);
  });
  it('every original catalog move is used by at least one workout (library moves need not be)', () => {
    const used = new Set(WORKOUTS.flatMap((w) => w.blocks.flatMap((b) => ('move' in b ? [b.move] : []))));
    const library = new Set(LIBRARY.map((e) => e.move.id));
    expect(MOVES.filter((m) => !used.has(m.id) && !library.has(m.id)).map((m) => m.id)).toEqual([]);
  });
  it('every move has generator tags, and no tag points at a missing move', () => {
    expect(MOVES.filter((m) => !TAGS[m.id]).map((m) => m.id)).toEqual([]);
    expect(Object.keys(TAGS).filter((id) => !MOVES.some((m) => m.id === id))).toEqual([]);
  });
  it('flags an unknown move', () => {
    expect(validateCatalog(MOVES, [{ ...base, blocks: [{ move: 'nope', seconds: 30 }] }])).toEqual(['workout w: unknown move nope']);
  });
  it('flags an empty Spanish string', () => {
    expect(validateCatalog(MOVES, [{ ...base, title: { en: 'T', es: ' ' } }])).toEqual(['workout w: title missing a language']);
  });
  it('flags a block with no duration', () => {
    expect(validateCatalog(MOVES, [{ ...base, blocks: [{ rest: true, seconds: 0 }] }])).toEqual(['workout w: block 0 has no duration']);
  });
});

import { benefitsOf } from './benefits';
import { moveAudiences, MUSCLES } from './catalog';
describe('move library', () => {
  it('gives every move muscles, at least one benefit and an audience', () => {
    for (const m of MOVES) {
      expect(MUSCLES[m.id]?.length, m.id).toBeGreaterThan(0);
      expect(benefitsOf(m.id).length, m.id).toBeGreaterThan(0);
      expect(moveAudiences(m.id).length, m.id).toBeGreaterThan(0);
    }
    expect(Object.keys(MUSCLES).filter((id) => !MOVES.some((m) => m.id === id))).toEqual([]);
  });
});

import { GUIDES } from './guides';
import { loadMoveText, moveText } from './text';
describe('move text', () => {
  it('has a cue, easier version, form tips and a benefit for every move, in both languages, once loaded', async () => {
    await loadMoveText();
    for (const m of MOVES) {
      const t = moveText(m.id);
      expect(t, m.id).toBeTruthy();
      for (const x of [t!.cue, t!.easier, t!.form, t!.why]) expect(x.en.trim() && x.es.trim(), m.id).toBeTruthy();
    }
    expect(Object.keys(GUIDES).filter((id) => !MOVES.some((m) => m.id === id))).toEqual([]);
  });
});

import LIBRARY_INDEX from './library-index.json';
import { toIndex } from './library/define';
describe('library index', () => {
  it('matches the library files (run "npm run gen:moves" after adding or editing moves)', () => {
    expect(LIBRARY_INDEX).toEqual(toIndex(LIBRARY));
  });
});

import { LIBRARY } from './library';
import { WORKOUT_TYPES } from './catalog';
describe('extended library', () => {
  const FOCUS = ['legs', 'upper', 'core', 'cardio', 'stretch', 'balance'], GEAR = ['none', 'chair', 'mat', 'dumbbells', 'bar'];
  const JOINTS = ['knees', 'back', 'shoulders', 'wrists'], AUD = ['seniors', 'adults', 'kids'];
  const MUSC = ['quads', 'hamstrings', 'glutes', 'calves', 'hips', 'core', 'back', 'upperBack', 'chest', 'shoulders', 'biceps', 'triceps', 'forearms', 'neck', 'heart'];
  it('has unique ids across the whole catalog', () => {
    const ids = MOVES.map((m) => m.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });
  it('has valid tags, muscles, audiences, types and text in both languages', () => {
    for (const e of LIBRARY) {
      const id = e.move.id;
      expect(/^[a-z0-9-]+$/.test(id), id).toBe(true);
      expect(FOCUS.includes(e.tags.focus) && GEAR.includes(e.tags.gear) && [1, 2, 3].includes(e.tags.level), id).toBe(true);
      expect(e.tags.loads.every((j) => JOINTS.includes(j)), id).toBe(true);
      expect(e.muscles.length > 0 && e.muscles.every((x) => MUSC.includes(x)), id).toBe(true);
      expect(e.audiences.length > 0 && e.audiences.every((a) => AUD.includes(a)), id).toBe(true);
      expect(e.types.length > 0 && e.types.every((k) => k in WORKOUT_TYPES), id).toBe(true);
      for (const t of [e.move.name, e.move.cue, e.move.easier, e.guide.form, e.guide.why]) expect(t.en.trim() && t.es.trim(), id).toBeTruthy();
    }
  });
});

import { moveTypes, movesForType } from './catalog';
describe('library lookups', () => {
  it('moveTypes agrees with movesForType for every move', () => {
    for (const k of Object.keys(WORKOUT_TYPES)) {
      const ids = new Set(movesForType(k).map((m) => m.id));
      for (const m of MOVES) expect(moveTypes(m.id).includes(k), `${m.id} ${k}`).toBe(ids.has(m.id));
    }
  });
  it('filtering the whole library stays fast as it grows', () => {
    // Budget is generous on purpose; the old per-move scan took ~600 ms for one filter at 1,075 moves.
    const start = performance.now();
    for (const k of Object.keys(WORKOUT_TYPES)) MOVES.filter((m) => moveTypes(m.id).includes(k) && moveAudiences(m.id).includes('adults'));
    expect(performance.now() - start).toBeLessThan(50);
  });
});
