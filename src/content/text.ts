import { useEffect, useState } from 'react';
import { CORE_MOVES } from './catalog';
import { GUIDES } from './guides';
import type { MoveText } from './types';

// Core moves' text ships with the app; the library's text is a separate chunk loaded on first need.
const cache = new Map<string, MoveText>(CORE_MOVES.map((m) => [m.id, { cue: m.cue, easier: m.easier, ...GUIDES[m.id] }]));
let pending: Promise<void> | undefined;

/** The move's how-to text if it is already loaded. */
export const moveText = (id: string): MoveText | undefined => cache.get(id);

/** Loads every library move's text once; a failed load (offline) can be retried. */
export function loadMoveText(): Promise<void> {
  pending ??= import('./library')
    .then(({ LIBRARY }) => { for (const e of LIBRARY) cache.set(e.move.id, { cue: e.move.cue, easier: e.move.easier, ...e.guide }); })
    .catch((err) => { pending = undefined; throw err; });
  return pending;
}

/** A move's text, loading it if needed; undefined while loading. */
export function useMoveText(id: string | undefined): MoveText | undefined {
  const [, rerender] = useState(0);
  useEffect(() => {
    if (id && !cache.has(id)) loadMoveText().then(() => rerender((n) => n + 1), () => {});
  }, [id]);
  return id ? cache.get(id) : undefined;
}
