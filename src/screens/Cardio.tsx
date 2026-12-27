import { useMemo, useState } from 'react';
import { movesForType, MUSCLES, TAGS, WORKOUT_TYPES } from '../content/catalog';
import type { Lang, Workout } from '../content/types';
import { t, type Key } from '../i18n';
import { FilterBar, moveMatches, NO_FILTER, PlusMinus, sessionMatches, type Filter } from './controls';
import { MoveCards } from './Exercises';
import { SessionCard, useSessions } from './sessions';
import { usePaged } from './usePaged';
import { PACES, paceName, walkWorkout, type Pace } from './walk';

// With no type chosen, sessions come in these sections.
const SECTIONS: [Key, string[]][] = [['walkingHiking', ['walking']], ['running', ['running']], ['cardioSessions', ['cardio', 'hiit', 'dance']]];
const TYPES = ['walking', 'running', 'dance', 'hiit', 'cardio'];
const WALK_MINUTES = [5, 10, 15, 20, 30];

/** Sessions as a titled card grid (nothing when empty). */
export function SessionSection({ lang, title, list, onStart }: { lang: Lang; title: string; list: Workout[]; onStart: (w: Workout) => void }) {
  if (!list.length) return null;
  return (
    <section className="page-section">
      <h2>{title} <small className="hint">{list.length}</small></h2>
      <ul className="grid">{list.map((w) => <SessionCard key={w.id} lang={lang} w={w} onStart={onStart} />)}</ul>
    </section>
  );
}

export const ofTypes = (all: Workout[], kinds: string[]) => all.filter((w) => kinds.some((k) => w.type.en === WORKOUT_TYPES[k].en));

/** One tap to a timed walk or run: pick a pace and a time. */
function StartWalk({ lang, onStart }: { lang: Lang; onStart: (w: Workout) => void }) {
  const [pace, setPace] = useState<Pace>('brisk');
  const [minutes, setMinutes] = useState(10);
  const [custom, setCustom] = useState(false);
  return (
    <div className="green-card start-walk">
      <div className="green-controls">
        <h2><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="13" cy="4" r="2" /><path d="m9 21 3-7 3 3v4M7 12l3-4 4 1 2 4h3" /></svg>{t(lang, 'startWalk')}</h2>
        <p className="green-lead">{t(lang, 'startWalkLead')}</p>
        <p className="choice-label">{t(lang, 'pace')}</p>
        <div className="seg" role="group" aria-label={t(lang, 'pace')}>
          {PACES.map((p) => <button key={p} aria-pressed={pace === p} onClick={() => setPace(p)}>{paceName(p)[lang]}</button>)}
        </div>
        <p className="choice-label">{t(lang, 'howLong')}</p>
        <div className="seg-row">
          <div className="seg" role="group" aria-label={t(lang, 'howLong')}>
            {WALK_MINUTES.map((n) => <button key={n} aria-pressed={!custom && minutes === n} onClick={() => { setCustom(false); setMinutes(n); }}>{n}</button>)}
            <button aria-pressed={custom} onClick={() => setCustom(true)}>{custom ? `${minutes} ${t(lang, 'min')}` : t(lang, 'custom')}</button>
          </div>
          {custom ? <PlusMinus label={t(lang, 'minutes')} value={minutes} set={setMinutes} min={5} max={120} step={5} />
            : <span className="green-lead">{t(lang, 'minutes').toLowerCase()}</span>}
        </div>
      </div>
      <button className="walk-go" onClick={() => onStart(walkWorkout(pace, minutes))}>
        <span aria-hidden="true">▶</span>
        <b>{minutes}:00</b>
        <small>{t(lang, pace === 'run' ? 'startRunning' : 'startWalking')}</small>
      </button>
    </div>
  );
}

/** Cardio: a quick-start walk, then walking, running and other cardio sessions and every cardio move, with search and filters. */
export function Cardio({ lang, onStart, onMove }: { lang: Lang; onStart: (w: Workout) => void; onMove: (id: string) => void }) {
  const [f, setF] = useState<Filter>(NO_FILTER);
  const { all } = useSessions();
  const sections = f.type === 'any'
    ? SECTIONS.map(([key, kinds]) => [t(lang, key), ofTypes(all, kinds).filter((w) => sessionMatches(w, f))] as const)
    : [[WORKOUT_TYPES[f.type][lang], ofTypes(all, [f.type]).filter((w) => sessionMatches(w, f))] as const];
  // Warm-ups and stretches inside cardio sessions stay out: only moves that raise the heart rate.
  const moves = useMemo(() => movesForType(f.type === 'any' ? 'cardio' : f.type)
    .filter((m) => (TAGS[m.id].focus === 'cardio' || MUSCLES[m.id]?.includes('heart')) && moveMatches(m, f)), [f]);
  const { shown, more, end, showMore } = usePaged(moves.length, JSON.stringify(f));

  return (
    <section>
      <header className="page-head"><h1>{t(lang, 'cardio')}</h1><p className="lead">{t(lang, 'cardioLead')}</p></header>
      <StartWalk lang={lang} onStart={onStart} />
      <FilterBar lang={lang} f={f} set={setF} placeholder={t(lang, 'searchCardio')} types={TYPES.map((k) => [k, WORKOUT_TYPES[k][lang]])} />
      {sections.every(([, list]) => !list.length) && !moves.length && <p className="card hint">{t(lang, 'noMatch')}</p>}
      {sections.map(([title, list]) => <SessionSection key={title} lang={lang} title={title} list={list} onStart={onStart} />)}
      {moves.length > 0 && (
        <section className="page-section">
          <h2>{t(lang, 'cardioMoves')} <small className="hint">{moves.length}</small></h2>
          <MoveCards lang={lang} moves={moves.slice(0, shown)} onOpen={onMove} />
          {more && <div ref={end} className="load-more"><button onClick={showMore}>{t(lang, 'showMore', { n: moves.length - shown })}</button></div>}
        </section>
      )}
    </section>
  );
}
