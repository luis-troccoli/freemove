// localStorage can be missing or throw (private mode, blocked storage); the app must still run.
export function readJson<T>(key: string, fallback: T, isValid: (v: unknown) => v is T): T {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (!raw) return fallback;
    const v: unknown = JSON.parse(raw);
    return isValid(v) ? v : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown) {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: progress is a convenience, never block the workout.
  }
}

export function removeKeys(keys: string[]) {
  for (const k of keys) try { globalThis.localStorage?.removeItem(k); } catch { /* blocked storage */ }
}

/** The local calendar day n days before ms, stepping by date so clock changes never repeat or skip a day. */
export function daysAgo(ms: number, n: number) {
  const d = new Date(ms);
  d.setDate(d.getDate() - n);
  return d.getTime();
}

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(ms: number) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
