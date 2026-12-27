import { useState } from 'react';
import { moveById, WORKOUTS } from '../content/catalog';
import { loadMine } from '../content/custom';
import { isRest, workoutSeconds, type Lang, type Workout } from '../content/types';
import { audienceKey, t } from '../i18n';
import { Level } from './Level';
import { Shoe } from './Shoe';

/** All training sessions: mine (this device), then ours. */
export function useSessions() {
  const [mine, setMine] = useState(loadMine);
  return { all: [...mine, ...WORKOUTS], refreshMine: () => setMine(loadMine()) };
}

// Card picture: the first move in the session that has an illustration.
const cover = (w: Workout) => w.blocks.map((b) => (isRest(b) ? undefined : moveById(b.move)?.image)).find(Boolean);
export const minutesOf = (w: Workout) => Math.round(workoutSeconds(w) / 60);

/** A training session card; the whole card starts it. Extra buttons (customize, delete) go in `actions`. */
export function SessionCard({ lang, w, onStart, actions }: { lang: Lang; w: Workout; onStart: (w: Workout) => void; actions?: React.ReactNode }) {
  const img = cover(w);
  return (
    <li className="card-slot">
      <button className={`workout ${w.audience}`} onClick={() => onStart(w)}>
        {w.source && <span className="source">{t(lang, 'mine')}</span>}
        <span className="thumb">{img ? <img src={img} alt="" loading="lazy" /> : (
          <Shoe className="thumb-mark" />
        )}</span>
        <span className="body">
          <span className="pill">{t(lang, audienceKey(w.audience))}</span>
          <b className="title">{w.title[lang]}</b>
          <span className="summary">{w.summary[lang]}</span>
          <span className="foot">
            <span>{minutesOf(w)} {t(lang, 'min')} · {w.type[lang]}</span>
            <Level lang={lang} n={w.intensity} />
          </span>
        </span>
        <span className="go" aria-hidden="true">{t(lang, 'start')} →</span>
      </button>
      {actions && <span className="card-actions">{actions}</span>}
    </li>
  );
}
