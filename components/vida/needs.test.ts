import { describe, expect, it } from 'vitest';
import { ACTIVITIES, INITIAL_NEEDS, applyActivity, moodFrom, tickNeeds } from './needs';

describe('needs', () => {
  it('decays every need and never leaves 0–100', () => {
    const next = tickNeeds(INITIAL_NEEDS, 10);
    expect(next.fome).toBeLessThan(INITIAL_NEEDS.fome);
    expect(next.bexiga).toBeGreaterThanOrEqual(0);
    expect(tickNeeds({ ...INITIAL_NEEDS, fome: 1 }, 100).fome).toBe(0);
    expect(applyActivity({ ...INITIAL_NEEDS, fome: 90 }, 'comer').fome).toBe(100);
  });

  it('is deterministic for the same inputs', () => {
    expect(tickNeeds(INITIAL_NEEDS, 3)).toEqual(tickNeeds(INITIAL_NEEDS, 3));
  });

  it('names the mood from the average', () => {
    expect(moodFrom(INITIAL_NEEDS).label).toBe('Bem');
    const empty = { fome: 0, energia: 0, higiene: 0, social: 0, diversao: 0, bexiga: 0 };
    expect(moodFrom(empty).label).toBe('Péssimo');
  });

  it('offers an activity for each room the photo can create', () => {
    expect(ACTIVITIES.map((activity) => activity.room).sort()).toEqual(['banheiro', 'banheiro', 'cozinha', 'quarto', 'sala', 'sala']);
  });
});
