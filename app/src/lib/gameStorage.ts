import { scheduledDay } from './dailyGoals';
import { playable } from './rules';
import { nextMap } from './recordStore';
import { LEVELS, LEVEL_IDS, levelMark, levelOf } from './level';
import type { Level } from './level';
import { SLOW_SEED } from './slow';
import type { Help, Move } from './board';
import type { LearnId } from './tree';
import { CAMPAIGN_WORK } from '../../../pack-tools/lib/vocabulary';
import type { CampaignWork } from '../../../pack-tools/lib/vocabulary';
import { isMove } from './moveTypes';

// v14: daily patches are calmer, so older scores can't be compared
const BEST_KEY = 'living-patch-game-v14';
const PROGRESS_KEY = 'living-patch-game-progress-v14';

/** Games started today, so a refresh picks up where it left off. */
interface Progress {
  day: string;
  /** The patch on screen */
  seed: string;
  moves: Record<string, Move[]>;
  /** Same place-qualified keys as moves. Null means an older unrestricted game. */
  practiceByBoard?: Record<string, CampaignWork[] | null>;
  practiceTools?: CampaignWork[]; // Earlier single snapshot
}

function read(key: string): Record<string, unknown> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '{}');
    return saved && typeof saved === 'object' ? (saved as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function write(key: string, value: object) {
  try {
    localStorage.setItem(key, JSON.stringify(key === WORLD_KEY ? { ...value, freshStart: true } : value));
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

export function dayForPlace(day: string, place: string): string {
  const original = place === 'pennypack' ? day : day + '@' + place;
  if (Object.hasOwn(readProgress(day).moves, original) || readBest(original) || hasBrokenDay(day, original)) return day;
  return scheduledDay(day, place);
}

export function readMoves(day: string, seed: string): Move[] {
  const moves = readProgress(day).moves[seed];
  return Array.isArray(moves) ? moves : [];
}

export function hasBrokenDay(day: string, seed: string): boolean {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw === null) return false;
    const saved: unknown = JSON.parse(raw);
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return true;
    const progress = saved as Record<string, unknown>;
    if (progress.day !== day) return false;
    if (typeof progress.seed !== 'string') return true;
    if (!progress.moves || typeof progress.moves !== 'object' || Array.isArray(progress.moves)) return true;
    const moves = (progress.moves as Record<string, unknown>)[seed];
    return moves !== undefined && !Array.isArray(moves);
  } catch {
    return true;
  }
}

export function hasResetDay(day: string, seed: string): boolean {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw === null) return false;
    const saved: unknown = JSON.parse(raw);
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return false;
    const progress = saved as Record<string, unknown>;
    if (progress.day !== day || !progress.moves || typeof progress.moves !== 'object' || Array.isArray(progress.moves)) return false;
    const moves = (progress.moves as Record<string, unknown>)[seed];
    return Array.isArray(moves) && moves.length === 0;
  } catch {
    return false;
  }
}

export function practiceTools(day: string, boardSeed: string, current: CampaignWork[], resuming: boolean) {
  const progress = readProgress(day);
  const tools = progress.practiceByBoard?.[boardSeed];
  if (tools === null) return undefined;
  if (validTools(tools)) return tools;
  // Old saves have no per-board snapshot. Preserve played boards and the
  // last open Practice board even if it has no moves yet.
  if (Object.hasOwn(progress.moves, boardSeed) || (!progress.practiceByBoard && resuming)) {
    return validTools(progress.practiceTools) ? progress.practiceTools : undefined;
  }
  return current;
}

export function saveSeed(day: string, seed: string, boardSeed: string, tools?: CampaignWork[]) {
  const progress = readProgress(day);
  const previous = seed === progress.seed ? progress.practiceByBoard : {};
  write(PROGRESS_KEY, { ...progress, seed, practiceByBoard: { ...previous, [boardSeed]: tools ?? null } });
}

export function saveMoves(day: string, seed: string, moves: Move[]) {
  const progress = readProgress(day);
  write(PROGRESS_KEY, { ...progress, moves: { ...progress.moves, [seed]: moves } });
}

const LONG_KEY = 'living-patch-game-long-v1';

