import { useEffect, useMemo, useState } from 'react';
import { moveTypes, MOVES, WORKOUT_TYPES } from '../content/catalog';
import type { Lang, Workout } from '../content/types';
import { t } from '../i18n';
import { readJson, writeJson } from '../storage';
import { breathAt, customSteps, PATTERNS, type Pattern } from './breath';
import { ofTypes, SessionSection } from './Cardio';
import { FilterBar, moveMatches, NO_FILTER, PlusMinus, sessionMatches, type Filter } from './controls';
import { MoveCards } from './Exercises';
import { useSessions } from './sessions';
import { usePaged } from './usePaged';

const MINUTES = [1, 3, 5, 10];
// Listed in this order on purpose: object keys put '478' first.
const ORDER: Pattern[] = ['calm', 'box', '478', 'custom'];
const SESSION_TYPES = ['yoga', 'stretch', 'taichi'];
// shortcut: picks breathing and meditation moves by name; give moves a 'meditation' type if this list needs to be exact.
const CALM = /breath|meditat|mudra|body.?scan|relax|calm|gazing|visualiz|mindful|nidra|savasana|corpse|rest pose/i;

/** The last breathing setup, remembered on this device. */
interface Setup { pattern: Pattern; custom: number[]; minutes: number; customMinutes: boolean }
const DEFAULT: Setup = { pattern: 'calm', custom: [4, 0, 6, 0], minutes: 3, customMinutes: false };
const isSetup = (v: unknown): v is Setup => {
  const s = v as Setup;
  return !!s && ORDER.includes(s.pattern) && Array.isArray(s.custom) && s.custom.length === 4 && s.custom.every((n) => Number.isInteger(n) && n >= 0 && n <= 15)
    && Number.isInteger(s.minutes) && s.minutes >= 1 && s.minutes <= 60 && typeof s.customMinutes === 'boolean';
};

