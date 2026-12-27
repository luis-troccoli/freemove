import { useEffect, useMemo, useRef, useState } from 'react';
import { moveById, TAGS } from '../content/catalog';
import { loadMoveText, useMoveText } from '../content/text';
import { isRest, type Block, type Lang, type Workout } from '../content/types';
import { t } from '../i18n';
import { activeMs, buildTimeline, elapsedMs, pauseClock, positionAt, resumeClock, setInfo, skipTo, startClock, type Segment } from '../player/timeline';
import { Thumb } from './Builder';
import { liftStats, loadLifts, logLift, suggestWeight } from '../progress/lifts';

export function Player({ lang, workout, onFinish }: { lang: Lang; workout: Workout; onFinish: (elapsed: number) => void }) {
  const timeline = useMemo(() => buildTimeline(workout), [workout]);
  const [clock, setClock] = useState(() => startClock(Date.now()));
  const [now, setNow] = useState(Date.now());
  const finished = useRef(false);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  const elapsed = elapsedMs(clock, now);
  const pos = positionAt(timeline, elapsed);
  const seg = timeline[pos.index];
  const block = seg.block;
  const nextBlock = timeline[pos.index + 1]?.block;
  const label = (b: Block) => (isRest(b) ? t(lang, 'rest') : moveById(b.move)!.name[lang]);
  const move = isRest(block) ? null : moveById(block.move)!;
  const reps = !isRest(block) && block.reps ? block.reps : 0;
  const text = useMoveText(move?.id);
  const nextMove = nextBlock && !isRest(nextBlock) ? moveById(nextBlock.move)! : null;
  const nextText = useMoveText(nextMove?.id);
  // Count moves only, so rests don't inflate "Move 4 of 15".
  const moveNo = timeline.slice(0, pos.index + 1).filter((s) => !isRest(s.block)).length;
  const moveCount = timeline.filter((s) => !isRest(s.block)).length;
  // Fetch every move's text when the session starts, so no step waits on it mid-workout.
  useEffect(() => { loadMoveText().catch(() => {}); }, []);

  useEffect(() => {
    if (pos.done && !finished.current) {
      finished.current = true;
      onFinish(activeMs(clock, Date.now()));
    }
  });

  const paused = clock.pausedAt !== null;
  const seconds = Math.ceil(pos.remainingMs / 1000);
  // A lifting set has no fixed length, so its own bar stays empty until the set is logged.
  const frac = reps ? 0 : Math.min(1, 1 - pos.remainingMs / (seg.endMs - seg.startMs));
  const jump = (i: number) => setClock(skipTo(clock, timeline, Math.max(0, i), Date.now()));
  const next = () => jump(pos.index + 1);
  const plan = useRef<HTMLDialogElement>(null);
  // During a rest, show the move that is coming so people can get into position.
  const shown = move ?? nextMove;

  return (
    <section className={`player ${move ? 'work' : 'resting'}`}>
      <header className="player-top">
        <p className="meta">{workout.title[lang]}</p>
        <button className="icon-btn end" aria-label={t(lang, 'end')} title={t(lang, 'end')} onClick={() => onFinish(activeMs(clock, Date.now()))}><Icon d={ICON.x} /></button>
        <ol className="segments" aria-hidden="true">
          {timeline.map((_, i) => <li key={i}><span style={{ width: i < pos.index ? '100%' : i === pos.index ? `${frac * 100}%` : 0 }} /></li>)}
        </ol>
      </header>
      <div className={`stage ${move ? '' : 'peek'}`}>
        {shown?.media ? <video key={shown.id} src={shown.media} poster={shown.image} autoPlay loop muted playsInline disablePictureInPicture disableRemotePlayback aria-hidden />
          : shown?.image ? <img src={shown.image} alt="" /> : <Thumb />}
        {/* Covers the clip so the browser's own hover buttons (next track, picture-in-picture) never appear. */}
        <span className="stage-shield" aria-hidden="true" />
        {!move && nextMove && <p className="coming"><Icon d={ICON.arrow} /><span><small>{t(lang, 'comingNext')}</small><b>{nextMove.name[lang]} · {detailOf(lang, timeline, pos.index + 1)}</b></span></p>}
      </div>
      <div className="panel">
        <p className="step-chip">{move ? t(lang, 'moveOf', { n: moveNo, of: moveCount }) : t(lang, 'restTime')}</p>
        {reps ? <>
          <h1>{label(block)}</h1>
          <SetLogger key={pos.index} lang={lang} move={block as { move: string }} reps={reps} target={isRest(block) ? undefined : block.weight} info={setInfo(timeline, pos.index)!} since={clock.startedAt} onDone={next} />
        </> : <>
          <div className="now-row">
            <Ring frac={frac} text={clockText(seconds)} />
            <div>
              <h1>{move ? move.name[lang] : t(lang, 'restTitle')}</h1>
              <p className="now-sub">{move ? detailOf(lang, timeline, pos.index) : t(lang, 'restCue')}</p>
            </div>
          </div>
        </>}
        {move ? <p className="cue" aria-live="polite">{text?.cue[lang] ?? ''}</p>
          : nextText && nextMove && <p className="cue" aria-live="polite"><span className="get-ready">{t(lang, 'getReady')}</span> {nextText.cue[lang]}</p>}
        {move && text && <p className="easier"><strong>{t(lang, 'easier')}:</strong> {text.easier[lang]}</p>}
        {move && nextBlock && <div className="up-next">
          {isRest(nextBlock) ? <span className="mthumb rest-thumb" aria-hidden="true">⏸</span> : <Thumb image={moveById(nextBlock.move)!.image} />}
          <span><small>{t(lang, 'upNext')}</small><b>{label(nextBlock)} · {detailOf(lang, timeline, pos.index + 1)}</b></span>
        </div>}
        <div className="controls">
          <button className="icon-btn" aria-label={t(lang, 'back')} title={t(lang, 'back')} onClick={() => jump(pos.index - 1)}><Icon d={ICON.back} /></button>
          <button className="primary play" onClick={() => setClock(paused ? resumeClock(clock, Date.now()) : pauseClock(clock, Date.now()))}>
            <Icon d={paused ? ICON.play : ICON.pause} /> {paused ? t(lang, 'resume') : t(lang, 'pause')}
          </button>
          <button className="icon-btn" aria-label={t(lang, 'skip')} title={t(lang, 'skip')} onClick={next}><Icon d={ICON.skip} /></button>
          <button className="icon-btn" aria-label={t(lang, 'plan')} title={t(lang, 'plan')} onClick={() => plan.current?.showModal()}><Icon d={ICON.list} /></button>
          <button className="stop-btn" onClick={() => onFinish(activeMs(clock, Date.now()))}><Icon d={ICON.stop} /> <span>{t(lang, 'stop')}</span></button>
        </div>
      </div>
      <dialog ref={plan} className="plan-drawer" aria-label={t(lang, 'plan')} onClick={(e) => { if (e.target === e.currentTarget) plan.current?.close(); }}>
        <div className="plan-head">
          <h2>{t(lang, 'plan')}</h2>
          <button className="icon-btn" aria-label={t(lang, 'close')} onClick={() => plan.current?.close()}><Icon d={ICON.x} /></button>
        </div>
        <WorkoutList lang={lang} timeline={timeline} current={pos.index} onJump={(i) => { jump(i); plan.current?.close(); }} />
        <p className="hint">{t(lang, 'planRuns')}</p>
      </dialog>
    </section>
  );
}

