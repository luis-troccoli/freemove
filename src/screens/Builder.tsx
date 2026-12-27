import { useState } from 'react';
import { MOVES, movesForType, TAGS, WORKOUT_TYPES } from '../content/catalog';
import { saveMine } from '../content/custom';
import { isRest, type Audience, type Block, type Focus, type Lang, type Workout } from '../content/types';
import { audienceKey, t, type Key } from '../i18n';
import { Shoe } from './Shoe';

const FOCUSES: Focus[] = ['legs', 'upper', 'core', 'cardio', 'balance', 'stretch'];
// Types you can build; kids' movement stays a catalog-only type.
const KINDS = ['mixed', ...Object.keys(WORKOUT_TYPES).filter((k) => k !== 'kids')];
// Moves added to these types start counted in sets and reps; any move can switch between time and reps.
const REP_KINDS = ['weights', 'calisthenics'];

const movesFor = movesForType;

/** One move in the workout: done for a time, or as sets × reps with an optional weight (lb, 0 = none). */
interface Item { move: string; mode: 'time' | 'reps'; seconds: number; sets: number; reps: number; weight: number }
interface Props { lang: Lang; from?: Workout; onSaved: () => void; onBack: () => void }

const SECONDS = [10, 15, 20, 30, 40, 45, 50, 60, 90, 120, 180, 300];
const REPS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50];

/** Turn an existing session back into editable items: consecutive sets of a move become one item. */
export function itemsFrom(w: Workout): { items: Item[]; restSec: number } {
  const items: Item[] = [];
  let restSec = 0, last: Item | undefined;
  for (const b of w.blocks) {
    if (isRest(b)) { restSec ||= b.seconds; continue; }
    if (b.reps && last?.mode === 'reps' && last.move === b.move) { last.sets++; continue; }
    last = b.reps ? { move: b.move, mode: 'reps', seconds: 40, sets: 1, reps: b.reps, weight: b.weight ?? 0 }
      : { move: b.move, mode: 'time', seconds: b.seconds, sets: 3, reps: 10, weight: 0 };
    items.push(last);
  }
  return { items, restSec };
}

/** The blocks the player runs: rest between moves and between sets. */
export function blocksFrom(items: Item[], restSec: number): Block[] {
  const out: Block[] = [];
  for (const it of items) {
    const parts: Block[] = it.mode === 'time' ? [{ move: it.move, seconds: it.seconds }]
      : Array.from({ length: it.sets }, (): Block => ({ move: it.move, reps: it.reps, seconds: it.reps * 4, ...(it.weight > 0 ? { weight: it.weight } : {}) }));
    for (const p of parts) {
      if (out.length && restSec) out.push({ rest: true, seconds: restSec });
      out.push(p);
    }
  }
  return out;
}

