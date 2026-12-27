import { WORKOUT_TYPES } from '../content/catalog';
import type { Block, Workout } from '../content/types';

export type Pace = 'easy' | 'brisk' | 'walkjog' | 'run';
export const PACES: Pace[] = ['easy', 'brisk', 'walkjog', 'run'];
const NAMES: Record<Pace, { en: string; es: string }> = {
  easy: { en: 'Easy walk', es: 'Caminata tranquila' },
  brisk: { en: 'Brisk walk', es: 'Caminata rápida' },
  walkjog: { en: 'Walk and jog', es: 'Caminar y trotar' },
  run: { en: 'Run', es: 'Carrera' },
};
const MAIN: Record<Pace, string> = { easy: 'walk-and-talk', brisk: 'brisk-walk', walkjog: 'brisk-walk', run: 'easy-jog' };
const LEVEL: Record<Pace, 1 | 2 | 3> = { easy: 1, brisk: 1, walkjog: 2, run: 3 };

/**
 * A one-tap walk or run for the player: the chosen pace for `minutes`, with the last minute easy when it is 10 or more.
 * Walk and jog alternates 2 minutes walking and 1 jogging.
 */
export function walkWorkout(pace: Pace, minutes: number): Workout {
  const total = minutes * 60;
  const cool = minutes >= 10 ? 60 : 0;
  let blocks: Block[] = [];
  if (pace === 'walkjog') {
    for (let t = 0; t < total - cool; t += 180) {
      const left = total - cool - t;
      blocks.push({ move: 'brisk-walk', seconds: Math.min(120, left) });
      if (left > 120) blocks.push({ move: 'easy-jog', seconds: Math.min(60, left - 120) });
    }
  } else blocks = [{ move: MAIN[pace], seconds: total - cool }];
  if (cool) blocks.push({ move: pace === 'run' ? 'brisk-walk' : 'walk-and-talk', seconds: cool });
  return {
    id: `quick-${pace}-${minutes}`, audience: 'adults', intensity: LEVEL[pace], type: WORKOUT_TYPES.walking,
    title: { en: `${NAMES[pace].en} · ${minutes} min`, es: `${NAMES[pace].es} · ${minutes} min` },
    summary: { en: 'A quick walk you started from the Cardio page.', es: 'Una caminata rápida que empezaste desde la página de Cardio.' },
    blocks,
  };
}
export const paceName = (p: Pace) => NAMES[p];