/** Countdown ring with the time inside; the ring empties as the time runs out. */
const Ring = ({ frac, text }: { frac: number; text: string }) => (
  <p className="ring" aria-live="off">
    <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" pathLength={100} /><circle className="ring-left" cx="50" cy="50" r="44" pathLength={100} strokeDasharray="100" strokeDashoffset={frac * 100} /></svg>
    <span>{text}</span>
  </p>
);

const clockText = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** "40 sec", or "Set 2 of 3 · 10 reps" for a lifting set. */
const detailOf = (lang: Lang, timeline: Segment[], i: number) => {
  const block = timeline[i].block;
  const info = !isRest(block) && block.reps ? setInfo(timeline, i) : null;
  return info && !isRest(block) ? `${t(lang, 'setOf', { n: info.set, of: info.of })} · ${t(lang, 'repsTarget', { r: block.reps! })}` : durationText(lang, block.seconds);
};
// Long walks and runs read better in minutes: "9 min", "1 min 30 sec".
const durationText = (lang: Lang, s: number) => (s < 120 ? `${s} ${t(lang, 'sec')}`
  : `${Math.floor(s / 60)} ${t(lang, 'min')}${s % 60 ? ` ${s % 60} ${t(lang, 'sec')}` : ''}`);

const ICON = {
  back: 'M19 20 9 12l10-8v16ZM5 19V5',
  skip: 'm5 4 10 8-10 8V4Zm14 1v14',
  pause: 'M8 5v14M16 5v14',
  play: 'M7 4v16l13-8L7 4Z',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  stop: 'M7 7h10v10H7z',
  x: 'M18 6 6 18M6 6l12 12',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
};
const Icon = ({ d }: { d: string }) => (
  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

/** Every block in the workout, current one highlighted; tap one to jump to it. */
function WorkoutList({ lang, timeline, current, onJump }: { lang: Lang; timeline: Segment[]; current: number; onJump: (i: number) => void }) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    // Keep the current step in view inside the drawer, never scrolling the page.
    const el = list.current?.querySelector<HTMLElement>('[aria-current]');
    if (list.current && el) list.current.scrollTop = el.offsetTop - list.current.clientHeight / 2;
  }, [current]);
  return (
    <nav className="workout-list" aria-label={t(lang, 'inWorkout')}>
      <ol ref={list}>
        {timeline.map(({ block }, i) => {
          const m = isRest(block) ? null : moveById(block.move)!;
          return (
            <li key={i} className={`${m ? '' : 'rest'} ${i < current ? 'past' : ''}`} aria-current={i === current ? 'step' : undefined}>
              <button onClick={() => onJump(i)}>
                {m && <Thumb image={m.image} />}
                <span><b>{m ? m.name[lang] : t(lang, 'rest')}</b><small>{detailOf(lang, timeline, i)}</small></span>
                {i < current && <span className="check" aria-hidden="true">✓</span>}
                {i === current && <span className="check">{t(lang, 'now')}</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** One lifting set: shows the target, last time and best, and logs what was actually done (on this device). */
function SetLogger({ lang, move, reps, target, info, since, onDone }: { lang: Lang; move: { move: string }; reps: number; target?: number; info: { set: number; of: number }; since: number; onDone: () => void }) {
  const all = loadLifts();
  // "Last time" and the nudge come from earlier workouts, so set 2 isn't told to beat set 1.
  const stats = liftStats(all.filter((e) => e.at < since), move.move);
  const best = liftStats(all, move.move)?.best;
  const thisWorkout = liftStats(all.filter((e) => e.at >= since), move.move)?.last;
  // Dumbbell moves, or any set with a chosen weight, log weight; other sets log reps only (weight 0).
  const weighted = TAGS[move.move].gear === 'dumbbells' || (target ?? 0) > 0;
  const suggestion = weighted ? suggestWeight(stats?.last, reps) : null;
  const [weight, setWeight] = useState(weighted ? String(thisWorkout?.weight ?? target ?? suggestion ?? '') : '0');
  const [done, setDone] = useState(String(reps));
  const fmt = (w: number) => `${w} ${t(lang, 'lb')}`;
  const setText = (w: number, r: number) => (w === 0 ? t(lang, 'repsTarget', { r }) : `${fmt(w)} × ${r}`);
  const w = Number(weight), r = Number(done);
  const valid = weight.trim() !== '' && w >= 0 && w <= 1000 && Number.isInteger(r) && r > 0 && r <= 100;

  return (
    <div className="set-logger">
      <p className="set-target"><span>{t(lang, 'setOf', { n: info.set, of: info.of })}</span><b>{t(lang, 'repsTarget', { r: reps })}</b></p>
      {stats && best ? (
        <p className="hint">
          {t(lang, 'lastTime', { s: setText(stats.last.weight, stats.last.reps) })} · {t(lang, 'bestSet', { s: setText(best.weight, best.reps) })}
          {suggestion !== null && suggestion > stats.last.weight && <><br /><strong className="nudge">{t(lang, 'tryWeight', { w: fmt(suggestion) })}</strong></>}
          {!weighted && stats.best.reps >= reps && <><br /><strong className="nudge">{t(lang, 'tryReps', { r: stats.best.reps + 1 })}</strong></>}
        </p>
      ) : <p className="hint">{t(lang, weighted ? 'firstTime' : 'firstTimeBody')}</p>}
      <div className="set-inputs">
        {weighted && <label>{t(lang, 'weightLb')}<input type="number" inputMode="decimal" min={0} max={1000} step={0.5} value={weight} placeholder="0" onChange={(e) => setWeight(e.target.value)} /></label>}
        <label>{t(lang, 'repsDone')}<input type="number" inputMode="numeric" min={1} max={100} value={done} onChange={(e) => setDone(e.target.value)} /></label>
      </div>
      <button className="primary wide" disabled={!valid} onClick={() => { logLift({ move: move.move, weight: w, reps: r, at: Date.now() }); onDone(); }}>
        ✓ {t(lang, 'setDone')}
      </button>
    </div>
  );
}
