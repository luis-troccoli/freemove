import { useState } from 'react';
import { deleteMine } from '../content/custom';
import type { Lang, Workout } from '../content/types';
import { t } from '../i18n';
import { FilterBar, NO_FILTER, sessionMatches, type Filter } from './controls';
import { SessionCard, useSessions } from './sessions';
import { usePaged } from './usePaged';

interface Props { lang: Lang; onStart: (w: Workout) => void; onBuild: () => void; onCustomize: (w: Workout) => void }

export function Catalog({ lang, onStart, onBuild, onCustomize }: Props) {
  const [f, setF] = useState<Filter>(NO_FILTER);
  const { all, refreshMine } = useSessions();
  const types = [...new Map(all.map((w) => [w.type.en, w.type])).values()];
  const list = all.filter((w) => (f.type === 'any' || w.type.en === f.type) && sessionMatches(w, f));
  const { shown, more, end, showMore } = usePaged(list.length, JSON.stringify(f));

  return (
    <section>
      <header className="page-head with-actions">
        <div>
          <h1>{t(lang, 'workouts')}</h1>
          <p className="lead">{t(lang, 'catalogLead')}</p>
        </div>
        <div className="row">
          <button className="primary" onClick={onBuild}>✎ {t(lang, 'buildOwn')}</button>
        </div>
      </header>
      <FilterBar lang={lang} f={f} set={setF} placeholder={t(lang, 'searchSessions')} menus={['type', 'audience', 'gear', 'length']}
        types={types.map((ty) => [ty.en, ty[lang]])} />
      <p className="hint" aria-live="polite">{list.length} {t(lang, 'workouts').toLowerCase()}</p>
      {list.length === 0 && <p>{t(lang, 'noMatch')}</p>}
      <ul className="grid">
        {list.slice(0, shown).map((w) => (
          <SessionCard key={w.id} lang={lang} w={w} onStart={onStart} actions={<>
            <button className="customize" onClick={() => onCustomize(w)} aria-label={`${t(lang, 'customize')}: ${w.title[lang]}`}>✎ {t(lang, 'customize')}</button>
            {w.source === 'mine' && (
              <button className="delete" aria-label={`${t(lang, 'deleteWorkout')}: ${w.title[lang]}`}
                onClick={() => { if (confirm(`${t(lang, 'deleteWorkout')}?`)) { deleteMine(w.id); refreshMine(); } }}>✕</button>
            )}
          </>} />
        ))}
      </ul>
      {more && (
        <div ref={end} className="load-more">
          <button onClick={showMore}>{t(lang, 'showMore', { n: list.length - shown })}</button>
        </div>
      )}
    </section>
  );
}
