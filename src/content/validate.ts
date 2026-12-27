import { isRest, type Move, type Text, type Workout } from './types';

const missingLang = (t: Text) => !t.en?.trim() || !t.es?.trim();

/** Returns one message per problem; an empty array means the catalog is valid. */
export function validateCatalog(moves: Move[], workouts: Workout[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const m of moves) {
    if (ids.has(m.id)) errors.push(`move ${m.id}: duplicate id`);
    ids.add(m.id);
    // The how-to text is checked by the "move text" tests; lists only need a name.
    if (missingLang(m.name)) errors.push(`move ${m.id}: name missing a language`);
  }
  const workoutIds = new Set<string>();
  for (const w of workouts) {
    if (workoutIds.has(w.id)) errors.push(`workout ${w.id}: duplicate id`);
    workoutIds.add(w.id);
    for (const field of ['title', 'summary', 'type'] as const) {
      if (missingLang(w[field])) errors.push(`workout ${w.id}: ${field} missing a language`);
    }
    if (w.blocks.length === 0) errors.push(`workout ${w.id}: no blocks`);
    w.blocks.forEach((b, i) => {
      if (!(b.seconds > 0)) errors.push(`workout ${w.id}: block ${i} has no duration`);
      if (!isRest(b) && !ids.has(b.move)) errors.push(`workout ${w.id}: unknown move ${b.move}`);
      if (!isRest(b) && b.reps !== undefined && !(Number.isInteger(b.reps) && b.reps > 0 && b.reps <= 100)) errors.push(`workout ${w.id}: block ${i} has bad reps`);
      if (!isRest(b) && b.weight !== undefined && !(typeof b.weight === 'number' && b.weight >= 0 && b.weight <= 1000)) errors.push(`workout ${w.id}: block ${i} has bad weight`);
    });
  }
  return errors;
}