/** A breathing guide: the circle grows on the in-breath, holds, and shrinks on the out-breath. */
function BreathGuide({ lang }: { lang: Lang }) {
  const [setup, setSetupState] = useState<Setup>(() => readJson('move.breath', DEFAULT, isSetup));
  const [sec, setSec] = useState<number | null>(null); // null = not running
  const setSetup = (s: Partial<Setup>) => { const next = { ...setup, ...s }; setSetupState(next); writeJson('move.breath', next); setSec(null); };
  const steps = setup.pattern === 'custom' ? customSteps(setup.custom) : PATTERNS[setup.pattern];
  const total = setup.minutes * 60;
  const done = sec !== null && sec >= total;

  useEffect(() => {
    if (sec === null || done) return;
    const id = setTimeout(() => setSec((s) => (s === null ? s : s + 1)), 1000);
    return () => clearTimeout(id);
  }, [sec, done]);

  const now = breathAt(steps, sec ?? 0);
  const running = sec !== null && !done;
  const big = running && now.full;
  const stepNames = [t(lang, 'breath_in'), t(lang, 'breath_hold'), t(lang, 'breath_out'), t(lang, 'breath_hold')];

  return (
    <div className={`green-card breath${running ? ' focus' : ''}`}>
      {/* While breathing, only the session shows: what was chosen, the circle, the time left and Stop. */}
      {running && <p className="choice-label">{t(lang, `pat_${setup.pattern}`)} · {setup.minutes} {t(lang, 'min')}</p>}
      <div className={`breath-circle${big ? ' big' : ''}`} style={{ transitionDuration: running && now.step !== 'hold' ? `${now.length}s` : '0s' }}>
        <span className="halo" aria-hidden="true" /><span className="halo inner" aria-hidden="true" />
        <p className="core" aria-live="polite">
          {done ? t(lang, 'breathDone') : running ? <>{t(lang, `breath_${now.step}`)}<b>{now.left}</b></> : t(lang, 'breathReady')}
        </p>
      </div>
      {running ? (
        <div className="breath-focus">
          <p className="countdown"><b>{clock(total - sec!)}</b>{t(lang, 'left')}</p>
          <button className="start-pill big" onClick={() => setSec(null)}>■ {t(lang, 'stop')}</button>
        </div>
      ) : <div className="green-controls">
        <h2>{t(lang, 'guidedBreathing')}</h2>
        <p className="green-lead">{t(lang, 'breathLead')}</p>
        <p className="choice-label">{t(lang, 'breathPattern')}</p>
        <div className="seg" role="group" aria-label={t(lang, 'breathPattern')}>
          {ORDER.map((p) => <button key={p} aria-pressed={setup.pattern === p} onClick={() => setSetup({ pattern: p })}>{t(lang, `pat_${p}`)}</button>)}
        </div>
        {setup.pattern === 'custom' && (
          <div className="time-tiles">
            {/* In and out need at least a second each; holds can be off. */}
            {setup.custom.map((n, k) => (
              <div key={k} className="time-tile">
                <small>{stepNames[k]}</small>
                <b>{n}{t(lang, 's')}</b>
                <PlusMinus label={stepNames[k]} value={n} min={k % 2 ? 0 : 1} max={15}
                  set={(v) => setSetup({ custom: setup.custom.map((x, q) => (q === k ? v : x)) })} />
              </div>
            ))}
          </div>
        )}
        <p className="choice-label">{t(lang, 'howLong')}</p>
        <div className="seg-row">
          <div className="seg" role="group" aria-label={t(lang, 'howLong')}>
            {MINUTES.map((n) => <button key={n} aria-pressed={!setup.customMinutes && setup.minutes === n} onClick={() => setSetup({ minutes: n, customMinutes: false })}>{n}</button>)}
            <button aria-pressed={setup.customMinutes} onClick={() => setSetup({ customMinutes: true })}>{setup.customMinutes ? `${setup.minutes} ${t(lang, 'min')}` : t(lang, 'custom')}</button>
          </div>
          {setup.customMinutes ? <PlusMinus label={t(lang, 'minutes')} value={setup.minutes} min={1} max={60} set={(v) => setSetup({ minutes: v, customMinutes: true })} />
            : <span className="green-lead">{t(lang, 'minutes').toLowerCase()}</span>}
        </div>
        <button className="start-pill" onClick={() => setSec(0)}>▶ {t(lang, done ? 'again' : 'start')} · {setup.minutes} {t(lang, 'min')}</button>
      </div>}
    </div>
  );
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Meditation: guided breathing, calm sessions and the breathing and meditation moves, with search and filters. */
export function Meditation({ lang, onStart, onMove }: { lang: Lang; onStart: (w: Workout) => void; onMove: (id: string) => void }) {
  const [f, setF] = useState<Filter>(NO_FILTER);
  const { all } = useSessions();
  // Gentle sessions by default; picking an intensity shows that level instead.
  const calm = f.type === 'breathing' ? []
    : ofTypes(all, f.type === 'any' ? SESSION_TYPES : [f.type]).filter((w) => (f.level || w.intensity === 1) && sessionMatches(w, f));
  const moves = useMemo(() => MOVES.filter((m) => CALM.test(m.name.en) && moveMatches(m, f)
    && (f.type === 'any' || f.type === 'breathing' || moveTypes(m.id).includes(f.type))), [f]);
  const { shown, more, end, showMore } = usePaged(moves.length, JSON.stringify(f));
  const types: [string, string][] = [['breathing', t(lang, 'breathing')], ...SESSION_TYPES.map((k): [string, string] => [k, WORKOUT_TYPES[k][lang]])];
  return (
    <section>
      <header className="page-head"><h1>{t(lang, 'meditation')}</h1><p className="lead">{t(lang, 'meditationLead')}</p></header>
      <BreathGuide lang={lang} />
      <FilterBar lang={lang} f={f} set={setF} placeholder={t(lang, 'searchCalm')} types={types} />
      {!calm.length && !moves.length && <p className="card hint">{t(lang, 'noMatch')}</p>}
      <SessionSection lang={lang} title={t(lang, 'calmSessions')} list={calm} onStart={onStart} />
      {moves.length > 0 && (
        <section className="page-section">
          <h2>{t(lang, 'calmMoves')} <small className="hint">{moves.length}</small></h2>
          <MoveCards lang={lang} moves={moves.slice(0, shown)} onOpen={onMove} />
          {more && <div ref={end} className="load-more"><button onClick={showMore}>{t(lang, 'showMore', { n: moves.length - shown })}</button></div>}
        </section>
      )}
    </section>
  );
}
