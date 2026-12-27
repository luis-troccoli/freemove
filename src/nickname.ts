import type { Lang, Text } from './content/types';
import { readJson, writeJson } from './storage';

// Pre-written nickname words, picked and never typed, so names stay friendly.
// Spanish adjectives are gender-neutral so any pairing reads correctly (noun first in Spanish: "Nutria Valiente").
export const ADJECTIVES: Record<string, Text> = {
  brave: { en: 'Brave', es: 'Valiente' }, happy: { en: 'Happy', es: 'Feliz' }, strong: { en: 'Strong', es: 'Fuerte' },
  cheerful: { en: 'Cheerful', es: 'Alegre' }, swift: { en: 'Swift', es: 'Veloz' }, bold: { en: 'Bold', es: 'Audaz' },
  kind: { en: 'Kind', es: 'Amable' }, loyal: { en: 'Loyal', es: 'Leal' }, bright: { en: 'Bright', es: 'Brillante' },
  steady: { en: 'Steady', es: 'Firme' }, patient: { en: 'Patient', es: 'Paciente' }, smiling: { en: 'Smiling', es: 'Sonriente' },
  free: { en: 'Free', es: 'Libre' }, sweet: { en: 'Sweet', es: 'Dulce' }, tough: { en: 'Tough', es: 'Tenaz' },
  great: { en: 'Great', es: 'Genial' }, able: { en: 'Able', es: 'Capaz' }, elegant: { en: 'Elegant', es: 'Elegante' },
  zen: { en: 'Zen', es: 'Zen' }, noble: { en: 'Noble', es: 'Noble' },
};
export const ANIMALS: Record<string, Text & { icon: string }> = {
  otter: { en: 'Otter', es: 'Nutria', icon: '🦦' }, fox: { en: 'Fox', es: 'Zorro', icon: '🦊' }, owl: { en: 'Owl', es: 'Búho', icon: '🦉' },
  panda: { en: 'Panda', es: 'Panda', icon: '🐼' }, tiger: { en: 'Tiger', es: 'Tigre', icon: '🐯' }, dolphin: { en: 'Dolphin', es: 'Delfín', icon: '🐬' },
  eagle: { en: 'Eagle', es: 'Águila', icon: '🦅' }, turtle: { en: 'Turtle', es: 'Tortuga', icon: '🐢' }, lion: { en: 'Lion', es: 'León', icon: '🦁' },
  whale: { en: 'Whale', es: 'Ballena', icon: '🐳' }, butterfly: { en: 'Butterfly', es: 'Mariposa', icon: '🦋' }, bear: { en: 'Bear', es: 'Oso', icon: '🐻' },
  rabbit: { en: 'Rabbit', es: 'Conejo', icon: '🐰' }, deer: { en: 'Deer', es: 'Venado', icon: '🦌' }, bird: { en: 'Bird', es: 'Pájaro', icon: '🐦' },
  jaguar: { en: 'Jaguar', es: 'Jaguar', icon: '🐆' }, flamingo: { en: 'Flamingo', es: 'Flamenco', icon: '🦩' }, penguin: { en: 'Penguin', es: 'Pingüino', icon: '🐧' },
  koala: { en: 'Koala', es: 'Koala', icon: '🐨' }, llama: { en: 'Llama', es: 'Llama', icon: '🦙' },
};

export interface Nickname { adjective: string; animal: string }
const KEY = 'move.nickname';
const isNickname = (v: unknown): v is Nickname =>
  !!v && typeof v === 'object' && (v as Nickname).adjective in ADJECTIVES && (v as Nickname).animal in ANIMALS;
const pick = (o: object) => { const k = Object.keys(o); return k[Math.floor(Math.random() * k.length)]; };

/** Kept on this device only, like progress. A random one is made the first time. */
export function loadNickname(): Nickname {
  const saved = readJson<Nickname | null>(KEY, null, (v): v is Nickname | null => isNickname(v));
  if (saved) return saved;
  const fresh = { adjective: pick(ADJECTIVES), animal: pick(ANIMALS) };
  writeJson(KEY, fresh);
  return fresh;
}
export const saveNickname = (n: Nickname) => writeJson(KEY, n);
export const nicknameText = (n: Nickname, lang: Lang) =>
  lang === 'es' ? `${ANIMALS[n.animal].es} ${ADJECTIVES[n.adjective].es}` : `${ADJECTIVES[n.adjective].en} ${ANIMALS[n.animal].en}`;
