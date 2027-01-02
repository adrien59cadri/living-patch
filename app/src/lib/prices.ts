/** What each move costs now, and whether it can be made. */
import { pondCosts } from './fishing';
import { hasMoreNearby } from './arrivals';
import { campaignBlock, isActionId } from './campaignWork';
import type { Board, Cost, GameState, Move } from './board';
import { DRY_BANK_TREES } from './dryCreek';
import { isEvent } from './events';
import { damBuilders, isAtHome, isLasting, isOver, isThreatened, lacksBox } from './ground';
import { THICKET } from './land';
import { isWalled } from './herd';
import { canOpen } from './landSteps';
import { canLive, nearbyOf } from './needs';
import {
  AWAY_COST, BOX_COST, CHAPTER_POND_COST, CORRIDOR_COST, COST_PER_STEP, CREW_COST, CULL_COST, DAM_COST, DEER_FENCE_COST, DRAIN_COST,
  EFFORT_PER_TURN, FELL_COST, FENCE_COST, GAP_PLAN_COST, GIRDLE_COST, HUNT_COST, LADDER_COST, LASTING_COST, MEND_COST, MEND_WITHIN,
  MOST_VOLUNTEERS, MOW_COST, MOW_PART_COST, MOW_PLAN_COST, STORY_MOW_PLAN_COST, NEW_WISH_COST, NURSERY_COST, OPEN_COST, PROTECT_COST, RAISE_SCARCEST,
  SEED_COST, SHARE_COST, SWAP_COST, VOLUNTEER_COST, VOLUNTEER_COST_RISES, WALL_COST, WILD_EFFORT_PER_TURN, pullCost,
} from './numbers';
import { canGiveSeed, canHelp, raisable } from './nursery';
import { workPrices } from './pondWeather';
import { stepOf } from './score';
import { settlementPrice } from './settlement';
import { hasTimeToAdd } from './slow';
import { PAYMENT, PAYMENTS } from './stepBack';
import { isExposed, isHeldByPlants, setbackOf } from './trouble';
import { profiles, work } from './waterBudget';

const LEAST_ANIMAL_COST = 2;

export function canAdd(board: Board, state: GameState, id: string): boolean {
  return canDo(board, state, { type: 'add', id });
}

/**
 * The effort it takes to bring a species in, given what the patch is like now. Plants take 1. An animal
 * takes more for each step up the food chain and if threatened, less 1 for each extra food it finds.
 * Both take more when they belong in another kind of land.
 */
export function costOf(board: Board, state: Pick<GameState, 'patch' | 'long' | 'water' | 'woody' | 'light'>, id: string): Cost {
  const { patch } = state;
  const isAway = !isAtHome(board, state, id);
  if (!board.needs.has(id)) {
    const away = isAway ? AWAY_COST.plant : 0;
    return { total: (board.stock?.includes(id) ? 0 : 1) + away, step: 0, extraFood: 0, threatened: false, away };
  }
  const away = isAway ? AWAY_COST.animal : 0;
  const step = Math.max(1, stepOf(board, [...patch, id], id));
  const foods = new Set(board.needs.get(id)!.filter(n => n.kind === 'food').flatMap(n => n.providers).filter(p => patch.includes(p)));
  const extraFood = Math.max(0, foods.size - 1);
  const threatened = isThreatened(board.speciesById.get(id)!);
  return { total: Math.max(LEAST_ANIMAL_COST, 1 + step * COST_PER_STEP + (threatened ? 1 : 0) + away - extraFood), step, extraFood, threatened, away };
}

export const incomeOf = (board: Board, state: GameState) => (board.animalsCome ? WILD_EFFORT_PER_TURN : EFFORT_PER_TURN) + state.volunteers;

export const herdAction = (type: string) => ['cull', 'wall', 'hunt', 'fence', 'deer_fence'].includes(type);

type MapWork = 'seed' | 'share' | 'open' | 'ladder' | 'corridor';
type WaterWork = 'pond' | 'build' | 'mend' | 'outlet' | 'close' | 'drain' | 'dam';
type LandWork = 'mow_part' | 'mow' | 'mow_plan' | 'girdle' | 'fell' | 'gap_plan';

