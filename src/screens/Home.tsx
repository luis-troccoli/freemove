import { MOVES, TAGS } from '../content/catalog';
import type { Audience, Lang, Move, Workout } from '../content/types';
import { t } from '../i18n';
import { useMoveText } from '../content/text';
import { loadHistory, summarize, type SessionRecord } from '../progress/progress';
import { dayKey, daysAgo } from '../storage';
import { Thumb } from './Builder';
import { Level } from './Level';
import { minutesOf, SessionCard, useSessions } from './sessions';

/**
 * What Home shows: the last session to continue, up to four picks, and the move of the day.
 * Picks follow the audience you train most (then your last type); with no history, one of each audience.
 */
export function homePicks(history: SessionRecord[], all: Workout[], now: number) {
  const byId = new Map(all.map((w) => [w.id, w]));
  const done = history.map((r) => byId.get(r.workoutId)).filter((w): w is Workout => !!w);
  const last = done.at(-1);
  const counts = new Map<Audience, number>();
  for (const w of done) counts.set(w.audience, (counts.get(w.audience) ?? 0) + 1);
  const fav = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
  // Your own sessions have their own section; picks are suggestions from our catalog.
  const others = all.filter((w) => w.id !== last?.id && w.source !== 'mine');
  const picks = fav
    ? others.filter((w) => w.audience === fav).sort((a, b) => Number(b.type.en === last?.type.en) - Number(a.type.en === last?.type.en)).slice(0, 4)
    : (['seniors', 'adults', 'kids', 'adults'] as Audience[]).map((a, i) => others.filter((w) => w.audience === a)[i === 3 ? 1 : 0]).filter((w): w is Workout => !!w);
  let h = 0;
  for (const c of dayKey(now)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return { last, picks, move: MOVES[h % MOVES.length] };
}

interface Props { lang: Lang; nick: string; onStart: (w: Workout) => void; onAll: () => void; onMove: (id: string) => void }

export function Home({ lang, nick, onStart, onAll, onMove }: Props) {
  const { all } = useSessions();
  const history = loadHistory();
  const now = Date.now();
  const week = summarize(history, now);
  const { last, picks, move } = homePicks(history, all, now);
  const trained = new Set(history.map((r) => dayKey(r.start)));
  const days = Array.from({ length: 7 }, (_, i) => daysAgo(now, 6 - i));
  const weekday = new Intl.DateTimeFormat(lang === 'es' ? 'es-US' : 'en-US', { weekday: 'short' });
  const start = last ?? picks[0];
  const mine = all.filter((w) => w.source === 'mine');

  return (
    <section className="home">
      <header className="card home-hero">
        <h1>{t(lang, 'hello', { name: nick })}</h1>
        <p className="lead">
          {week.total ? t(lang, 'weekLine', { m: week.minutesThisWeek }) : t(lang, 'tagline')}
          {week.streakDays > 0 && (
            <span className="streak"><span aria-hidden="true">🔥</span> {week.streakDays === 1 ? t(lang, 'streakOne') : t(lang, 'streakDays', { s: week.streakDays })}</span>
          )}
        </p>
        <ol className="week-dots" aria-label={t(lang, 'last7')}>
          {days.map((d) => {
            const on = trained.has(dayKey(d));
            return <li key={d} className={on ? 'on' : ''}><span aria-hidden="true">{on ? '✓' : ''}</span><small>{weekday.format(d)}</small>
              <span className="sr-only">{new Date(d).toLocaleDateString(lang === 'es' ? 'es-US' : 'en-US')}: {on ? t(lang, 'trained') : t(lang, 'notTrained')}</span></li>;
          })}
        </ol>
        {start && (
          <button className="primary big" onClick={() => onStart(start)}>
            ▶ {t(lang, last ? 'continueLast' : 'startHere', { w: start.title[lang] })} · {minutesOf(start)} {t(lang, 'min')}
          </button>
        )}
      </header>

      <div className="spread"><h2>{t(lang, 'pickedForYou')}</h2><button className="link" onClick={onAll}>{t(lang, 'seeAllSessions')} →</button></div>
      <ul className="grid">{picks.filter((w) => w !== start).slice(0, 3).map((w) => <SessionCard key={w.id} lang={lang} w={w} onStart={onStart} />)}</ul>

      {mine.length > 0 && (
        <>
          <h2>{t(lang, 'yourSessions')}</h2>
          <ul className="grid">{mine.map((w) => <SessionCard key={w.id} lang={lang} w={w} onStart={onStart} />)}</ul>
        </>
      )}

      <div className="home-row">
        <MoveOfDay lang={lang} move={move} onOpen={() => onMove(move.id)} />
      </div>
    </section>
  );
}

function MoveOfDay({ lang, move, onOpen }: { lang: Lang; move: Move; onOpen: () => void }) {
  const text = useMoveText(move.id);
  return (
  <button className="card home-move" onClick={onOpen}>
    <h2>{t(lang, 'moveOfDay')}</h2>
    <span className="home-move-body">
      <Thumb image={move.image} />
      <span><b>{move.name[lang]}</b><small>{text?.cue[lang] ?? ' '}</small><Level lang={lang} n={TAGS[move.id].level} /></span>
    </span>
    <span className="link">{t(lang, 'learnMove')} →</span>
  </button>
  );
}
