/** What comes next, such as a flood or a blight, and what stands against it. */
import type { Species } from '../types';
import type { Board, GameState } from './board';
import { FLOOD_RULES } from './rules';
import { countOf, damBuilders, damKeepers, isMixed, isPlant, isWet } from './ground';
import { removeFrom, risksOf } from './needs';
import { BEAVERS_DAM, HEDGE_KINDS, LIVING_BANK, LONG_SETBACK_EVERY } from './numbers';
import { EMPTY_BREAK, MENDED_BREAK, WATERED_DROUGHT } from './setbacks';
import type { Setback, SetbackId } from './setbacks';
import { MEADOW, afterBreak, fitAt } from './water';
import { profiles, skyAt, waterStep } from './waterBudget';

function scheduledSetback(board: Board, strikes: number) {
  const index = Math.round((strikes - board.setbackStrikes) / LONG_SETBACK_EVERY);
  return board.setbacks?.[index % board.setbacks.length] ?? board.setback;
}

/** The setback that is on its way, or was the last one, and the turn it strikes after */
export function setbackOf(board: Board, state: GameState): { setback: Setback; strikes: number } {
  const strikes = state.long?.strikes ?? board.setbackStrikes;
  const setback = state.long ? scheduledSetback(board, strikes) : board.setback;
  if (state.store && (setback.id === 'dam_break' || setback.id === 'dry_year')) {
    return { strikes, setback: { ...setback, hits: () => false, protect: undefined,
      does: setback.id === 'dam_break' ? 'damages the crest before work' : 'alternates dry and steady weather for six turns' } };
  }
  if (setback.id === 'dam_break' && state.water !== undefined) {
    const { water } = state;
    const now = water === MEADOW ? EMPTY_BREAK : damBuilders(board, state) >= damKeepers(board) ? MENDED_BREAK : { hits: (s: Species) => fitAt(s, afterBreak(water)) === 'none' };
    return { setback: { ...setback, ...now }, strikes };
  }
  return { setback: setback.id === 'drought' && isWet(state) ? { ...setback, ...WATERED_DROUGHT } : setback, strikes };
}

/** The animals that leave first when the coming setback strikes. None where the land itself holds it off */
export function firstToLeave(board: Board, state: Pick<GameState, 'patch' | 'long'>, { id }: Setback): string[] {
  if (isHeldByPlants(board, state.patch, id) || id === 'blight' && isMixed(board, state.patch)) return [];
  return state.patch.filter(a => risksOf(board, state, a).length > 0);
}

/** The plant that the most animals in the patch rely on. */
export function mostUsedPlant(board: Board, patch: string[]): string | null {
  let worst: string | null = null;
  let most = 0;
  for (const id of patch) {
    if (!isPlant(board.speciesById.get(id)!) || board.comers?.includes(id)) continue;
    const reliant = patch.filter(other => board.needs.get(other)?.some(n => n.providers.includes(id))).length;
    if (reliant > most) [worst, most] = [id, reliant];
  }
  return worst;
}

/** The trees and shrubs here that hold the stream bank */
export const bankOf = (board: Board, patch: string[]) => patch.filter(id => board.speciesById.get(id)!.holds_banks);
/** True when enough of them stand together to stop a flood */
export const hasLivingBank = (board: Board, patch: string[]) => bankOf(board, patch).length >= LIVING_BANK;
/** The trees and shrubs of country hedges here */
export const hedgeOf = (board: Board, patch: string[]) => patch.filter(id => board.speciesById.get(id)!.makes_hedge);
export const hasHedges = (board: Board, patch: string[]) => hedgeOf(board, patch).length >= HEDGE_KINDS;
/** What grows here stops this setback by itself, with nothing built */
export const isHeldByPlants = (board: Board, patch: string[], id: SetbackId) =>
  (id === 'flood' && hasLivingBank(board, patch)) || ((id === 'runoff' || (id === 'drought' && board.setting.id === 'hedgerows')) && hasHedges(board, patch));

/** The plants the setback would take from this patch, if nothing is done to stop it. */
export function plantsAtRisk(board: Board, patch: string[], { id, hits, hitsAnimals } = board.setback): string[] {
  if (isHeldByPlants(board, patch, id)) return [];
  if (id === 'blight' && isMixed(board, patch)) return [];
  if (hits) return patch.filter(id => (hitsAnimals || isPlant(board.speciesById.get(id)!)) && hits(board.speciesById.get(id)!));
  const plant = mostUsedPlant(board, patch);
  return plant ? [plant] : [];
}

/** True while the setback is still to come and the player has not stopped it. */
export const isExposed = (board: Board, state: GameState) => state.turn < setbackOf(board, state).strikes && !state.isProtected;

/** True for a plant that the coming setback is known to take. */
export function wouldBeHit(board: Board, state: GameState, id: string): boolean {
  const species = board.speciesById.get(id)!;
  const { setback } = setbackOf(board, state);
  if (isHeldByPlants(board, state.patch, setback.id)) return false;
  return isExposed(board, state) && (isPlant(species) || !!setback.hitsAnimals) && !!setback.hits?.(species);
}

/** What the land does once the player is done: deer eat, invaders spread, and what is coming comes. */
/** How the reason begins for an animal at risk that a setback drove out */
export const LEFT_FIRST = 'left first when';

/** A setback is hardest on animals that lack their usual food or home */
export function driveOut(board: Board, state: GameState, setback: Setback): GameState {
  return removeFrom(board, state, firstToLeave(board, state, setback).map(id => {
    const isFood = risksOf(board, state, id).some(n => n.kind === 'food');
    return { id, reason: `${LEFT_FIRST} ${setback.name} came: it had ${isFood ? 'only one kind of food' : 'none of its usual homes'}` };
  }));
}

// The chapter clock advances when a spell begins. Look back one interval while it runs.
export function forecastWater(board: Board, state: GameState) {
  if (!state.store) return;
  const p = profiles[board.setting.id];
  const strikes = state.long!.strikes;
  const due = strikes === state.turn + 1 ? strikes : strikes - LONG_SETBACK_EVERY;
  const offset = state.turn + 1 - due;
  const event = due < board.setbackStrikes || offset < 0 ? '' : scheduledSetback(board, due).id;
  const droughtTurns = p.capacity - (board.animalsCome ? 1 : 0);
  const sky = skyAt(board.seed, state.turn, event, offset, droughtTurns);
  const sheltered = event === 'drought' && (state.isProtected && !offset || state.long?.protected?.includes('drought')
    || isWet(state) || isHeldByPlants(board, state.patch, 'drought'));
  return waterStep(p, state.store, {
    sky, flood: event === 'flood' && !offset, sheltered: !!sheltered && !offset,
    builders: damBuilders(board, state) >= BEAVERS_DAM,
    bankDam: !!p.stream && (state.long?.damUntil ?? 0) > state.turn + 1,
    dug: state.long?.hasPond,
  });
}

export function floodRemaining(board: Board, state: GameState, id: string, atFlood = state) {
  if ((board.rules ?? 0) < FLOOD_RULES) return 0;
  if (state.freshPlants?.includes(id) || countOf(board, state, id) === 1) return 0;
  const cover = countOf(board, atFlood, id);
  return Math.floor(cover / 2);
}

export function floodWarning(board: Board, state: GameState, ids: string[]) {
  if ((board.rules ?? 0) < FLOOD_RULES) return;
  const thin = ids.filter(id => floodRemaining(board, state, id) > 0);
  return { thin, lost: ids.filter(id => !thin.includes(id)) };
}
