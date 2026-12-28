import { nextMap } from './recordStore';
import { LEVELS, LEVEL_IDS, levelMark, levelOf } from './level';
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
const longGames = () => read(LONG_KEY) as Record<string, { game?: LongGame; best?: number; countedFrom?: number }>;

export const readLong = (place: string): LongGame | null => {
  const game = longGames()[place]?.game;
  return game && typeof game.seed === 'string' && Array.isArray(game.moves) ? game : null;
};
const WORLD_KEY = 'living-patch-game-world-v1';
/** What is kept for the whole map: streams opened, ladders and corridors made by games that are gone, and what the player has learned */
type World = 'opened' | 'ladders' | 'corridors' | 'learned' | 'played' | `learned:${string}` | `open:${string}`;
const worldNow = (what: World): string[] => { const kept = read(WORLD_KEY)[what]; return Array.isArray(kept) ? kept : []; };
const addToWorld = (what: World, ids: string[]) => {
  const all = new Set([...worldNow(what), ...ids]);
  if (all.size > worldNow(what).length) write(WORLD_KEY, { ...read(WORLD_KEY), [what]: [...all] });
};
/** A corridor between two places, the same from either side */
export const corridorOf = (a: string, b: string) => [a, b].sort().join('|');
const placeOf = (shelf: string) => shelf.replace(/\/wild$/, '');
const madeIn = (game: LongGame, type: 'open' | 'ladder'): string[] => game.moves.flatMap(m => (m.type === type ? [m.id] : []));
const corridorsIn = (shelf: string, game: LongGame): string[] => game.moves.flatMap(m => (m.type === 'corridor' ? [corridorOf(placeOf(shelf), m.id)] : []));
// Older single-patch games could build connections. A reset must not replay
// those moves into the fresh map or alter the saved game itself.
function contributions(get: (shelf: string, game: LongGame) => string[]): string[] {
  return Object.entries(longGames()).flatMap(([shelf, entry]) => {
    const game = entry?.game;
    return game && Array.isArray(game.moves) ? get(shelf, { ...game, moves: game.moves.slice(entry.countedFrom ?? 0) }) : [];
  });
}

const combined = (key: World, current: string[]) => [...new Set([...worldNow(key), ...current])];
export const openedStreams = () => combined('opened', contributions((_, game) => madeIn(game, 'open')));
export const builtLadders = () => combined('ladders', contributions((_, game) => madeIn(game, 'ladder')));
export const madeCorridors = () => combined('corridors', contributions(corridorsIn));
const isOnMap = (shelf: string, game: LongGame) => game.moves.length > 0 && (shelf.endsWith('/wild') || (game.rules ?? 1) < ALONE_SINCE);
export const playedPlaces = () => combined('played', contributions((shelf, game) => (isOnMap(shelf, game) ? [placeOf(shelf)] : [])));

// Old lessons had no location. Each region inherits them until it saves or resets its own list.
const lessonsKey = (region: string) => `learned:${region}` as const;
export const readLearned = (region: string): LearnId[] => {
  const key = lessonsKey(region);
  return worldNow(key in read(WORLD_KEY) ? key : 'learned') as LearnId[];
};
export function saveLearned(region: string, ids: LearnId[]) {
  const previous = readLearned(region);
  const learned = new Set([...previous, ...ids]);
  if (learned.size > previous.length) write(WORLD_KEY, { ...read(WORLD_KEY), [lessonsKey(region)]: [...learned] });
}

const openKey = (region: string) => `open:${region}` as const;
/** The places of a map with a game on it, now or before */
export const begunPlaces = (places: string[]): string[] => {
  const begun = new Set([...playedPlaces(), ...startedLong().filter(shelf => shelf.endsWith('/wild')).map(placeOf)]);
  return places.filter(id => begun.has(id));
};
/** The places the player has opened on a map. One begun before places had to be opened keeps all it had */
export const readOpen = ({ region, places }: MapScope): string[] => {
  const key = openKey(region);
  return key in read(WORLD_KEY) ? worldNow(key) : begunPlaces(places).length > 0 ? places : [];
};
/** Keeps what was opened. Called without any as a map is first seen, so that it counts as begun after places had to be opened */
export function saveOpen(map: MapScope, ids: string[] = []) {
  const kept = readOpen(map);
  const all = [...new Set([...kept, ...ids])];
  if (all.length > kept.length || !(openKey(map.region) in read(WORLD_KEY))) write(WORLD_KEY, { ...read(WORLD_KEY), [openKey(map.region)]: all });
}

