import type { Guide } from '../guides';
import type { Audience, Focus, Gear, Joint, Move, MoveCue, Muscle, Tags, Text } from '../types';

/** One move of the extended library, with everything the app needs about it. */
export interface Entry { move: Move & MoveCue; tags: Tags; muscles: Muscle[]; guide: Guide; audiences: Audience[]; types: string[] }

const pair = ([en, es]: [string, string]): Text => ({ en, es });

/**
 * mv(id, 'focus gear level [joints…]', 'muscles…', 'audiences…', 'types…', name, cue, easier, form, why)
 * Text arguments are [English, Spanish]. Types are keys of WORKOUT_TYPES. A test checks every field.
 */
export function mv(id: string, spec: string, muscles: string, audiences: string, types: string,
  name: [string, string], cue: [string, string], easier: [string, string], form: [string, string], why: [string, string]): Entry {
  const [focus, gear, level, ...loads] = spec.split(' ');
  return {
    move: { id, name: pair(name), cue: pair(cue), easier: pair(easier) },
    tags: { focus: focus as Focus, gear: gear as Gear, level: Number(level) as Tags['level'], loads: loads as Joint[] },
    muscles: muscles.split(' ') as Muscle[],
    guide: { form: pair(form), why: pair(why) },
    audiences: audiences.split(' ') as Audience[],
    types: types.split(' ').filter(Boolean),
  };
}

/** The light part of an entry that loads with the app (lists and filters); the rest loads with the move text. */
export interface IndexEntry { id: string; name: Text; tags: Tags; muscles: Muscle[]; audiences: Audience[]; types: string[] }
export const toIndex = (entries: Entry[]): IndexEntry[] =>
  entries.map((e) => ({ id: e.move.id, name: e.move.name, tags: e.tags, muscles: e.muscles, audiences: e.audiences, types: e.types }));