/** Pick a type and moves, set time (or sets × reps), save to this device. */
export function Builder({ lang, from, onSaved, onBack }: Props) {
  const start = from ? itemsFrom(from) : { items: [], restSec: 15 };
  const [name, setName] = useState(from ? from.title[lang] : '');
  const [audience, setAudience] = useState<Audience>(from?.audience ?? 'adults');
  const [kind, setKind] = useState(() => Object.keys(WORKOUT_TYPES).find((k) => k !== 'kids' && WORKOUT_TYPES[k].en === from?.type.en) ?? 'mixed');
  const [items, setItems] = useState<Item[]>(start.items);
  const [restSec, setRestSec] = useState(start.restSec);
  const [query, setQuery] = useState('');
  const [focus, setFocus] = useState<Focus | 'all'>('all');
  const anyReps = items.some((it) => it.mode === 'reps');

  const q = query.trim().toLowerCase();
  const shown = movesFor(kind).filter((m) => (focus === 'all' || TAGS[m.id].focus === focus) && (!q || m.name[lang].toLowerCase().includes(q) || m.name.en.toLowerCase().includes(q)));
  const nameOf = (id: string) => MOVES.find((m) => m.id === id)!.name[lang];
  const update = (i: number, patch: Partial<Item>) => setItems(items.map((it, k) => (k === i ? { ...it, ...patch } : it)));
  const swap = (i: number, j: number) => { const next = [...items]; [next[i], next[j]] = [next[j], next[i]]; setItems(next); };
  const pickKind = (k: string) => {
    setKind(k); setFocus('all');
    // Moves that don't belong to the new type are dropped; lifting rests longer between sets.
    const allowed = new Set(movesFor(k).map((m) => m.id));
    setItems((cur) => cur.filter((it) => allowed.has(it.move)));
    setRestSec(REP_KINDS.includes(k) ? 60 : 15);
  };

  const blocks = () => blocksFrom(items, restSec);
  const totalMin = Math.round(blocks().reduce((s, b) => s + b.seconds, 0) / 60);

  const save = () => {
    const title = name.trim() || t(lang, 'untitled');
    const level = Math.max(...items.map((it) => TAGS[it.move].level)) as 1 | 2 | 3;
    saveMine({
      id: `mine-${Date.now()}`, audience, intensity: level, blocks: blocks(),
      title: { en: title, es: title },
      summary: { en: 'Made by you.', es: 'Hecho por ti.' },
      type: kind === 'mixed' ? { en: 'Custom', es: 'Personalizado' } : WORKOUT_TYPES[kind],
    });
    onSaved();
  };

  return (
    <section className="tool">
      <header className="page-head">
        <button className="link back" onClick={onBack}>← {t(lang, 'back')}</button>
        <h1>{from ? t(lang, 'customizeTitle', { w: from.title[lang] }) : t(lang, 'buildOwn')}</h1>
        <p className="lead">{t(lang, 'buildLead')}</p>
      </header>
      <div className="card">
        <fieldset>
          <legend>{t(lang, 'workoutType')}</legend>
          <div className="chips">
            {KINDS.map((k) => (
              <button key={k} className="chip" aria-pressed={kind === k} onClick={() => pickKind(k)}>
                {k === 'mixed' ? t(lang, 'mixed') : WORKOUT_TYPES[k][lang]}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="builder">
        <div className="card">
          <div className="form-row">
            <label>{t(lang, 'name')}<input value={name} maxLength={60} placeholder={t(lang, 'untitled')} onChange={(e) => setName(e.target.value)} /></label>
            <label>{t(lang, 'forWho')}
              <select value={audience} onChange={(e) => setAudience(e.target.value as Audience)}>
                {(['seniors', 'adults', 'kids'] as Audience[]).map((a) => <option key={a} value={a}>{t(lang, audienceKey(a))}</option>)}
              </select>
            </label>
            <label>{t(lang, anyReps ? 'restSets' : 'restBetween')}
              <select value={restSec} onChange={(e) => setRestSec(Number(e.target.value))}>
                {[0, 10, 15, 20, 30, 45, 60, 90, 120].map((s) => <option key={s} value={s}>{s} {t(lang, 'sec')}</option>)}
              </select>
            </label>
          </div>
          <h2>{t(lang, 'yourMoves')} {items.length > 0 && <span className="hint">· {items.length} · ~{totalMin} {t(lang, 'min')}</span>}</h2>
          {items.length === 0 ? <p className="hint">{t(lang, 'emptyBuild')}</p> : (
            <ol className="block-list editable">
              {items.map((it, i) => (
                <li key={i}>
                  <Thumb image={MOVES.find((m) => m.id === it.move)!.image} />
                  <span className="move-name">{nameOf(it.move)}</span>
                  <span className="tools">
                    <span className="mode" role="group" aria-label={nameOf(it.move)}>
                      {(['time', 'reps'] as const).map((md) => (
                        <button key={md} aria-pressed={it.mode === md} onClick={() => update(i, { mode: md })}>{t(lang, md === 'time' ? 'modeTime' : 'modeReps')}</button>
                      ))}
                    </span>
                    {it.mode === 'reps' ? (
                      <>
                        <select aria-label={`${nameOf(it.move)}, ${t(lang, 'sets')}`} value={it.sets} onChange={(e) => update(i, { sets: Number(e.target.value) })}>
                          {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n} {t(lang, n === 1 ? 'set' : 'sets')}</option>)}
                        </select>
                        <span aria-hidden="true">×</span>
                        <select aria-label={`${nameOf(it.move)}, ${t(lang, 'repsDone')}`} value={it.reps} onChange={(e) => update(i, { reps: Number(e.target.value) })}>
                          {REPS.map((n) => <option key={n} value={n}>{t(lang, 'repsTarget', { r: n })}</option>)}
                        </select>
                        <label className="weight">
                          <input type="number" inputMode="decimal" min={0} max={1000} step={2.5} value={it.weight || ''} placeholder="—"
                            aria-label={`${nameOf(it.move)}, ${t(lang, 'weightLb')}`}
                            onChange={(e) => update(i, { weight: Math.min(1000, Math.max(0, Number(e.target.value) || 0)) })} />
                          <span>{t(lang, 'lb')}</span>
                        </label>
                      </>
                    ) : (
                      <select aria-label={`${nameOf(it.move)}, ${t(lang, 'sec')}`} value={it.seconds} onChange={(e) => update(i, { seconds: Number(e.target.value) })}>
                        {[...new Set([...SECONDS, it.seconds])].sort((a, b) => a - b).map((s) => <option key={s} value={s}>{s < 60 ? `${s} ${t(lang, 'sec')}` : `${s / 60} ${t(lang, 'min')}`}</option>)}
                      </select>
                    )}
                    <button className="icon" aria-label={t(lang, 'up')} disabled={i === 0} onClick={() => swap(i, i - 1)}>↑</button>
                    <button className="icon" aria-label={t(lang, 'down')} disabled={i === items.length - 1} onClick={() => swap(i, i + 1)}>↓</button>
                    <button className="icon" aria-label={t(lang, 'remove')} onClick={() => setItems(items.filter((_, k) => k !== i))}>✕</button>
                  </span>
                </li>
              ))}
            </ol>
          )}
          <button className="primary wide" disabled={items.length === 0} onClick={save}>{t(lang, 'save')}</button>
        </div>

        <div className="card picker">
          <h2>{kind === 'mixed' ? t(lang, 'allMoves') : WORKOUT_TYPES[kind][lang]}</h2>
          <input type="search" aria-label={t(lang, 'searchMoves')} placeholder={t(lang, 'searchMoves')} value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="chips">
            <button className="chip" aria-pressed={focus === 'all'} onClick={() => setFocus('all')}>{t(lang, 'all')}</button>
            {FOCUSES.filter((f) => movesFor(kind).some((m) => TAGS[m.id].focus === f)).map((f) => (
              <button key={f} className="chip" aria-pressed={focus === f} onClick={() => setFocus(f)}>{t(lang, `focus_${f}` as Key)}</button>
            ))}
          </div>
          <ul className="move-list">
            {shown.map((m) => (
              <li key={m.id}>
                <Thumb image={m.image} />
                <span className="move-name">{m.name[lang]} <small className="hint">· {t(lang, `gear_${TAGS[m.id].gear}`)}</small></span>
                <button onClick={() => setItems((cur) => [...cur, { move: m.id, mode: REP_KINDS.includes(kind) ? 'reps' : 'time', seconds: 40, sets: 3, reps: 10, weight: 0 }])}>+ {t(lang, 'add')}</button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// Small picture of the move so people recognise it; a figure placeholder until its illustration exists.
export const Thumb = ({ image }: { image?: string }) => (
  <span className="mthumb" aria-hidden="true">
    {image ? <img src={image} alt="" loading="lazy" /> : (
      <Shoe />
    )}
  </span>
);
