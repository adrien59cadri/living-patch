/** How hard a game is: the same patch and cards, with more or less effort to spend. */
export type LevelId = 'easy' | 'normal' | 'hard';

/** Multiplies the effort at the start and the effort gained each turn */
export const LEVELS: Record<LevelId, { name: string; effort: number }> = {
  easy: { name: 'Easy', effort: 1.5 },
  normal: { name: 'Normal', effort: 1 },
  hard: { name: 'Hard', effort: 0.75 },
};
export const isLevel = (id: unknown): id is LevelId => typeof id === 'string' && Object.keys(LEVELS).includes(id);
