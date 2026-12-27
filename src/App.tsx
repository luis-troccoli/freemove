import { useEffect, useState } from 'react';
import type { Lang, Workout } from './content/types';
import { loadLibrary } from './content/catalog';
import { t } from './i18n';
import { recordSession } from './progress/progress';
import { Builder } from './screens/Builder';
import { Catalog } from './screens/Catalog';
import { Exercises } from './screens/Exercises';
import { Home } from './screens/Home';
import { Done } from './screens/Done';
import { Player } from './screens/Player';
import { Cardio } from './screens/Cardio';
import { Meditation } from './screens/Meditation';
import { Privacy } from './screens/Privacy';
import { Progress } from './screens/Progress';
import { Settings } from './screens/Settings';
import { loadNickname, nicknameText, saveNickname, type Nickname } from './nickname';
import { readJson, writeJson } from './storage';

type Tab = 'home' | 'catalog' | 'exercises' | 'meditation' | 'cardio' | 'progress';
type Screen =
  | { name: Tab; move?: string } | { name: 'build'; from?: Workout } | { name: 'disclaimer'; next: Workout }
  | { name: 'player'; workout: Workout; start: number } | { name: 'privacy' }
  | { name: 'done'; minutes: number };

const isLang = (v: unknown): v is Lang => v === 'en' || v === 'es';
const isTrue = (v: unknown): v is boolean => v === true;

// Nav icons: stroke drawings coloured by the text colour.
const ICONS: Record<Tab, string> = {
  home: 'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10',
  catalog: 'M4 9v6M8 6v12M16 6v12M20 9v6M8 12h8',
  exercises: 'M12 3a2 2 0 1 1 0 4a2 2 0 1 1 0-4zM5 10h14M12 10v5M8 21l4-6 4 6',
  meditation: 'M12 20c-4.5-2-7-5.5-7-9.5 2.5 0 5 1.5 7 4 2-2.5 4.5-4 7-4 0 4-2.5 7.5-7 9.5zM12 14.5V5',
  cardio: 'M3 12h4l2-5 4 10 2-5h6',
  progress: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
};

export function App() {
  const [lang, setLangState] = useState<Lang>(() => readJson('move.lang', navigator.language.startsWith('es') ? 'es' : 'en', isLang));
  const [large, setLargeState] = useState(() => readJson('move.large', false, isTrue));
  const [nick, setNickState] = useState(loadNickname);
  const setNick = (n: Nickname) => { setNickState(n); saveNickname(n); };
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const setLang = (l: Lang) => { setLangState(l); writeJson('move.lang', l); };
  const setLarge = (b: boolean) => { setLargeState(b); writeJson('move.large', b); };
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { document.documentElement.classList.toggle('large', large); }, [large]);
  // Every screen needs the full move list.
  const [library, setLibrary] = useState<'loading' | 'ready' | 'failed'>('loading');
  const load = () => { loadLibrary().then(() => setLibrary('ready'), () => setLibrary('failed')); };
  useEffect(load, []);

  const start = (workout: Workout) => {
    if (!readJson('move.disclaimer', false, isTrue)) return setScreen({ name: 'disclaimer', next: workout });
    setScreen({ name: 'player', workout, start: Date.now() });
  };

  const finish = (workout: Workout, startedAt: number, activeMs: number) => {
    const minutes = Math.max(1, Math.round(activeMs / 60000));
    recordSession({ workoutId: workout.id, title: workout.title, start: startedAt, end: Date.now(), minutes });
    setScreen({ name: 'done', minutes });
  };

  if (library !== 'ready') {
    return library === 'failed'
      ? <section className="card narrow"><p className="lead">{t(lang, 'err_offline')}</p><button className="primary" onClick={() => { setLibrary('loading'); load(); }}>{t(lang, 'tryAgain')}</button></section>
      : null;
  }

  // Third item: a shorter label for the phone's bottom bar.
  const tabs: [Tab, string, string?][] = [['home', t(lang, 'home')], ['catalog', t(lang, 'workouts'), t(lang, 'nav_catalog')], ['exercises', t(lang, 'exercises')],
    ['meditation', t(lang, 'meditation'), t(lang, 'nav_meditation')], ['cardio', t(lang, 'cardio')], ['progress', t(lang, 'progress'), t(lang, 'nav_progress')]];
  // The workout builder belongs to the sessions tab.
  const current = screen.name === 'build' ? 'catalog' : screen.name;

  return (
    <div className={`shell${screen.name === 'player' ? ' playing' : ''}`}>
      <aside className="sidebar">
        <button className="brand" onClick={() => setScreen({ name: 'home' })} aria-label="FreeMove">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width="32" height="32" />
          <span>FreeMove</span>
        </button>
        <nav aria-label="main">
          {tabs.map(([name, label, short]) => (
            <button key={name} className="tab" aria-current={current === name ? 'page' : undefined} onClick={() => setScreen({ name })}>
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[name]} /></svg>
              {short ? <><span className="long">{label}</span><span className="short">{short}</span></> : <span>{label}</span>}
            </button>
          ))}
        </nav>
        <Settings lang={lang} setLang={setLang} large={large} setLarge={setLarge} nick={nick} setNick={setNick} onPrivacy={() => setScreen({ name: 'privacy' })} />
      </aside>
      <main>
        {screen.name === 'catalog' && (
          <Catalog lang={lang} onStart={start}
            onBuild={() => setScreen({ name: 'build' })} onCustomize={(w) => setScreen({ name: 'build', from: w })} />
        )}
        {screen.name === 'build' && (
          <Builder key={screen.from?.id ?? ''} lang={lang} from={screen.from} onSaved={() => setScreen({ name: 'catalog' })} onBack={() => setScreen({ name: 'catalog' })} />
        )}
        {screen.name === 'home' && (
          <Home lang={lang} nick={nicknameText(nick, lang)} onStart={start}
            onAll={() => setScreen({ name: 'catalog' })} onMove={(move) => setScreen({ name: 'exercises', move })} />
        )}
        {screen.name === 'exercises' && <Exercises key={screen.move ?? ''} lang={lang} initial={screen.move} />}
        {screen.name === 'meditation' && <Meditation lang={lang} onStart={start} onMove={(move) => setScreen({ name: 'exercises', move })} />}
        {screen.name === 'cardio' && <Cardio lang={lang} onStart={start} onMove={(move) => setScreen({ name: 'exercises', move })} />}
        {screen.name === 'progress' && <Progress lang={lang} />}
        {screen.name === 'privacy' && <Privacy lang={lang} onBack={() => setScreen({ name: 'home' })} />}
        {screen.name === 'disclaimer' && (
          <section className="card narrow">
            <h1>{t(lang, 'disclaimerTitle')}</h1>
            <p className="lead">{t(lang, 'disclaimer')}</p>
            <button className="primary" onClick={() => { writeJson('move.disclaimer', true); start(screen.next); }}>{t(lang, 'agree')}</button>
          </section>
        )}
        {screen.name === 'player' && (
          <Player key={screen.start} lang={lang} workout={screen.workout} onFinish={(ms) => finish(screen.workout, screen.start, ms)} />
        )}
        {screen.name === 'done' && (
          <Done lang={lang} minutes={screen.minutes} onBack={() => setScreen({ name: 'catalog' })} />
        )}
      </main>
    </div>
  );
}