/** Preserve the original storage bytes before replacing a game that cannot be replayed. */
export function keepUnreplayable(mode: 'day' | 'long'): void {
  const key = mode === 'day' ? PROGRESS_KEY : LONG_KEY;
  const original = localStorage.getItem(key);
  if (original === null) throw new Error('The saved game is no longer available.');
  if (mode === 'long') {
    const games: unknown = JSON.parse(original);
    if (!games || typeof games !== 'object' || Array.isArray(games)) {
      throw new Error('The saved games cannot be separated safely.');
    }
  }
  const prefix = `${key}-recovery-`;
  let n = 1;
  while (localStorage.getItem(prefix + n) !== null) n++;
  localStorage.setItem(prefix + n, original);
  if (localStorage.getItem(prefix + n) !== original) throw new Error('The recovery copy could not be verified.');
}

/** A slot may exist even when its game is too old or malformed for readLong. */
export function hasStoredLong(place: string): boolean {
  try {
    const saved = localStorage.getItem(LONG_KEY);
    if (saved === null) return false;
    const games: unknown = JSON.parse(saved);
    if (!games || typeof games !== 'object' || Array.isArray(games)) return true;
    const entry: unknown = (games as Record<string, unknown>)[place];
    if (entry === undefined) return false;
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return true;
    return 'game' in entry;
  } catch {
    return true;
  }
}
/** The one long game going on in each place, kept until the player starts another */
export interface LongGame {
  seed: string;
  moves: Move[];
  /** Missing in storage from before rules were recorded. */
  rules?: number;
  /** What another patch gave it at the start */
  help?: Help;
  /** Knowledge saved when a story-campaign patch first began */
  campaignKnownAtStart?: CampaignWork[];
  skirmishTools?: CampaignWork[];
}
/** Another deal of cards. `start` is one of the ways a game can begin in that place (`startOf`) */
export const newSeed = (start?: string, isSlow = false, level: Level = 'usual') => `${isSlow ? SLOW_SEED : 'long-'}${levelMark(level)}${Math.random().toString(36).slice(2, 7)}${start ? `~${start}` : ''}`;
const longGames = () => read(LONG_KEY) as Record<string, { game?: LongGame; best?: number }>;
const movesReadable = (moves: unknown): moves is Move[] => Array.isArray(moves) &&
  moves.every(move => move && typeof move === 'object' && typeof move.type === 'string');

export const validTools = (value: unknown): value is CampaignWork[] =>
  Array.isArray(value) && value.every(id => CAMPAIGN_WORK.some(work => work === id));

export const readLong = (place: string): LongGame | null => {
  const game = longGames()[place]?.game;
  return game && playable(game.rules) && typeof game.seed === 'string' && movesReadable(game.moves)
    && (game.skirmishTools === undefined || validTools(game.skirmishTools)) ? game : null;
};
const WORLD_KEY = 'living-patch-game-world-v1';
/** What is kept for the whole map: streams opened, ladders and corridors made by games that are gone, and what the player has learned */
type World = 'opened' | 'ladders' | 'corridors' | 'played' | `learned:${string}` | `open:${string}`;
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
function contributions(get: (shelf: string, game: LongGame) => string[]): string[] {
  return Object.entries(longGames()).flatMap(([shelf, entry]) => {
    const game = entry?.game;
    return shelf.endsWith('/wild') && game && playable(game.rules) && movesReadable(game.moves) ? get(shelf, game) : [];
  });
}

const combined = (key: World, current: string[]) => [...new Set([...worldNow(key), ...current])];
export const openedStreams = () => combined('opened', contributions((_, game) => madeIn(game, 'open')));
export const builtLadders = () => combined('ladders', contributions((_, game) => madeIn(game, 'ladder')));
export const madeCorridors = () => combined('corridors', contributions(corridorsIn));
const isOnMap = (shelf: string, game: LongGame) => game.moves.length > 0 && shelf.endsWith('/wild');
export const playedPlaces = () => combined('played', contributions((shelf, game) => (isOnMap(shelf, game) ? [placeOf(shelf)] : [])));

