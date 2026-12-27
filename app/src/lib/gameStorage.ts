import type { Help, Move } from './game';

// v13: animals use up what they eat, so older scores can't be compared
const BEST_KEY = 'living-patch-game-v13';
const PROGRESS_KEY = 'living-patch-game-progress-v13';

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

const GUIDE_KEY = 'living-patch-game-guide';
// Scores and games from every version so far. Someone who has any has played before
const PLAYED_BEFORE = [BEST_KEY, PROGRESS_KEY, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].flatMap(v => [`living-patch-game-v${v}`, `living-patch-game-progress-v${v}`])];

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

export function saveMoves(day: string, seed: string, moves: Move[]) {
  const progress = readProgress(day);
  write(PROGRESS_KEY, { ...progress, moves: { ...progress.moves, [seed]: moves } });
}

const LONG_KEY = 'living-patch-game-long-v1';
/** The one long game going on in each place, kept until the player starts another */
export interface LongGame {
  seed: string;
  moves: Move[];
  /** The rules it started with. Left out in games from before there was more than one set */
  rules?: number;
  /** What another patch gave it at the start */
  help?: Help;
}
export const newSeed = () => `long-${Math.random().toString(36).slice(2, 7)}`;
const longGames = () => read(LONG_KEY) as Record<string, { game?: LongGame; best?: number }>;

export const readLong = (place: string): LongGame | null => {
  const game = longGames()[place]?.game;
  return game && typeof game.seed === 'string' && Array.isArray(game.moves) ? game : null;
};
const WORLD_KEY = 'living-patch-game-world-v1';
const openedIn = (game: LongGame | null): string[] => (game?.moves ?? []).flatMap(m => (m.type === 'open' ? [m.id] : []));
/** What was done for the whole map by games that are gone */
const openedBefore = (): string[] => { const { opened } = read(WORLD_KEY); return Array.isArray(opened) ? opened : []; };
/** The places a stream was opened to. Taken from the moves of each game, so that undoing one closes it again */
export const openedStreams = (): string[] => [...new Set([...openedBefore(), ...Object.keys(longGames()).flatMap(shelf => openedIn(readLong(shelf)))])];

export function saveLong(place: string, game: LongGame) {
  const last = readLong(place);
  // A new game takes the place of the old one, but a stream it opened stays open
  if (last && last.seed !== game.seed && openedIn(last).length > 0) write(WORLD_KEY, { opened: [...new Set([...openedBefore(), ...openedIn(last)])] });
  write(LONG_KEY, { ...longGames(), [place]: { ...longGames()[place], game } });
}
/** The most wishes that came true in one long game */
export const readLongBest = (place: string): number => Number(longGames()[place]?.best) || 0;
export function saveLongBest(place: string, wishes: number): number {
  const best = Math.max(readLongBest(place), wishes);
  write(LONG_KEY, { ...longGames(), [place]: { ...longGames()[place], best } });
  return best;
}

/** The shelves with a long game on them that was begun */
export const startedLong = (): string[] => Object.keys(longGames()).filter(shelf => readLong(shelf)?.moves.length);
/** Starts the whole map over: every long game goes, and the streams are blocked again. Records and daily games stay */
export function clearLong() {
  write(WORLD_KEY, {});
  write(LONG_KEY, Object.fromEntries(Object.entries(longGames()).flatMap(([shelf, { best }]) => (best ? [[shelf, { best }]] : []))));
}

const MODE_KEY = 'living-patch-game-mode';
/** Today's patch, the long game, or the one where animals come by themselves */
export type Mode = 'day' | 'long' | 'wild';
export const readMode = (): Mode => {
  const { mode, isLong } = read(MODE_KEY);
  // Before there were three modes, only isLong was kept
  return mode === 'long' || mode === 'wild' ? mode : mode === undefined && isLong === true ? 'long' : 'day';
};
export const saveMode = (mode: Mode) => write(MODE_KEY, { mode });
