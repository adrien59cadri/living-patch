/*
 * How hard a long game is, chosen in Settings for new ones. It is part of the seed ("long-gentle-abc12"), so whatever
 * keeps or copies a game keeps it too. It changes how fast trouble comes, never which cards are dealt or what a chapter asks.
 */
export const LEVELS = {
  gentle: { icon: '🌤️', name: 'Gentle', about: 'Deer breed half as fast, and something new invades every 9 turns.', deerBreedAt: 2, invaderEvery: 9 },
  usual: { icon: '⛅', name: 'Usual', about: 'Something new invades every 6 turns.', deerBreedAt: 1, invaderEvery: 6 },
  hard: { icon: '⛈️', name: 'Hard', about: 'Deer breed twice as fast, and something new invades every 4 turns.', deerBreedAt: 0.5, invaderEvery: 4 },
} as const;
export type Level = keyof typeof LEVELS;
export const LEVEL_IDS = Object.keys(LEVELS) as Level[];

const OTHERS = LEVEL_IDS.filter(id => id !== 'usual');
export const levelOf = (seed: string): Level => OTHERS.find(id => seed.split('-')[1] === id) ?? 'usual';
/** Goes into a seed, before its random letters. The usual level leaves seeds as they always were */
export const levelMark = (level: Level): string => (level === 'usual' ? '' : `${level}-`);