const lessonsKey = (region: string) => `learned:${region}` as const;
export const readLearned = (region: string): LearnId[] => {
  return worldNow(lessonsKey(region)) as LearnId[];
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
export const readOpen = ({ region }: MapScope): string[] => worldNow(openKey(region));
export function saveOpen(map: MapScope, ids: string[] = []) {
  const kept = readOpen(map);
  const all = [...new Set([...kept, ...ids])];
  if (all.length > kept.length || !(openKey(map.region) in read(WORLD_KEY))) write(WORLD_KEY, { ...read(WORLD_KEY), [openKey(map.region)]: all });
}

/** The game goes, but what it did for the whole map stays */
function keepForWorld(place: string, game: LongGame) {
  if (!place.endsWith('/wild')) return;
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
  if (place.endsWith('/wild') && game.moves.length + (last?.moves.length ?? 0) > 0 && !keptLevel()) write(WORLD_KEY, { ...read(WORLD_KEY), level: levelOf(game.seed) });
  if (last && last.seed !== game.seed) keepForWorld(place, last);
  const games = longGames();
  const previous = games[place];
  write(LONG_KEY, { ...games, [place]: { ...previous, game } });
}
const keptLevel = () => LEVEL_IDS.find(id => id === read(WORLD_KEY).level);
/** The one difficulty of the whole world, or null while nothing was begun. Its first patch sets it, and restarting the world clears it */
export function worldLevel(): Level | null {
  return keptLevel() ?? null;
}
/** The most wishes that came true in one long game */
export const readLongBest = (place: string): number => Number(longGames()[place]?.best) || 0;
export function saveLongBest(place: string, wishes: number): number {
  const best = Math.max(readLongBest(place), wishes);
  write(LONG_KEY, { ...longGames(), [place]: { ...longGames()[place], best } });
  return best;
}

/** The shelves with a long game on them that was begun */
export const startedLong = (): string[] => Object.entries(longGames()).flatMap(([id, entry]) => entry?.game?.moves?.length && playable(entry.game.rules) ? [id] : []);
const worldPlaces = () => Object.entries(longGames()).flatMap(([id, entry]) =>
  id.endsWith('/wild') && playable(entry?.game?.rules) ? [placeOf(id)] : []);
/** Includes games that cannot be replayed, for replacement warnings. */
export const storedWorldPlaces = () => Object.keys(longGames()).filter(id => id.endsWith('/wild') && hasStoredLong(id)).map(placeOf);

export interface MapScope { region: string; places: string[] }
const belongsTo = (value: string, places: string[]) => value.split('|').some(id => places.includes(id));

function requireReadableMapStorage(region?: string) {
  for (const key of [LONG_KEY, WORLD_KEY]) {
    const raw = localStorage.getItem(key);
    if (raw === null) continue;
    let value: unknown;
    try { value = JSON.parse(raw); } catch { throw new Error('Saved map data cannot be read. It has been kept unchanged.'); }
    if (!isRecord(value)) throw new Error('Saved map data cannot be read. It has been kept unchanged.');
    const regionFields = region === undefined
      ? Object.keys(value).filter(field => field.startsWith('learned:') || field.startsWith('open:'))
      : [lessonsKey(region), openKey(region)];
    if (key === WORLD_KEY && ([...['opened', 'ladders', 'corridors', 'played'], ...regionFields].some(field =>
      value[field] !== undefined && (!Array.isArray(value[field]) || !value[field].every(id => typeof id === 'string')))
      || (value.level != null && !LEVEL_IDS.some(level => level === value.level)))) {
      throw new Error('Saved map data cannot be read. It has been kept unchanged.');
    }
  }
}

/** An omitted scope includes disabled packs. Standalone games and personal records survive both resets. */
export function restartWorld(scope?: MapScope) {
  requireReadableMapStorage(scope?.region);
  const games = longGames();
  const includes = (id: string) => !scope || scope.places.includes(id);
  if (worldPlaces().some(includes)) nextMap(scope?.region);
  for (const [shelf, entry] of Object.entries(games)) {
    if (!entry || !includes(placeOf(shelf))) continue;
    if (shelf.endsWith('/wild')) {
      if (entry.best) games[shelf] = { best: entry.best };
      else delete games[shelf];
    }
  }
  write(LONG_KEY, games);
  write(WORLD_KEY, scope ? {
    ...read(WORLD_KEY),
    [lessonsKey(scope.region)]: [],
    [openKey(scope.region)]: [],
    played: worldNow('played').filter(id => !includes(id)),
    opened: worldNow('opened').filter(id => !id.split('|').some(includes)),
    ladders: worldNow('ladders').filter(id => !id.split('|').some(includes)),
    corridors: worldNow('corridors').filter(pair => !pair.split('|').some(includes)),
  } : {});
}

const CAMPAIGN_KEY = 'living-patch-game-campaign-v1';
const OLD_STORY_CAMPAIGN_KEY = 'living-patch-game-story-campaign-v1';
const STORY_CAMPAIGN_KEY = 'living-patch-game-story-campaign-v2';
/** A campaign being played. Its patches are apart from the long games of the map */
export interface CampaignSave {
  pondFirst?: boolean;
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
const readCampaignFrom = (key: string, id: string): CampaignSave | null => {
  const save = read(key) as Partial<CampaignSave>;
  return save.id === id && typeof save.done === 'number' && Array.isArray(save.chosen) && save.games && Object.values(save.games).every(g => g && playable(g.rules)) ? (save as CampaignSave) : null;
};
export function hasStoredCampaign(story: boolean): boolean {
  try {
    const raw = localStorage.getItem(story ? STORY_CAMPAIGN_KEY : CAMPAIGN_KEY);
    if (raw === null) return false;
    const save: unknown = JSON.parse(raw);
    return !save || typeof save !== 'object' || Array.isArray(save) || Object.keys(save).length > 0;
  } catch {
    return true;
  }
}
export const readCampaign = (id: string): CampaignSave | null => readCampaignFrom(CAMPAIGN_KEY, id);
export const saveCampaign = (save: CampaignSave | null) => write(CAMPAIGN_KEY, save ?? {});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const nonnegativeInteger = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
const isStoryGame = (value: unknown): boolean => isRecord(value)
  && typeof value.seed === 'string' && value.seed.length > 0
  && typeof value.rules === 'number' && playable(value.rules)
  && Array.isArray(value.moves) && value.moves.every(isMove)
  && (value.campaignKnownAtStart === undefined || (Array.isArray(value.campaignKnownAtStart)
    && value.campaignKnownAtStart.every(work => CAMPAIGN_WORK.some(id => id === work))));
const isStorySave = (value: unknown, id: string): value is CampaignSave => isRecord(value)
  && (value.pondFirst === undefined || typeof value.pondFirst === 'boolean')
  && value.id === id && nonnegativeInteger(value.done) && typeof value.isPlaying === 'boolean'
  && Array.isArray(value.chosen) && value.chosen.every(choice => typeof choice === 'string')
  && nonnegativeInteger(value.from) && typeof value.seconds === 'number' && Number.isFinite(value.seconds) && value.seconds >= 0
  && isRecord(value.games) && Object.values(value.games).every(isStoryGame);

export const readStoryCampaign = (id: string): CampaignSave | null => {
  const saved = read(STORY_CAMPAIGN_KEY);
  return isStorySave(saved, id) ? saved : null;
};
export const saveStoryCampaign = (save: CampaignSave | null) => write(STORY_CAMPAIGN_KEY, save ?? {});
export const hasOlderStoryCampaign = (id: string): boolean => read(OLD_STORY_CAMPAIGN_KEY).id === id && !readStoryCampaign(id);
export function blockedStoryCampaign(id: string): boolean {
  try {
    const saved = localStorage.getItem(STORY_CAMPAIGN_KEY);
    return saved !== null && saved !== '{}' && !readStoryCampaign(id);
  } catch {
    return true;
  }
}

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
  return {
    opened: worldNow('opened').filter(id => belongsTo(id, scope.places)),
    ladders: worldNow('ladders').filter(id => belongsTo(id, scope.places)),
    corridors: worldNow('corridors').filter(pair => pair.split('|').every(here)),
    played: worldNow('played').filter(here),
    learned: readLearned(scope.region), open: readOpen(scope).filter(here), level: worldLevel(),
  };
}

export type RegionSave = ReturnType<typeof mapHistory> & { games: Record<string, LongGame> };

/** Replace just this region. Keep the original strings for rollback, including best scores. */
export function replaceRegion({ places, region }: MapScope, next: RegionSave) {
  requireReadableMapStorage(region);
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
  }
  const world: Record<string, unknown> = {
    ...read(WORLD_KEY), freshStart: true, [lessonsKey(region)]: next.learned, [openKey(region)]: next.open,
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
