import { dayKey, readJson, writeJson } from '../storage';

import type { Text } from '../content/types';

/** `title` is kept so custom workouts still have a name in the history. */
export interface SessionRecord { workoutId: string; title?: Text; start: number; end: number; minutes: number }

const KEY = 'move.history';
const isHistory = (v: unknown): v is SessionRecord[] =>
  Array.isArray(v) && v.every((r) => r && typeof r.workoutId === 'string' && typeof r.start === 'number' && typeof r.minutes === 'number');

export const loadHistory = () => readJson<SessionRecord[]>(KEY, [], isHistory);

export function recordSession(r: SessionRecord) {
  const h = [...loadHistory(), r];
  writeJson(KEY, h);
  return h;
}

function startOfWeek(now: number) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
  return d.getTime();
}

export function summarize(h: SessionRecord[], now: number) {
  const weekStart = startOfWeek(now);
  const minutesThisWeek = h.filter((r) => r.start >= weekStart).reduce((s, r) => s + r.minutes, 0);

  const days = new Set(h.map((r) => dayKey(r.start)));
  const cursor = new Date(now);
  if (!days.has(dayKey(cursor.getTime()))) cursor.setDate(cursor.getDate() - 1); // streak survives until tonight
  let streakDays = 0;
  while (days.has(dayKey(cursor.getTime()))) {
    streakDays++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return { minutesThisWeek, streakDays, total: h.length };
}