/** The game goes, but what it did for the whole map stays */
function keepForWorld(place: string, game: LongGame) {
  game = { ...game, moves: game.moves.slice(longGames()[place]?.countedFrom ?? 0) };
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
  if (place.endsWith('/wild') && game.moves.length + (last?.moves.length ?? 0) > 0 && !keptLevel()) write(WORLD_KEY, { ...read(WORLD_KEY), level: worldLevel() ?? levelOf(game.seed) });
  if (last && last.seed !== game.seed) keepForWorld(place, last);
  const games = longGames();
  const previous = games[place];
  const countedFrom = last?.seed === game.seed ? Math.min(previous?.countedFrom ?? 0, game.moves.length) : 0;
  write(LONG_KEY, { ...games, [place]: { ...previous, game, countedFrom: countedFrom || undefined } });
}
const keptLevel = () => LEVEL_IDS.find(id => id === read(WORLD_KEY).level);
/** The one difficulty of the whole world, or null while nothing was begun. Its first patch sets it, and restarting the world clears it */
export function worldLevel(): Level | null {
  const kept = keptLevel();
  if (kept) return kept;
  // A world from before it was kept has the level all its patches share. When they differ, the next one decides
  const begun = new Set(startedLong().filter(shelf => shelf.endsWith('/wild')).map(shelf => levelOf(readLong(shelf)!.seed)));
  return begun.size === 1 ? [...begun][0] : null;
}
/** The most wishes that came true in one long game */
export const readLongBest = (place: string): number => Number(longGames()[place]?.best) || 0;
export function saveLongBest(place: string, wishes: number): number {
  const best = Math.max(readLongBest(place), wishes);
  write(LONG_KEY, { ...longGames(), [place]: { ...longGames()[place], best } });
  return best;
}

/** The shelves with a long game on them that was begun */
export const startedLong = (): string[] => Object.entries(longGames()).flatMap(([id, entry]) => entry?.game?.moves?.length ? [id] : []);
export const worldPlaces = () => Object.entries(longGames()).flatMap(([id, entry]) =>
  id.endsWith('/wild') && entry?.game ? [placeOf(id)] : []);

export interface MapScope { region: string; places: string[] }

/** An omitted scope includes disabled packs. Standalone games and personal records survive both resets. */
export function restartWorld(scope?: MapScope) {
  const games = longGames();
  const includes = (id: string) => !scope || scope.places.includes(id);
  if (worldPlaces().some(includes)) nextMap(scope?.region);
  for (const [shelf, entry] of Object.entries(games)) {
    if (!entry || !includes(placeOf(shelf))) continue;
    if (shelf.endsWith('/wild')) {
      if (entry.best) games[shelf] = { best: entry.best };
      else delete games[shelf];
    } else if (entry.game?.moves?.length) entry.countedFrom = entry.game.moves.length;
  }
  write(LONG_KEY, games);
  write(WORLD_KEY, scope ? {
    ...read(WORLD_KEY),
    [lessonsKey(scope.region)]: [],
    [openKey(scope.region)]: [],
    played: worldNow('played').filter(id => !includes(id)),
    opened: worldNow('opened').filter(id => !includes(id)),
    ladders: worldNow('ladders').filter(id => !includes(id)),
    corridors: worldNow('corridors').filter(pair => !pair.split('|').some(includes)),
  } : {});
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

/** Only persisted map history. Current games contribute their own connections on replay. */
export function mapHistory(scope: MapScope) {
  const here = (id: string) => scope.places.includes(id);
  const old = (get: Parameters<typeof contributions>[0]) =>
    contributions((key, game) => key.endsWith('/wild') ? [] : get(key, game));
  return {
    opened: combined('opened', old((_, g) => madeIn(g, 'open'))).filter(here),
    ladders: combined('ladders', old((_, g) => madeIn(g, 'ladder'))).filter(here),
    corridors: combined('corridors', old(corridorsIn)).filter(pair => pair.split('|').every(here)),
    played: combined('played', old((key, g) => isOnMap(key, g) ? [key] : [])).filter(here),
    learned: readLearned(scope.region), open: readOpen(scope).filter(here), level: worldLevel(),
  };
}

export type RegionSave = ReturnType<typeof mapHistory> & { games: Record<string, LongGame> };

/** Replace just this region. Keep the original strings for rollback, including legacy accounting. */
export function replaceRegion({ places, region }: MapScope, next: RegionSave) {
  const before = [LONG_KEY, WORLD_KEY].map(key => localStorage.getItem(key));
  const games = longGames();
  const outside = worldPlaces().some(id => !places.includes(id));
  if (outside && next.level && worldLevel() !== next.level) throw new Error(
    `This map uses ${LEVELS[next.level].name} difficulty. Other regions share a different difficulty. Load a matching map or use an empty world.`,
  );
  for (const id of places) {
    const key = id + '/wild';
    const best = games[key]?.best;
    delete games[key];
    if (next.games[id] || best !== undefined) games[key] = { best, game: next.games[id] };
    const single = games[id];
    if (single?.game && (single.game.rules ?? 1) < ALONE_SINCE) single.countedFrom = single.game.moves.length;
  }
  const world: Record<string, unknown> = {
    ...read(WORLD_KEY), [lessonsKey(region)]: next.learned, [openKey(region)]: next.open,
    level: outside ? worldLevel() : next.level,
  };
  for (const key of ['opened', 'ladders', 'played', 'corridors'] as const) {
    world[key] = [...worldNow(key).filter(value => !value.split('|').some(id => places.includes(id))), ...next[key]];
  }
  const restore = () => [LONG_KEY, WORLD_KEY].forEach((key, i) => {
    if (before[i] === null) localStorage.removeItem(key);
    else localStorage.setItem(key, before[i]!);
  });
  try {
    localStorage.setItem(LONG_KEY, JSON.stringify(games));
    localStorage.setItem(WORLD_KEY, JSON.stringify(world));
  } catch {
    restore();
    throw new Error('Not enough storage to load this map.');
  }
  return restore;
}