/** What helps other places */
function mapPrice(board: Board, state: GameState, type: MapWork, id: string): number | null {
  switch (type) {
    case 'seed': return canGiveSeed(board, state, id) ? SEED_COST : null;
    case 'share': return !board.standsAlone && canHelp(state) && state.long!.hasNursery && !state.long!.isShared ? SHARE_COST : null;
    case 'open': return canHelp(state) && board.opens?.some(o => o.to === id && (!o.retiredFrom || (board.rules ?? 0) < o.retiredFrom)) && !state.long!.opened?.includes(id) ? OPEN_COST : null;
    case 'ladder': return canHelp(state) && board.opens?.some(o => o.to === id && o.ladder && (!o.retiredFrom || (board.rules ?? 0) < o.retiredFrom)) && ![...(state.long!.opened ?? []), ...(state.long!.ladders ?? [])].includes(id) ? LADDER_COST : null;
    case 'corridor': return canHelp(state) && board.roads?.some(r => r.to === id) && !state.long!.joined?.includes(id) ? CORRIDOR_COST : null;
  }
}

/** Ponds, dams and outlets */
function waterPrice(board: Board, state: GameState, type: WaterWork): number | null {
  switch (type) {
    case 'pond': return !(state.store && profiles[board.setting.id].tide) && state.long?.wentOn && !state.long.hasPond && board.pondLife!.length > 0 ? CHAPTER_POND_COST : null;
    case 'build': case 'mend': case 'outlet': case 'close':
      return state.store && state.water !== undefined && work(state.store, type) ? workPrices[type] : null;
    case 'drain':
      return state.store && state.water !== undefined && work(state.store, 'drain') ? DRAIN_COST : null;
    case 'dam': {
      if (!state.store || !profiles[board.setting.id].stream) return null;
      if (!board.wetLife || !state.long) return null;
      const { damUntil, wentOn } = state.long;
      if (damUntil === undefined) return wentOn ? DAM_COST : null;
      // Beavers mend it themselves
      return damBuilders(board, state) === 0 && damUntil - state.turn <= MEND_WITHIN ? MEND_COST : null;
    }
  }
}

/** Mowing a field, and letting light into a wood */
function landPrice(board: Board, state: GameState, type: LandWork): number | null {
  switch (type) {
    case 'mow_part': return (state.meadow ? state.meadow.last !== state.turn : state.woody) && !state.long?.hasMowing ? MOW_PART_COST : null;
    case 'mow': return state.woody && state.woody >= THICKET && !state.long?.hasMowing ? MOW_COST : null;
    case 'mow_plan': return state.woody !== undefined && (state.long?.chapter ?? 1) > 1 && !state.long!.hasMowing ? (board.storyMeadow ? STORY_MOW_PLAN_COST : MOW_PLAN_COST) : null;
    case 'girdle': return canOpen(board, state) && state.opensAt === undefined ? GIRDLE_COST : null;
    case 'fell': return canOpen(board, state) ? FELL_COST : null;
    case 'gap_plan': return !!state.light && (state.long?.chapter ?? 1) > 1 && !state.long!.keepsGaps ? GAP_PLAN_COST : null;
  }
}

