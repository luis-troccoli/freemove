import { moveAudiences, TAGS } from '../content/catalog';
import { isRest, type Audience, type Gear, type Lang, type Move, type Workout } from '../content/types';
import { audienceKey, t } from '../i18n';
import { minutesOf } from './sessions';

const AUDIENCES: Audience[] = ['seniors', 'adults', 'kids'];
const LEVELS = [1, 2, 3] as const;
const GEAR: Gear[] = ['none', 'chair', 'mat', 'dumbbells', 'bar'];
export const LENGTHS = { any: [0, Infinity], short: [0, 10], medium: [10, 20], long: [20, Infinity] } as const;
type Length = keyof typeof LENGTHS;

/** What the search bar and drop-downs (on every list page) are set to. */
export interface Filter { q: string; type: string; audience: Audience | 'all'; level: 0 | 1 | 2 | 3; length: Length; gear: Gear | 'any' }
export const NO_FILTER: Filter = { q: '', type: 'any', audience: 'all', level: 0, length: 'any', gear: 'any' };
type Menu = 'type' | 'audience' | 'gear' | 'level' | 'length';

/** Equipment a session needs (bodyweight-only sessions need none). */
export const gearOf = (w: Workout) => new Set(w.blocks.flatMap((b) => (isRest(b) ? [] : [TAGS[b.move].gear])).filter((g) => g !== 'none'));
const gearFits = (g: Set<Gear>, want: Filter['gear']) => want === 'any' || (want === 'none' ? g.size === 0 : g.has(want));

const has = (texts: string[], q: string) => !q || texts.some((s) => s.toLowerCase().includes(q));

/** Search, audience, intensity, length and equipment (type is up to each page). */
export function sessionMatches(w: Workout, f: Filter) {
  const [min, max] = LENGTHS[f.length];
  const m = minutesOf(w);
  return has([w.title.en, w.title.es, w.summary.en, w.summary.es], f.q.trim().toLowerCase())
    && (f.audience === 'all' || w.audience === f.audience) && (!f.level || w.intensity === f.level) && m >= min && m < max && gearFits(gearOf(w), f.gear);
}
/** Search, audience, intensity and equipment; moves have no length. */
export const moveMatches = (mv: Move, f: Filter) => has([mv.name.en, mv.name.es], f.q.trim().toLowerCase())
  && (f.audience === 'all' || moveAudiences(mv.id).includes(f.audience)) && (!f.level || TAGS[mv.id].level === f.level)
  && (f.gear === 'any' || TAGS[mv.id].gear === f.gear);

/** Search box plus the chosen menus (Type, For who, Equipment, Intensity, Length). `types` are [value, label] pairs. */
export function FilterBar({ lang, f, set, types, placeholder, menus = ['type', 'audience', 'level', 'length'] }:
  { lang: Lang; f: Filter; set: (f: Filter) => void; types: [string, string][]; placeholder: string; menus?: Menu[] }) {
  const on = (m: Menu) => menus.includes(m);
  return (
    <div className="filter-bar">
      <label className="search">
        <span className="sr-only">{t(lang, 'search')}</span>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input type="search" value={f.q} placeholder={placeholder} onChange={(e) => set({ ...f, q: e.target.value })} />
      </label>
      <div className="filters">
        {on('type') && <label>{t(lang, 'type')}
          <select value={f.type} onChange={(e) => set({ ...f, type: e.target.value })}>
            <option value="any">{t(lang, 'all')}</option>
            {types.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>}
        {on('audience') && <label>{t(lang, 'forWho')}
          <select value={f.audience} onChange={(e) => set({ ...f, audience: e.target.value as Filter['audience'] })}>
            <option value="all">{t(lang, 'all')}</option>
            {AUDIENCES.map((a) => <option key={a} value={a}>{t(lang, audienceKey(a))}</option>)}
          </select>
        </label>}
        {on('gear') && <label>{t(lang, 'equipment')}
          <select value={f.gear} onChange={(e) => set({ ...f, gear: e.target.value as Filter['gear'] })}>
            <option value="any">{t(lang, 'all')}</option>
            {GEAR.map((g) => <option key={g} value={g}>{t(lang, `gear_${g}`)}</option>)}
          </select>
        </label>}
        {on('level') && <label>{t(lang, 'intensity')}
          <select value={f.level} onChange={(e) => set({ ...f, level: Number(e.target.value) as Filter['level'] })}>
            <option value={0}>{t(lang, 'all')}</option>
            {LEVELS.map((n) => <option key={n} value={n}>{t(lang, `level_${n}`)}</option>)}
          </select>
        </label>}
        {on('length') && <label>{t(lang, 'length')}
          <select value={f.length} onChange={(e) => set({ ...f, length: e.target.value as Length })}>
            <option value="any">{t(lang, 'all')}</option>
            <option value="short">{t(lang, 'lenShort')}</option>
            <option value="medium">{t(lang, 'lenMedium')}</option>
            <option value="long">{t(lang, 'lenLong')}</option>
          </select>
        </label>}
      </div>
    </div>
  );
}

/** Round − and + buttons that change a number by `step`, kept between min and max. */
export function PlusMinus({ label, value, set, min, max, step = 1 }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step?: number }) {
  return (
    <span className="pm" role="group" aria-label={label}>
      <button type="button" onClick={() => set(Math.max(min, value - step))} disabled={value <= min} aria-label={`${label}: −${step}`}>−</button>
      <button type="button" onClick={() => set(Math.min(max, value + step))} disabled={value >= max} aria-label={`${label}: +${step}`}>+</button>
    </span>
  );
}
