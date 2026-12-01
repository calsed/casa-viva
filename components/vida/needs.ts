import { NEED_IDS, type Activity, type ActivityId, type NeedId, type Needs } from './types';

/** How fast each need falls, in points per second. Tuned so a minute of play is visible. */
export const DECAY_PER_SECOND: Record<NeedId, number> = {
  fome: 0.42,
  energia: 0.26,
  higiene: 0.3,
  social: 0.2,
  diversao: 0.34,
  bexiga: 0.38,
};

export const ACTIVITIES: readonly Activity[] = [
  { id: 'comer', label: 'Comer', room: 'cozinha', effects: { fome: 38, higiene: -4 } },
  { id: 'dormir', label: 'Dormir', room: 'quarto', effects: { energia: 42, bexiga: -8 } },
  { id: 'banho', label: 'Tomar banho', room: 'banheiro', effects: { higiene: 46 } },
  { id: 'conversar', label: 'Conversar', room: 'sala', effects: { social: 32, diversao: 8 } },
  { id: 'jogar', label: 'Jogar', room: 'sala', effects: { diversao: 34, energia: -6 } },
  { id: 'banheiro', label: 'Usar o banheiro', room: 'banheiro', effects: { bexiga: 52 } },
];

export const INITIAL_NEEDS: Needs = {
  fome: 72,
  energia: 70,
  higiene: 74,
  social: 64,
  diversao: 68,
  bexiga: 76,
};

export function clampNeed(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

export function tickNeeds(needs: Needs, seconds: number): Needs {
  const span = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const next = { ...needs };
  for (const id of NEED_IDS) next[id] = clampNeed(needs[id] - DECAY_PER_SECOND[id] * span);
  return next;
}

export function applyActivity(needs: Needs, activityId: ActivityId): Needs {
  const activity = ACTIVITIES.find((item) => item.id === activityId);
  if (!activity) return needs;
  const next = { ...needs };
  for (const id of NEED_IDS) {
    const delta = activity.effects[id];
    if (delta !== undefined) next[id] = clampNeed(needs[id] + delta);
  }
  return next;
}

export interface Mood {
  score: number;
  label: string;
  emoji: string;
}

/** Mood is the average of the needs, named in Portuguese. */
export function moodFrom(needs: Needs): Mood {
  const score = NEED_IDS.reduce((sum, id) => sum + clampNeed(needs[id]), 0) / NEED_IDS.length;
  if (score >= 80) return { score, label: 'Radiante', emoji: '😄' };
  if (score >= 60) return { score, label: 'Bem', emoji: '🙂' };
  if (score >= 40) return { score, label: 'Ok', emoji: '😐' };
  if (score >= 20) return { score, label: 'Mal', emoji: '😟' };
  return { score, label: 'Péssimo', emoji: '😫' };
}
