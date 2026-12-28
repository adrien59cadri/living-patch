import { nextMap } from './recordStore';
import { levelMark } from './level';
import type { Level } from './level';
import { SLOW_SEED } from './slow';
import type { Help, Move } from './game';
import type { LearnId } from './tree';

// v14: daily patches are calmer, so older scores can't be compared
const BEST_KEY = 'living-patch-game-v14';
const PROGRESS_KEY = 'living-patch-game-progress-v14';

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
const PLAYED_BEFORE = [BEST_KEY, PROGRESS_KEY, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].flatMap(v => [`living-patch-game-v${v}`, `living-patch-game-progress-v${v}`])];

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

/** Since these rules, a long game with cards stands alone. Those begun before go on helping the map */
export const ALONE_SINCE = 21;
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
/** Another deal of cards. `start` is one of the ways a game can begin in that place (`startOf`) */
export const newSeed = (start?: string, isSlow = false, level: Level = 'usual') => `${isSlow ? SLOW_SEED : 'long-'}${levelMark(level)}${Math.random().toString(36).slice(2, 7)}${start ? `~${start}` : ''}`;
const longGames = () => read(LONG_KEY) as Record<string, { game?: LongGame; best?: number }>;

export const readLong = (place: string): LongGame | null => {
  const game = longGames()[place]?.game;
  return game && typeof game.seed === 'string' && Array.isArray(game.moves) ? game : null;
};
const WORLD_KEY = 'living-patch-game-world-v1';
/** What is kept for the whole map: streams opened, ladders and corridors made by games that are gone, and what the player has learned */
type World = 'opened' | 'ladders' | 'corridors' | 'learned' | 'played';
const worldNow = (what: World): string[] => { const kept = read(WORLD_KEY)[what]; return Array.isArray(kept) ? kept : []; };
const addToWorld = (what: World, ids: string[]) => {
  const all = new Set([...worldNow(what), ...ids]);
  if (all.size > worldNow(what).length) write(WORLD_KEY, { ...read(WORLD_KEY), [what]: [...all] });
};
/** A corridor between two places, the same from either side */
export const corridorOf = (a: string, b: string) => [a, b].sort().join('|');
const placeOf = (shelf: string) => shelf.replace('/wild', '');
const madeIn = (game: LongGame | null, type: 'open' | 'ladder'): string[] => (game?.moves ?? []).flatMap(m => (m.type === type ? [m.id] : []));
const corridorsIn = (shelf: string, game: LongGame | null): string[] => (game?.moves ?? []).flatMap(m => (m.type === 'corridor' ? [corridorOf(placeOf(shelf), m.id)] : []));
/** The places a stream was opened to. Taken from the moves of each game, so that undoing one closes it again */
export const openedStreams = (): string[] => [...new Set([...worldNow('opened'), ...Object.keys(longGames()).flatMap(shelf => madeIn(readLong(shelf), 'open'))])];
/** The places a ladder leads to, whether or not the stream was opened since */
export const builtLadders = (): string[] => [...new Set([...worldNow('ladders'), ...Object.keys(longGames()).flatMap(shelf => madeIn(readLong(shelf), 'ladder'))])];
/** The wildlife corridors, each named by the two places it joins (`corridorOf`). Undoing takes one away too */
export const madeCorridors = (): string[] => [...new Set([...worldNow('corridors'), ...Object.keys(longGames()).flatMap(shelf => corridorsIn(shelf, readLong(shelf)))])];
/** The places where a long game was begun, now or before. Nothing leads to a place the player has not seen */
const isOnMap = (shelf: string, game: LongGame | null) => !!game && game.moves.length > 0 && (shelf.endsWith('/wild') || (game.rules ?? 1) < ALONE_SINCE);
export const playedPlaces = (): string[] => [...new Set([...worldNow('played'), ...Object.keys(longGames()).filter(shelf => isOnMap(shelf, readLong(shelf))).map(placeOf)])];
/** What the player has learned by doing. It stays learned, whatever becomes of the patch */
export const readLearned = (): LearnId[] => worldNow('learned') as LearnId[];
export const saveLearned = (ids: LearnId[]) => addToWorld('learned', ids);

/** The game goes, but what it did for the whole map stays */
function keepForWorld(place: string, game: LongGame) {
  if (isOnMap(place, game)) addToWorld('played', [placeOf(place)]);
  addToWorld('opened', madeIn(game, 'open'));
  addToWorld('ladders', madeIn(game, 'ladder'));
  addToWorld('corridors', corridorsIn(place, game));
}
/** Back to the first turn of the same game, dealt by the same rules and with the same help */
export function restartLong(place: string) {
  const last = readLong(place);
  if (!last) return;
  keepForWorld(place, last);
  saveLong(place, { ...last, moves: [] });
}

export function saveLong(place: string, game: LongGame) {
  const last = readLong(place);
  if (last && last.seed !== game.seed) keepForWorld(place, last);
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
/** Starts the whole map over: every long game goes, with all that was done for the map and learned. Records and daily games stay */
export function clearLong() {
  if (startedLong().length > 0) nextMap();
  write(WORLD_KEY, {});
  write(LONG_KEY, Object.fromEntries(Object.entries(longGames()).flatMap(([shelf, { best }]) => (best ? [[shelf, { best }]] : []))));
}

const CAMPAIGN_KEY = 'living-patch-game-campaign-v1';
/** A campaign being played. Its patches are apart from the long games of the map */
export interface CampaignSave {
  id: string;
  /** Missions behind the player */
  done: number;
  isPlaying: boolean;
  /** What was chosen after each mission, and how some ended */
  chosen: string[];
  /** The moves with which the current mission began. They can't be undone */
  from: number;
  /** One for each place */
  games: Record<string, LongGame>;
  /** Time spent on moves, to learn how long a mission takes. It never leaves the device */
  seconds: number;
}
export const readCampaign = (id: string): CampaignSave | null => {
  const save = read(CAMPAIGN_KEY) as Partial<CampaignSave>;
  return save.id === id && typeof save.done === 'number' && Array.isArray(save.chosen) && save.games ? (save as CampaignSave) : null;
};
export const saveCampaign = (save: CampaignSave | null) => write(CAMPAIGN_KEY, save ?? {});

const MODE_KEY = 'living-patch-game-mode';
/** Today's patch, the long game, or the one where animals come by themselves */
export type Mode = 'day' | 'long' | 'wild';
export const readMode = (): Mode => {
  const { mode, isLong } = read(MODE_KEY);
  // Before there were three modes, only isLong was kept
  return mode === 'long' || mode === 'wild' ? mode : mode === undefined && isLong === true ? 'long' : 'day';
};
export const wasPractice = (): boolean => read(MODE_KEY).isPractice === true;
/** The endless game played last. Kept while a daily patch is played, so that the way back to it stays */
export const readEndless = (): { mode: Mode; place: string } | null => {
  const { endless } = read(MODE_KEY) as { endless?: { mode: Mode; place: string } };
  return endless && typeof endless.place === 'string' && (endless.mode === 'long' || endless.mode === 'wild') ? endless : null;
};
export const saveMode = (mode: Mode, place?: string, isPractice = false) =>
  write(MODE_KEY, { mode, isPractice, endless: mode === 'day' ? readEndless() : place ? { mode, place } : null });
