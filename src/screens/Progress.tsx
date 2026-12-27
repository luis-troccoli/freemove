import { moveById, WORKOUTS } from '../content/catalog';
import { liftSummary, loadLifts } from '../progress/lifts';
import type { Lang } from '../content/types';
import { t } from '../i18n';
import { loadHistory, summarize } from '../progress/progress';

export function Progress({ lang }: { lang: Lang }) {
  const history = loadHistory();
  const s = summarize(history, Date.now());
  const recent = [...history].reverse().slice(0, 8);
  const date = new Intl.DateTimeFormat(lang === 'es' ? 'es-US' : 'en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const day = new Intl.DateTimeFormat(lang === 'es' ? 'es-US' : 'en-US', { month: 'short', day: 'numeric' });
  const lifts = liftSummary(loadLifts());
  const fmt = (w: number, r: number) => (w === 0 ? t(lang, 'repsTarget', { r }) : `${w} ${t(lang, 'lb')} × ${r}`);

  return (
    <section>
      <header className="page-head"><h1>{t(lang, 'progress')}</h1><p className="lead">{t(lang, 'onDevice')}</p></header>
      <div className="stats">
        <div className="card stat"><b>{s.minutesThisWeek}</b><span>{t(lang, 'minutesWeek')}</span></div>
        <div className="card stat"><b>{s.streakDays}</b><span>{t(lang, 'streak')}</span></div>
        <div className="card stat"><b>{s.total}</b><span>{t(lang, 'total')}</span></div>
      </div>
      <div className="card">
      <h2>{t(lang, 'history')}</h2>
      {recent.length === 0 ? <p className="hint">{t(lang, 'noHistory')}</p> : (
        <ul className="history">
          {recent.map((r) => (
            <li key={r.start}>
              <span>{r.title?.[lang] ?? WORKOUTS.find((w) => w.id === r.workoutId)?.title[lang] ?? r.workoutId}</span>
              <span>{date.format(r.start)} · {r.minutes} {t(lang, 'min')}</span>
            </li>
          ))}
        </ul>
      )}
      </div>
      {lifts.length > 0 && (
        <div className="card lifts">
          <h2>{t(lang, 'myLifts')}</h2>
          <p className="hint">{t(lang, 'myLiftsLead')}</p>
          <table>
            <thead><tr><th>{t(lang, 'move')}</th><th>{t(lang, 'best')}</th><th>{t(lang, 'last')}</th></tr></thead>
            <tbody>
              {lifts.map((l) => (
                <tr key={l.move}>
                  <td>{moveById(l.move)?.name[lang] ?? l.move}</td>
                  <td><b>{fmt(l.best.weight, l.best.reps)}</b></td>
                  <td>{fmt(l.last.weight, l.last.reps)} <span className="hint">· {day.format(l.last.at)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
