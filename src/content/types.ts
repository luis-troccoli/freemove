export type Lang = 'en' | 'es';
export type Text = Record<Lang, string>;
export type Audience = 'seniors' | 'adults' | 'kids';

/** What lists need about a move. The how-to text (MoveText) loads separately; see content/text.ts. */
export interface Move {
  id: string;
  name: Text;
  /** Still illustration of the move (see docs/move-media.md for source and license). */
  image?: string;
  /** Looping start-to-finish clip (MP4); the player falls back to the still, then to text. */
  media?: string;
}

/** One-line cue and easier version (shown while training). */
export interface MoveCue { cue: Text; easier: Text }
/** Everything the move page shows: cue, easier version, form tips and why it helps. */
export interface MoveText extends MoveCue { form: Text; why: Text }

export type Focus = 'legs' | 'upper' | 'core' | 'cardio' | 'stretch' | 'balance';
export type Gear = 'none' | 'chair' | 'mat' | 'dumbbells' | 'bar';
export type Joint = 'knees' | 'back' | 'shoulders' | 'wrists';
/** Muscle groups a move works; 'heart' marks moves that raise the heart rate. */
export type Muscle = 'quads' | 'hamstrings' | 'glutes' | 'calves' | 'hips' | 'core' | 'back' | 'upperBack' | 'chest' | 'shoulders' | 'biceps' | 'triceps' | 'forearms' | 'neck' | 'heart';
/** What a move works, what it needs, how hard it is and which joints it loads (used by the generator and filters). */
export interface Tags { focus: Focus; gear: Gear; level: 1 | 2 | 3; loads: Joint[] }

/**
 * A move for a set time, or (with `reps`) one set of a lift: the player waits for "Set done" and `seconds`
 * is only the estimate used for the workout's length. `weight` (lb) is the weight they chose for the set.
 */
export type Block = { move: string; seconds: number; reps?: number; weight?: number } | { rest: true; seconds: number };

export interface Workout {
  id: string;
  title: Text;
  summary: Text;
  audience: Audience;
  type: Text;
  intensity: 1 | 2 | 3;
  blocks: Block[];
  /** Who made it: missing = our catalog; 'mine' = built on this device. */
  source?: 'mine';
}

export const isRest = (b: Block): b is { rest: true; seconds: number } => 'rest' in b;

export const workoutSeconds = (w: Workout) => w.blocks.reduce((s, b) => s + b.seconds, 0);
