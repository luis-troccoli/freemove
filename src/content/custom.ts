import { readJson, writeJson } from '../storage';
import { MOVES } from './catalog';
import type { Workout } from './types';
import { validateCatalog } from './validate';

// Workouts people build live on their device.
const MINE = 'move.mine';

// Stored data is untrusted: keep only workouts that pass the same checks as the catalog.
const valid = (list: unknown): Workout[] =>
  Array.isArray(list) ? list.filter((w) => w && typeof w.id === 'string' && Array.isArray(w.blocks) && validateCatalog(MOVES, [w]).length === 0) : [];
const upsert = (list: Workout[], w: Workout) => [...list.filter((x) => x.id !== w.id), w];

export const loadMine = () => valid(readJson<unknown>(MINE, [], Array.isArray));
export const saveMine = (w: Workout) => writeJson(MINE, upsert(loadMine(), { ...w, source: 'mine' }));
export const deleteMine = (id: string) => writeJson(MINE, loadMine().filter((w) => w.id !== id));
