import { CLEAN_TURNS } from './stepBack';
import { canHelp, totalOf } from './game';
import type { Board, GameState } from './game';
import { MOST_KEPT, readRecords, save } from './recordStore';
import type { FirstId, MapRecord, PatchRecord } from './recordStore';

/** What long games add to the achievements. They are kept in recordStore.ts */
const dayOf = (now: Date) => [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
/** Best first. Of two that are equal, the older one stays ahead */
const ranked = <T extends { points: number }>(all: T[]): T[] => [...all].sort((a, b) => b.points - a.points);
/** Puts one in, or raises it when it is there. Null when that changes nothing */
function withBest<T extends { points: number }>(all: T[], one: T, isSame: (other: T) => boolean): T[] | null {
  const before = all.find(isSame);
  return before && before.points >= one.points ? null : ranked([...all.filter(other => !isSame(other)), one]);
}

const CHAPTERS = 4;
const chapterOf = (state: GameState) => state.long?.chapter ?? 1;
/** What one long game shows the player has done. Those about the whole map are found on the map */
export function firstsIn(board: Board, state: GameState): FirstId[] {
  const { long } = state;
  if (!long) return [];
  const isRooted = canHelp(state);
  const met: Partial<Record<FirstId, boolean>> = {
    valley: long.retreat?.clean === CLEAN_TURNS,
    rooted: isRooted,
    // After the four with goals comes one that is open. Games from before rules 8 have fewer
    stands: (board.chapters?.length ?? 0) > CHAPTERS && (chapterOf(state) > CHAPTERS || (chapterOf(state) === CHAPTERS && !!long.isDone)),
    species_50: state.patch.length >= 50,
    species_100: state.patch.length >= 100,
    hard: isRooted && board.level === 'hard',
    beaver: state.patch.some(id => board.speciesById.get(id)!.builds_dams),
    share: !!long.isShared,
    ladder: (long.ladders ?? []).length > 0,
    open: (long.opened ?? []).length > 0,
    corridor: (long.joined ?? []).length > 0,
  };
  return (Object.keys(met) as FirstId[]).filter(id => met[id]);
}

/** Keeps the firsts, and returns those that are new */
export function saveFirsts(ids: FirstId[], now = new Date()): FirstId[] {
  const records = readRecords();
  const fresh = ids.filter(id => !records.firsts[id]);
  if (fresh.length > 0) save({ ...records, firsts: { ...records.firsts, ...Object.fromEntries(fresh.map(id => [id, dayOf(now)])) } });
  return fresh;
}

/** Keeps the score of a long game, once its first chapter is behind it. An undone move does not take it back */
export function savePatchRecord(board: Board, state: GameState, place: string, now = new Date()) {
  if (!canHelp(state)) return;
  const records = readRecords();
  const isWild = !!board.animalsCome;
  const rules = board.rules ?? 1;
  const one: PatchRecord = {
    game: [place, isWild ? 'wild' : 'long', board.seed, rules].join('/'), place, isWild, isSlow: !!board.isSlow, level: board.level ?? 'usual',
    points: totalOf(board, state), species: state.patch.length, turn: state.turn + 1, chapter: chapterOf(state), rules, day: dayOf(now),
  };
  const patches = withBest(records.patches, one, other => other.game === one.game);
  if (!patches) return;
  const kept = patches.filter(p => patches.filter(other => other.place === p.place).indexOf(p) < MOST_KEPT);
  save({ ...records, patches: kept });
}

/** Keeps the score of a whole map: the points of its patches, the current Let them come game in each place */
export function saveMapRecord(region: string, patches: { board: Board; state: GameState }[], rules: number, now = new Date()) {
  if (patches.length === 0) return;
  const records = readRecords();
  const one: MapRecord = {
    map: `${region}/${records.regionMaps?.[region] ?? records.map}`, points: patches.reduce((sum, { board, state }) => sum + totalOf(board, state), 0),
    species: new Set(patches.flatMap(p => p.state.patch)).size, places: patches.length, rules, day: dayOf(now),
  };
  const maps = withBest(records.maps, one, other => other.map === one.map);
  if (!maps) return;
  const regionOf = (m: MapRecord) => m.map.split('/')[0];
  save({ ...records, maps: maps.filter(m => maps.filter(other => regionOf(other) === regionOf(m)).indexOf(m) < MOST_KEPT) });
}
