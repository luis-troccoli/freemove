import { moveTypes, TAGS } from './catalog';
import type { Focus, Muscle, Text } from './types';

// Plain-language "why do this move", built from what the move works (its focus) and the kinds of training it belongs to.
const FOCUS: Record<Focus, Text> = {
  legs: { en: 'Stronger legs make standing up, climbing stairs and walking easier.', es: 'Piernas más fuertes hacen más fácil levantarte, subir escaleras y caminar.' },
  upper: { en: 'Builds arm and shoulder strength for lifting, carrying and reaching.', es: 'Fortalece brazos y hombros para levantar, cargar y alcanzar cosas.' },
  core: { en: 'A strong core supports your back and improves posture.', es: 'Un abdomen fuerte protege tu espalda y mejora tu postura.' },
  cardio: { en: 'Gets your heart pumping: good for heart health, stamina and energy.', es: 'Acelera tu corazón: bueno para la salud del corazón, la resistencia y la energía.' },
  stretch: { en: 'Improves flexibility and eases stiff joints and muscles.', es: 'Mejora la flexibilidad y alivia la rigidez de articulaciones y músculos.' },
  balance: { en: 'Trains balance and steadiness, which helps prevent falls.', es: 'Entrena el equilibrio y la estabilidad, lo que ayuda a prevenir caídas.' },
};

const TYPE: Record<string, Text> = {
  chair: { en: 'Safe to do seated or holding a sturdy chair.', es: 'Seguro para hacerlo en una silla o sujetándote de una silla firme.' },
  yoga: { en: 'Links breathing and movement, which helps you relax and focus.', es: 'Une la respiración y el movimiento, lo que te ayuda a relajarte y concentrarte.' },
  kids: { en: 'Builds motor skills: coordination, balance and body control.', es: 'Desarrolla la motricidad: coordinación, equilibrio y control del cuerpo.' },
  weights: { en: 'Lifting builds muscle and helps keep bones strong.', es: 'Levantar peso desarrolla músculo y ayuda a mantener los huesos fuertes.' },
  pilates: { en: 'Slow, controlled moves for core control and posture.', es: 'Movimientos lentos y controlados para el control del abdomen y la postura.' },
  taichi: { en: 'Slow, flowing movement that calms the mind and sharpens coordination.', es: 'Movimiento lento y fluido que calma la mente y mejora la coordinación.' },
  hiit: { en: 'Short, hard bursts raise your fitness in little time.', es: 'Ráfagas cortas e intensas mejoran tu condición en poco tiempo.' },
  mobility: { en: 'Keeps your joints moving through their full range.', es: 'Mantiene tus articulaciones moviéndose en todo su rango.' },
  dance: { en: 'Steps and rhythm train coordination and memory, and it is fun.', es: 'Los pasos y el ritmo entrenan la coordinación y la memoria, y es divertido.' },
  calisthenics: { en: 'Uses your own body weight to build strength anywhere, no gym needed.', es: 'Usa tu propio peso para ganar fuerza en cualquier lugar, sin gimnasio.' },
};

/** Up to three benefits for a move: its focus first, then the kinds of training it belongs to. */
// The chair line only fits moves done with a chair, not standing ones like the wall push-up.
export const benefitsOf = (id: string): Text[] =>
  [FOCUS[TAGS[id].focus], ...moveTypes(id).filter((k) => k !== 'chair' || TAGS[id].gear === 'chair').map((k) => TYPE[k]).filter(Boolean)].slice(0, 3);

export const MUSCLE_NAMES: Record<Muscle, Text> = {
  quads: { en: 'Quads (front of thighs)', es: 'Cuádriceps (frente del muslo)' },
  hamstrings: { en: 'Hamstrings (back of thighs)', es: 'Isquiotibiales (parte de atrás del muslo)' },
  glutes: { en: 'Glutes', es: 'Glúteos' },
  calves: { en: 'Calves and ankles', es: 'Pantorrillas y tobillos' },
  hips: { en: 'Hips', es: 'Caderas' },
  core: { en: 'Core (belly)', es: 'Abdomen' },
  back: { en: 'Lower back', es: 'Espalda baja' },
  upperBack: { en: 'Upper back', es: 'Espalda alta' },
  chest: { en: 'Chest', es: 'Pecho' },
  shoulders: { en: 'Shoulders', es: 'Hombros' },
  biceps: { en: 'Biceps', es: 'Bíceps' },
  triceps: { en: 'Triceps', es: 'Tríceps' },
  forearms: { en: 'Forearms and grip', es: 'Antebrazos y agarre' },
  neck: { en: 'Neck', es: 'Cuello' },
  heart: { en: 'Heart and lungs', es: 'Corazón y pulmones' },
};
