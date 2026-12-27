import { describe, expect, it } from 'vitest';
import { toSteps } from './Exercises';

describe('toSteps', () => {
  it('splits sentences into steps, in English and Spanish', () => {
    expect(toSteps('Stand tall. Bend your knees. Hold 20 seconds.')).toEqual(['Stand tall.', 'Bend your knees.', 'Hold 20 seconds.']);
    expect(toSteps('De pie, dobla las rodillas. ¿Lo sientes? Él sube.')).toEqual(['De pie, dobla las rodillas.', '¿Lo sientes?', 'Él sube.']);
  });
  it('keeps decimals, abbreviations in lowercase and single sentences whole', () => {
    expect(toSteps('Lift 1.5 kg slowly, e.g. a bottle.')).toEqual(['Lift 1.5 kg slowly, e.g. a bottle.']);
  });
});
