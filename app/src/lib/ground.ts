/** What a species is and what ground it needs, how many there are, and how many could live here. */
import { FLYING_FORMS } from '../../../pack-tools/lib/vocabulary';
import type { Way } from '../../../pack-tools/lib/vocabulary';
import type { Species } from '../types';
import type { Board, GameState, Ground } from './board';
import { PLANT_FORMS } from './designTokens';
import { OPEN, atHomeInField, ladderOf, lightFit, wantsMoreLight } from './land';
import { getCommonName } from './labels';
import { BEAVERS_DAM, HOLES_HOLD, MIX_KINDS, NEW_ANIMALS, NEW_PLANTS, ROOM, ROOM_AWAY, ROOM_TOO_WET, TURNS } from './numbers';
import { belongsIn } from './settings';
import { MARSH, POND, WATER, WET_HABITATS, atHomeAt, fitAt } from './water';
import type { Fit } from './water';

/** A long game offers the natural way first, and what is bought lasts for good */
export const isLasting = (board: Board) => !!board.isLong;
export const plantKinds = (board: Board, patch: string[]) => patch.filter(id => isPlant(board.speciesById.get(id)!)).length;
export const isMixed = (board: Board, patch: string[]) => isLasting(board) && plantKinds(board, patch) >= MIX_KINDS;
/** How many beavers it takes to look after a dam that is already there */
export const damKeepers = (board: Board) => (isLasting(board) ? 1 : BEAVERS_DAM);
const THREATENED = new Set(['VU', 'EN', 'CR']);
/** How a species gets to a place nearby by itself, or null when we know of no way */
export const wayOf = (species: Species): Way | null => species.arrives?.by ?? (FLYING_FORMS.has(species.form) ? 'air' : null);
/** How well the ground suits a species. Always right where neither water nor woods come and go */
const groundFit = (board: Board, state: Ground, id: string): Fit => {
  const species = board.speciesById.get(id)!;
  if (state.store && board.pondLife?.includes(id)) {
    return state.store.hollow ? fitAt(species, POND, true) : 'none';
  }
  if (state.water !== undefined) return fitAt(species, state.water, true);
  const ladder = ladderOf(state);
  return ladder ? ladder.fit(species, ladder.now) : 'full';
};

export const isPlant = (species: Species) => PLANT_FORMS.has(species.form);
export const isThreatened = (species: Species) => THREATENED.has(species.conservation_status ?? '');
/** A daily game ends after its last turn. A long one stops at the end of its first chapter, until the player goes on */
/** The last chapter with goals */
export const LAST_CHAPTER = 4;
/** The last chapter was completed once. It stays so, whatever is lost later */
export const isFinished = ({ long }: GameState) => (long?.chapter ?? 1) > LAST_CHAPTER || (long?.chapter === LAST_CHAPTER && !!long.isDone);
export const isOver = (state: GameState) => (state.long ? !!state.long.isDone : state.turn >= TURNS);

export const livesOnlyInPond = (species: Species) => !!species.habitat?.length && species.habitat.every(h => h === 'pond' || h === 'lake');
export const livesInPond = (species: Species) => !!species.habitat?.includes('pond') && species.form !== 'fish';
/** True for a species of this kind of land, and for pond life once there is a pond */
export function isAtHome(board: Board, state: Ground, id: string): boolean {
  const species = board.speciesById.get(id)!;
  if (state.water !== undefined) return atHomeAt(species, state.water, true);
  if (state.woody !== undefined) return atHomeInField(species, state.woody, state.goesOn);
  if (state.light !== undefined) return belongsIn(species.habitat, board.setting) && lightFit(species, state.light) === 'full';
  return belongsIn(species.habitat, board.setting) || (!!state.long?.hasPond && livesInPond(species)) || (isWet(state) && likesWetGround(species));
}