/** What a move costs now, or null when there is nothing for it to do. */
export function priceOf(board: Board, state: GameState, move: Move): number | null {
  if (isActionId(move.type) && campaignBlock(board, state, move.type)) return null;
  if (!board.grazer && (herdAction(move.type) || (move.type === 'event' && ['hunters', 'deer_came'].includes(move.id)))) return null;
  switch (move.type) {
    case 'runoff_cut': return state.fishing && !state.fishing.reduced ? pondCosts.runoff_cut : null;
    case 'skim': return state.fishing?.algae ? pondCosts.skim : null;
    case 'landing': return state.fishing && !state.fishing.access && state.long?.chapter === 2 ? pondCosts.landing : null;
    case 'shell': case 'stock': case 'survey': return settlementPrice(state.settlement, move.type);
    case 'add': return state.row.includes(move.id) && canLive(board, state, move.id)
      && (!board.dryCreek || !DRY_BANK_TREES.includes(move.id) || state.dryCreek?.slots.some(slot => slot && !slot.tree))
      ? costOf(board, state, move.id).total : null;
    case 'pull': return state.cover[move.id] > 0 && !board.invaders.find(i => i.species.id === move.id)?.pest ? pullCost(state.cover[move.id]) : null;
    case 'fence': return state.patch.includes(move.id) && board.browsed.has(move.id) && !state.fenced.includes(move.id) ? FENCE_COST : null;
    case 'box': return lacksBox(board, state, move.id) && [...state.patch, ...state.row, ...nearbyOf(board, state)].includes(move.id) ? BOX_COST : null;
    case 'seed': case 'share': case 'open': case 'ladder': case 'corridor': return mapPrice(board, state, move.type, 'id' in move ? move.id : '');
    case 'cull': return state.herd > 0 && (!board.dryCreek || state.culls === 0) ? CULL_COST : null;
    case 'wall': return !isLasting(board) && state.herd > 0 && !isWalled(state) && !state.long?.hasDeerFence ? WALL_COST : null;
    // Where animals come by themselves there is half the effort, and the deer cost as much
    case 'hunt': return !state.isHunted && (state.long?.chapter !== 1 || board.animalsCome) ? HUNT_COST : null;
    case 'stepBack': return board.valleyTrial && (state.long?.chapter ?? 0) > 4 && state.volunteers > 0
      && (state.long?.retreat?.paid ?? 0) < PAYMENTS && state.long?.retreat?.paidAt !== state.turn ? PAYMENT : null;
    case 'crew': return !board.settlement && !state.long?.retreat && (state.long?.chapter ?? 1) > 1 && !state.long!.hasCrew ? CREW_COST : null;
    case 'deer_fence': return board.chapters && state.long!.chapter! > 2 && !state.long!.hasDeerFence ? DEER_FENCE_COST : null;
    case 'nursery': return board.chapters && state.long!.chapter! > 2 && !state.long!.hasNursery ? NURSERY_COST : null;
    case 'raise': return state.long?.hasNursery && (move.id === RAISE_SCARCEST ? state.long.raises !== undefined : move.id !== state.long.raises && raisable(board, state).includes(move.id)) ? 0 : null;
    case 'wish': return state.long ? NEW_WISH_COST : null;
    case 'volunteer': return !state.long?.retreat && state.volunteers < MOST_VOLUNTEERS ? VOLUNTEER_COST + state.volunteers * VOLUNTEER_COST_RISES : null;
    case 'protect': {
      const { id, protect } = setbackOf(board, state).setback;
      const isDone = isHeldByPlants(board, state.patch, id);
      return protect && !isDone && isExposed(board, state) ? (isLasting(board) ? LASTING_COST : PROTECT_COST) : null;
    }
    case 'pond': case 'build': case 'mend': case 'outlet': case 'close': case 'drain': case 'dam': return waterPrice(board, state, move.type);
    case 'mow_part': return board.dryCreek ? state.dryCreek?.slots.some(slot => !slot) ? MOW_PART_COST : null : landPrice(board, state, move.type);
    case 'mow': case 'mow_plan': case 'girdle': case 'fell': case 'gap_plan': return landPrice(board, state, move.type);
    case 'goOn': return state.long && isOver(state) ? 0 : null;
    // What happened between two visits of a campaign. Never offered as a button
    case 'event': return state.long && isEvent(move.id) ? 0 : null;
    // Where animals come by themselves, others can be looked for even when every plant is used
    case 'swap': return state.row.length > 0 || hasMoreNearby(board, state) ? SWAP_COST : null;
    case 'end': return 0;
  }
}

export function canDo(board: Board, state: GameState, move: Move): boolean {
  if (move.type === 'add' && !hasTimeToAdd(board, state)) return false;
  const price = isOver(state) && move.type !== 'goOn' ? null : priceOf(board, state, move);
  return price !== null && price <= state.effort;
}
