import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADJECTIVES, ANIMALS, loadNickname, nicknameText, saveNickname } from './nickname';

let data: Record<string, string>;
beforeEach(() => {
  data = {};
  vi.stubGlobal('localStorage', { getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => { data[k] = v; } });
});
afterEach(() => vi.unstubAllGlobals());

describe('nickname', () => {
  it('makes a valid random nickname once and keeps it', () => {
    const n = loadNickname();
    expect(n.adjective in ADJECTIVES && n.animal in ANIMALS).toBe(true);
    expect(loadNickname()).toEqual(n);
  });
  it('ignores a tampered value and orders words by language', () => {
    data['move.nickname'] = JSON.stringify({ adjective: 'evil', animal: 'otter' });
    expect(loadNickname().adjective in ADJECTIVES).toBe(true);
    saveNickname({ adjective: 'brave', animal: 'otter' });
    expect(nicknameText(loadNickname(), 'en')).toBe('Brave Otter');
    expect(nicknameText(loadNickname(), 'es')).toBe('Nutria Valiente');
  });
});