const WET_GROUND = new Set(WET_HABITATS);
/** Plants go by their wetland rating, animals by where they are known to live */
export const likesWetGround = (species: Species) =>
  (PLANT_FORMS.has(species.form) ? species.wetland_rating === 'OBL' || species.wetland_rating === 'FACW' : !!species.habitat?.some(h => WET_GROUND.has(h)));
export const likesDryGround = (species: Species) => species.wetland_rating === 'FACU' || species.wetland_rating === 'UPL';
/** True while a dam holds the water back */
export const isWet = (state: Pick<GameState, 'long'>) => state.long?.damUntil !== undefined;
/** True for a plant that has less room now, because the ground is wet */
export const isTooWet = (board: Board, state: Ground, id: string) => {
  const species = board.speciesById.get(id)!;
  if (state.water === undefined) return isWet(state) && likesDryGround(species);
  // Wrong now, and right with less water
  return fitAt(species, state.water, true) !== 'full' && WATER.some((_, less) => less < state.water! && fitAt(species, less) === 'full');
};
/** False for life of a pond when the water is gone, and for life of a meadow when trees stand on it */
export const hasGround = (board: Board, state: Ground, id: string) => groundFit(board, state, id) !== 'none';
/** What a species thinks of the ground here, in few words, or null when it is right */
export function groundNote(board: Board, state: Ground, id: string): string | null {
  if (isTooWet(board, state, id)) return state.water !== undefined && state.water >= MARSH && isPlant(board.speciesById.get(id)!) ? 'Grows higher up the bank' : 'Likes it drier';
  if (groundFit(board, state, id) === 'full') return null;
  if (state.water !== undefined) return hasGround(board, state, id) ? 'Likes it wetter' : 'Needs more water';
  if (state.light !== undefined) return !hasGround(board, state, id) ? 'Needs sun' : wantsMoreLight(board.speciesById.get(id)!, state.light) ? 'Likes more light' : 'Likes more shade';
  if (state.woody !== undefined) return !hasGround(board, state, id) ? 'Needs open land' : state.woody === OPEN ? 'Wants taller cover' : 'Likes it more open';
  return hasGround(board, state, id) ? 'Likes it wetter' : 'Needs more water';
}
/** What can no longer live here with this much water */
export const leftDry = (board: Board, state: Pick<GameState, 'patch'>, water: number) => state.patch.filter(id => fitAt(board.speciesById.get(id)!, water) === 'none');
/** How many here can build a dam, and keep it up */
export const damBuilders = (board: Board, state: GameState): number =>
  state.patch.filter(id => board.speciesById.get(id)!.builds_dams).reduce((sum, id) => sum + countOf(board, state, id), 0);

export const listNames = (board: Board, ids: string[]) => ids.map(id => nameOf(board, id)).join(', ').replace(/, ([^,]*)$/, ' and $1');

export function nameOf(board: Board, id: string): string {
  const species = board.speciesById.get(id);
  return species?.short_name ?? getCommonName(species?.common_name ?? id);
}

/** How many of a species the patch holds. A species with no count yet has just arrived */
export function countOf(board: Board, state: Pick<GameState, 'count'>, id: string): number {
  return state.count[id] ?? (board.needs.has(id) ? NEW_ANIMALS : NEW_PLANTS);
}

/** True for a species that nests in holes and has no boxes yet */
export const lacksBox = (board: Board, state: Pick<GameState, 'long'>, id: string) =>
  !!board.takesBox?.includes(id) && !state.long?.boxes?.includes(id);

/** The most of a species there can ever be here. Plants from another kind of land never do as well */
export function mostOf(board: Board, state: Ground, id: string): number {
  const isPoor = groundFit(board, state, id) !== 'full';
  const isAway = !board.needs.has(id) && !isAtHome(board, state, id);
  return board.room?.[id] ?? (isPoor ? ROOM_TOO_WET : isAway ? ROOM_AWAY : isTooWet(board, state, id) ? ROOM_TOO_WET : lacksBox(board, state, id) ? HOLES_HOLD : ROOM);
}
