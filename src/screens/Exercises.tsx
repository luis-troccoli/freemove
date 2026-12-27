import { useDeferredValue, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { benefitsOf, MUSCLE_NAMES } from '../content/benefits';
import { moveAudiences, moveById, moveTypes, MOVES, MUSCLES, TAGS, WORKOUT_TYPES } from '../content/catalog';
import { BREATHING } from '../content/guides';
import { useMoveText } from '../content/text';
import type { Lang, Move } from '../content/types';
import { audienceKey, t, type Key } from '../i18n';
import { Thumb } from './Builder';
import { FilterBar, NO_FILTER, type Filter } from './controls';
import { Level } from './Level';
import { usePaged } from './usePaged';

// Both names, lowercased once, so search matches English or Spanish without redoing it on every keystroke.
// Built on first search, after App has loaded the library into MOVES.
let SEARCH: Map<string, string> | undefined;
const searchText = (id: string) => (SEARCH ??= new Map(MOVES.map((m) => [m.id, `${m.name.en} ${m.name.es}`.toLowerCase()]))).get(id) ?? '';

/** Short move cards (picture, name, tags, equipment, level); tapping one calls `onOpen`. */
export function MoveCards({ lang, moves, onOpen }: { lang: Lang; moves: readonly Move[]; onOpen: (id: string) => void }) {
  return (
    <ul className="exercise-grid">
      {moves.map((m) => (
        <li key={m.id}>
          <button className="card exercise" onClick={() => onOpen(m.id)}>
            {/* Still picture on the card (light to load); the loop plays on the detail screen. */}
            <span className="ex-media">{m.image ? <img src={m.image} alt="" loading="lazy" /> : <Thumb />}</span>
            <h2>{m.name[lang]}</h2>
            <Tags lang={lang} id={m.id} />
            <Meta lang={lang} id={m.id} />
            <span className="more" aria-hidden="true">→</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The move library: short cards (name, tags, equipment, level); tap one for the full explanation. */
export function Exercises({ lang, initial }: { lang: Lang; initial?: string }) {
  const [f, setF] = useState<Filter>(NO_FILTER);
  const [open, setOpen] = useState<string | null>(initial ?? null);
  // Back from a move returns to the same spot in the list.
  const listY = useRef(0);
  useLayoutEffect(() => { window.scrollTo(0, open ? 0 : listY.current); }, [open]);

  // Typing stays responsive: the list catches up with the search box instead of blocking it.
  const df = useDeferredValue(f);
  const list = useMemo(() => {
    const q = df.q.trim().toLowerCase();
    return MOVES.filter((m) => (df.audience === 'all' || moveAudiences(m.id).includes(df.audience))
      && (df.type === 'any' || moveTypes(m.id).includes(df.type))
      && (df.gear === 'any' || TAGS[m.id].gear === df.gear)
      && (!df.level || TAGS[m.id].level === df.level)
      && (!q || searchText(m.id).includes(q)));
  }, [df]);

  const { shown, more, end, showMore } = usePaged(list.length, JSON.stringify(f), !!open);

  if (open) return <MoveDetail lang={lang} id={open} onBack={() => setOpen(null)} />;

  return (
    <section>
      <header className="page-head"><h1>{t(lang, 'exercises')}</h1><p className="lead">{t(lang, 'exercisesLead')}</p></header>
      <FilterBar lang={lang} f={f} set={setF} placeholder={t(lang, 'searchMovesHint')} menus={['type', 'audience', 'gear', 'level']}
        types={Object.entries(WORKOUT_TYPES).map(([k, v]) => [k, v[lang]])} />
      <p className="hint" aria-live="polite">{t(lang, 'movesCount', { n: list.length })}</p>
      {list.length === 0 ? <p className="card hint">{t(lang, 'noMoves')}</p>
        : <MoveCards lang={lang} moves={list.slice(0, shown)} onOpen={(id) => { listY.current = window.scrollY; setOpen(id); }} />}
      {more && (
        <div ref={end} className="load-more">
          <button onClick={showMore}>{t(lang, 'showMore', { n: list.length - shown })}</button>
        </div>
      )}
    </section>
  );
}

const Tags = ({ lang, id }: { lang: Lang; id: string }) => (
  <ul className="pills">
    {moveAudiences(id).map((a) => <li key={a} className={`pill aud ${a}`}>{t(lang, audienceKey(a))}</li>)}
    {moveTypes(id).map((k) => <li key={k} className="pill">{WORKOUT_TYPES[k][lang]}</li>)}
  </ul>
);

const Meta = ({ lang, id }: { lang: Lang; id: string }) => {
  const { gear, level } = TAGS[id];
  return (
    <p className="meta">
      {t(lang, `gear_${gear}` as Key)} · <Level lang={lang} n={level} />
    </p>
  );
};

/** One move in full: the loop, how to do it (cue, form tips, easier version, breathing), benefits, muscles and joints to watch. */
function MoveDetail({ lang, id, onBack }: { lang: Lang; id: string; onBack: () => void }) {
  const m = moveById(id)!;
  const { focus, loads, gear, level } = TAGS[id];
  const text = useMoveText(id);
  const steps = text ? toSteps(text.form[lang]) : [];
  const joints = new Intl.ListFormat(lang, { type: 'conjunction' }).format(loads.map((j) => t(lang, `joint_${j}` as Key)));
  // The move's own "why" already covers its focus, so the generic focus line (always first) would repeat it.
  const benefits = benefitsOf(id).slice(text ? 1 : 0);
  return (
    <section className="move-detail">
      <button className="link" onClick={onBack}>← {t(lang, 'exercises')}</button>
      <div className="move-grid">
        <div className="move-side">
          <div className="ex-media">
            {m.media ? <video src={m.media} poster={m.image} autoPlay loop muted playsInline aria-hidden="true" />
              : m.image ? <img src={m.image} alt="" /> : <Thumb />}
          </div>
          <div className="glance">
            <h2>{t(lang, 'atGlance')}</h2>
            <dl>
              <div><dt>{t(lang, 'equipment')}</dt><dd>{t(lang, `gear_${gear}` as Key)}</dd></div>
              <div><dt>{t(lang, 'intensity')}</dt><dd><Level lang={lang} n={level} /></dd></div>
            </dl>
            <h3>{t(lang, 'works')}</h3>
            <ul className="pills muscles">{MUSCLES[id].map((g) => <li key={g} className="pill">{MUSCLE_NAMES[g][lang]}</li>)}</ul>
            {loads.length > 0 && <p className="careful"><span aria-hidden="true">⚠️</span> {t(lang, 'careful')} {joints}.</p>}
          </div>
        </div>
        <div className="ex-body">
          <div className="move-head">
            <h1>{m.name[lang]}</h1>
            <Tags lang={lang} id={id} />
          </div>
          {text ? <p className="cue">{text.cue[lang]}</p> : <p className="hint cue-wait" aria-live="polite">{t(lang, 'loadingText')}</p>}
          <div className="move-rest">
            {text && <>
              <h2>{t(lang, 'howTo')}</h2>
              {steps.length > 1 ? <ol className="steps">{steps.map((s) => <li key={s}>{s}</li>)}</ol> : <p>{text.form[lang]}</p>}
            </>}
            <div className="tips">
              {text && <div className="tip"><h3><span aria-hidden="true">↘</span> {t(lang, 'easier')}</h3><p>{text.easier[lang]}</p></div>}
              <div className="tip"><h3><span aria-hidden="true">≋</span> {t(lang, 'breathing')}</h3><p>{BREATHING[focus][lang]}</p></div>
            </div>
            <h2>{t(lang, 'benefits')}</h2>
            {text && <p>{text.why[lang]}</p>}
            {benefits.length > 0 && <ul className="benefits">{benefits.map((b) => <li key={b.en}>{b[lang]}</li>)}</ul>}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Splits a how-to paragraph into sentences, one numbered step each. */
export const toSteps = (s: string) => s.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡0-9])/).map((x) => x.trim()).filter(Boolean);
