/*
 * How hard a long game is, chosen in Settings for new ones. It is part of the seed ("long-gentle-abc12"), so whatever
 * keeps or copies a game keeps it too. It changes how fast trouble comes, never which cards are dealt (since rules 22, see `dealOf`) or what a chapter asks.
 */
export const LEVELS = {
  gentle: { icon: '🌤️', name: 'Gentle', about: 'Deer breed half as fast, and something new usually invades every 9 turns.', deerBreedAt: 2, invaderEvery: 9 },
  usual: { icon: '⛅', name: 'Usual', about: 'Something new usually invades every 6 turns.', deerBreedAt: 1, invaderEvery: 6 },
  hard: { icon: '⛈️', name: 'Hard', about: 'Deer breed half again as fast, and something new usually invades every 3 turns.', deerBreedAt: 2 / 3, invaderEvery: 3 },
} as const;
export type Level = keyof typeof LEVELS;
export const troubleAt = (level: Level): { deerBreedAt: number; invaderEvery: number } => LEVELS[level];
export const invasionInterval = (level: Level, usual?: number): number =>
  usual === undefined ? LEVELS[level].invaderEvery
    : Math.max(2, Math.round(usual * LEVELS[level].invaderEvery / LEVELS.usual.invaderEvery));
export const LEVEL_IDS = Object.keys(LEVELS) as Level[];

const OTHERS = LEVEL_IDS.filter(id => id !== 'usual');
export const levelOf = (seed: string): Level => OTHERS.find(id => seed.split('-')[1] === id) ?? 'usual';
/** Goes into a seed, before its random letters. The usual level leaves seeds as they always were */
export const levelMark = (level: Level): string => (level === 'usual' ? '' : `${level}-`);
/** The seed the cards are dealt from: the same at every level, so that one deal can be compared, or tried again harder */
export const dealOf = (seed: string): string => (levelOf(seed) === 'usual' ? seed : seed.replace(levelMark(levelOf(seed)), ''));
