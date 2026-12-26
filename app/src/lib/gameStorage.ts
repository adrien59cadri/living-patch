import type { Move } from './game';
import type { Step } from './shareCode';
import { isLevel } from './levels';
import type { LevelId } from './levels';

// v8: invasive plants can grow back, so older scores can't be compared
export const RULES_VERSION = 8;
const BEST_KEY = `living-patch-game-v${RULES_VERSION}`;
const PROGRESS_KEY = `living-patch-game-progress-v${RULES_VERSION}`;

/** Games started today, so a refresh picks up where it left off. */
interface Progress {
  day: string;
  /** The patch on screen */
  seed: string;
  moves: Record<string, Move[]>;
  /** Everything done in each game, undos and pauses included, for sharing it. Games from before this have none */
  steps?: Record<string, Step[]>;
}

function read(key: string): Record<string, unknown> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '{}');
    return saved && typeof saved === 'object' ? (saved as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private browsing: the game still works, it is just not kept
  }
}

export function readBest(seed: string): number {
  return Number(read(BEST_KEY)[seed]) || 0;
}

export function saveBest(seed: string, score: number): number {
  const best = Math.max(readBest(seed), score);
  write(BEST_KEY, { ...read(BEST_KEY), [seed]: best });
  return best;
}

function readProgress(day: string): Progress {
  const saved = read(PROGRESS_KEY);
  const usable = saved.day === day && typeof saved.seed === 'string' && saved.moves && typeof saved.moves === 'object';
  return usable ? (saved as unknown as Progress) : { day, seed: day, moves: {} };
}

const PLACE_KEY = 'living-patch-game-place';

export const readPlace = (): string | null => {
  const { id } = read(PLACE_KEY);
  return typeof id === 'string' ? id : null;
};
export const savePlace = (id: string) => write(PLACE_KEY, { id });

const LEVEL_KEY = 'living-patch-game-level';

export const readLevel = (): LevelId => {
  const { id } = read(LEVEL_KEY);
  return isLevel(id) ? id : 'normal';
};
export const saveLevel = (id: LevelId) => write(LEVEL_KEY, { id });

const GUIDE_KEY = 'living-patch-game-guide';
// Scores and games from every version so far. Someone who has any has played before
const PLAYED_BEFORE = [BEST_KEY, PROGRESS_KEY, ...[1, 2, 3, 4, 5, 6, 7].flatMap(v => [`living-patch-game-v${v}`, `living-patch-game-progress-v${v}`])];

/** True until someone has played, or finished or skipped the guided game. */
export const isNewPlayer = (): boolean => !read(GUIDE_KEY).done && PLAYED_BEFORE.every(key => Object.keys(read(key)).length === 0);
export const saveGuideDone = () => write(GUIDE_KEY, { done: true });

export const readSeed = (day: string): string => readProgress(day).seed;

export function readMoves(day: string, seed: string): Move[] {
  const moves = readProgress(day).moves[seed];
  return Array.isArray(moves) ? moves : [];
}

export function saveSeed(day: string, seed: string) {
  write(PROGRESS_KEY, { ...readProgress(day), seed });
}

export function readSteps(day: string, seed: string): Step[] {
  const steps = readProgress(day).steps?.[seed];
  return Array.isArray(steps) ? steps : [];
}

export function saveGame(day: string, seed: string, moves: Move[], steps: Step[]) {
  const progress = readProgress(day);
  write(PROGRESS_KEY, { ...progress, moves: { ...progress.moves, [seed]: moves }, steps: { ...progress.steps, [seed]: steps } });
}
