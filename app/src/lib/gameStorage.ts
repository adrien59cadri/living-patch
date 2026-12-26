import type { Move } from './game';

// v3: species now cost effort, so older scores can't be compared
const BEST_KEY = 'living-patch-game-v3';
const PROGRESS_KEY = 'living-patch-game-progress-v3';

/** Games started today, so a refresh picks up where it left off. */
interface Progress {
  day: string;
  /** The patch on screen */
  seed: string;
  moves: Record<string, Move[]>;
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

export const readSeed = (day: string): string => readProgress(day).seed;

export function readMoves(day: string, seed: string): Move[] {
  const moves = readProgress(day).moves[seed];
  return Array.isArray(moves) ? moves : [];
}

export function saveSeed(day: string, seed: string) {
  write(PROGRESS_KEY, { ...readProgress(day), seed });
}

export function saveMoves(day: string, seed: string, moves: Move[]) {
  const progress = readProgress(day);
  write(PROGRESS_KEY, { ...progress, moves: { ...progress.moves, [seed]: moves } });
}
