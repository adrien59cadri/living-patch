import { PAYMENT } from './stepBack';
import { profiles } from './waterBudget';
import { workPrices } from './pondWeather';
import {
  herdAction, BOX_COST, CORRIDOR_COST, CREW_COST, CULL_COST, CULL_SIZE, DAM_COST, DEER_FENCE_COST, FELL_COST, LADDER_COST, FENCE_COST, GAP_PLAN_COST, GIRDLE_COST, HOLES_HOLD, HUNT_COST, HUNT_KEEPS,
  LASTING_COST, MOST_SEEDS, MOST_VOLUNTEERS, MOW_COST, MOW_PART_COST, MOW_PLAN_COST, NURSERY_COST, NURSERY_GROWS, OPEN_COST, PROTECT_COST, SEED_COST, SHARE_COST, THRIVING_AT, VOLUNTEER_COST,
  WALL_COST, WALL_TURNS, DRAIN_COST, RAISE_COST, isLasting, pondCost, priceOf, pullCost,
} from './game';
import { GIRDLED_FALLS_AFTER } from './light';
import { listed } from './points';
import { TREE, stillToLearn } from './tree';
import type { Board, GameState, Move } from './game';
import type { LearnId } from './tree';

/*
 * Everything a player can do besides adding cards, described once: what it does, what it costs and when it opens.
 * The info behind each tile lists the actions that belong to it. The rules themselves are `priceOf` in game.ts.
 */
export type ActionId = Exclude<Move['type'], 'add' | 'swap' | 'end' | 'goOn' | 'wish' | 'raise' | 'event'>;

interface Action {
  icon: string;
  name: string | ((board: Board) => string);
  does: string | ((board: Board) => string);
  cost: number | ((board: Board, state: GameState) => number);
  /** The chapter of a long game it opens in. Left out when it is there from the start */
  from?: number | ((board: Board) => number | undefined);
  /** Done once and for good */
  isDone?: (state: GameState) => boolean;
  /** Where to do it, when it is not a button on the tile */
  how?: string;
}

const branch = (move: 'share' | 'open' | 'corridor') => TREE.find(b => b.move === move)!;
const changesWater = (board: Board) => !board.wetLife;

export const ACTIONS: Record<ActionId, Action> = {
  stepBack: { icon: '🌿', name: 'Step back', does: 'Pay once per turn to leave one monitoring group.', cost: PAYMENT, from: 5 },
  volunteer: { icon: '🙋', name: 'Invite volunteers', does: `Each group adds 1 effort a turn, up to ${MOST_VOLUNTEERS} groups. The next one costs more.`, cost: VOLUNTEER_COST, isDone: s => s.volunteers >= MOST_VOLUNTEERS },
  crew: { icon: '🎓', name: 'Train them', does: 'They pull out one invasive plant a turn, for free, once it has been here for a turn. It adds no effort.', cost: CREW_COST, from: 2, isDone: s => !!s.long?.hasCrew },
  nursery: { icon: '🪴', name: 'Plant nursery', does: `Plants out ${NURSERY_GROWS} a turn of your scarcest plant, or of one you pick.`, cost: NURSERY_COST, from: 3, isDone: s => !!s.long?.hasNursery },
  cull: { icon: '🦌', name: 'Reduce the herd', does: `Takes ${CULL_SIZE} deer, once. The others go on breeding.`, cost: CULL_COST },
  fence: { icon: '🥅', name: 'Fence a plant', does: 'Deer can’t reach that plant any more.', cost: FENCE_COST, how: 'Tap a plant that deer eat' },
  wall: { icon: '🪵', name: 'Brush wall', does: `Keeps deer out for ${WALL_TURNS} turns.`, cost: WALL_COST },
  hunt: { icon: '🎯', name: 'Yearly hunt', does: `Takes deer every turn until ${HUNT_KEEPS} are left.`, cost: HUNT_COST, from: board => (board.animalsCome ? undefined : 2), isDone: s => s.isHunted },
  deer_fence: { icon: '🚧', name: 'Deer fence', does: 'Keeps deer away from every plant, for good.', cost: DEER_FENCE_COST, from: 3, isDone: s => !!s.long?.hasDeerFence },
  pull: { icon: '🌿', name: 'Pull out an invasive plant', does: 'It grows back unless enough native plants take its place. The further it has spread, the more it costs.', cost: pullCost(1) },
  protect: {
    icon: '🛡️', name: 'Get ready for what is coming',
    does: board => (isLasting(board) ? 'What you build against a danger lasts for good. Some dangers can’t be stopped.' : 'It keeps your patch safe from the danger that is coming. Some can’t be stopped.'),
    cost: board => (isLasting(board) ? LASTING_COST : PROTECT_COST),
  },
  box: { icon: '🪺', name: 'Nest boxes', does: `A species that nests in holes stops at ${HOLES_HOLD} here without them.`, cost: BOX_COST },
  pond: { icon: '🐸', name: 'Dig a pond', does: 'Brings the life of ponds among your cards.', cost: pondCost, from: 2 },
  mend: { icon: '🪵', name: 'Mend the dam', does: 'Seal a leak before weather changes the level.', cost: workPrices.mend },
  build: { icon: '🪵', name: 'Build the dam higher', does: 'Make room to hold another step of rain.', cost: workPrices.build },
  outlet: { icon: '💧', name: 'Open outlet', does: 'Keep water at marsh height or lower.', cost: workPrices.outlet },
  close: { icon: '💧', name: 'Close outlet', does: 'Let the pond fill again when it rains.', cost: workPrices.close },
  dam: {
    icon: '🦫', name: board => (changesWater(board) ? 'Raise the water' : 'Dam the creek'),
    does: board => (changesWater(board) ? 'One step wetter: from meadow to marsh to pond.' : 'Wets the ground. Life of wet ground feels at home, and plants of dry ground have less room.'),
    cost: board => (changesWater(board) ? RAISE_COST : DAM_COST), from: board => (changesWater(board) ? undefined : 2),
  },
  drain: { icon: '💧', name: 'Let some water out', does: b => (b.rules ?? 1) >= 23 ? 'Lower the outlet by one step until closed.' : 'One step drier: from pond to marsh to meadow.', cost: DRAIN_COST },
  mow_part: { icon: '🌾', name: 'Mow a third', does: 'Holds trees back, and leaves insects a place to hide.', cost: MOW_PART_COST },
  mow: { icon: '🚜', name: 'Mow all of it', does: 'Opens the whole field again, but insects and what nests in the grass lose half.', cost: MOW_COST },
  mow_plan: { icon: '📅', name: 'A third each year', does: 'The field stays open from now on.', cost: MOW_PLAN_COST, from: 2, isDone: s => !!s.long?.hasMowing },
  girdle: { icon: '🪾', name: 'Kill a tree, leave it standing', does: `Lets light in after ${GIRDLED_FALLS_AFTER} turns, and the dead wood has holes for birds.`, cost: GIRDLE_COST },
  fell: { icon: '🪓', name: 'Cut one down', does: 'Lets light in at once.', cost: FELL_COST },
  gap_plan: { icon: '🌤️', name: 'Keep the gaps open', does: 'A tree comes out whenever a gap closes.', cost: GAP_PLAN_COST, from: 2, isDone: s => !!s.long?.keepsGaps },
  seed: { icon: '🌱', name: 'Collect seed', does: `That plant can then grow from the start in a new game next to this patch. Up to ${MOST_SEEDS} kinds.`, cost: SEED_COST, from: 2, how: `Tap a plant with ${THRIVING_AT} or more` },
  share: { icon: branch('share').icon, name: branch('share').then, does: branch('share').gives, cost: SHARE_COST, from: 2, isDone: s => !!s.long?.isShared },
  open: { icon: branch('open').icon, name: branch('open').then, does: board => (board.opens ? `Fish then come by themselves in every new game in ${listed(board.opens.map(o => o.name), Infinity)}.` : branch('open').gives), cost: OPEN_COST, from: 2 },
  ladder: { icon: '🪜', name: 'Build a fish ladder', does: 'Cheaper, but only a few kinds of fish can climb it. What blocks the stream stays, and can still be taken out later.', cost: LADDER_COST, from: 2 },
  corridor: { icon: branch('corridor').icon, name: branch('corridor').then, does: branch('corridor').gives, cost: CORRIDOR_COST, from: 2 },
};

/** The branches of the tree: they help every game, so they are listed apart */
export const WORLD_ACTIONS: ActionId[] = TREE.flatMap((b): ActionId[] => (b.move === 'open' ? ['ladder', b.move] : [b.move]));
/** The branch an action belongs to. A ladder is learned like opening a stream */
const worldMoveOf = (id: ActionId) => TREE.find(b => b.move === (id === 'ladder' ? 'open' : id))?.move;

export interface ActionNow {
  id: ActionId;
  icon: string;
  name: string;
  does: string;
  cost: number;
  status: 'done' | 'locked' | 'open';
  /** When or where it can be done, if not by a button on the tile right now */
  when?: string;
  /** What is learned first, and whether it was */
  first?: { id: LearnId; isLearned: boolean }[];
}

const chapterOf = (state: GameState) => state.long?.chapter ?? 1;

/** How these actions stand in this game. Those that this game never offers are left out. `buttons` are on the tile now */
export function actionsNow(board: Board, state: GameState, ids: readonly ActionId[], buttons: readonly Move[] = [], learned: LearnId[] = []): ActionNow[] {
  return ids.flatMap(id => {
    const controls = !!state.dam || (state.store && state.water !== undefined);
    if (!controls && id in workPrices) return [];
    if (state.dam && id === 'drain') return [];
    if (id === 'dam' && (state.dam || (state.store && !(board.wetLife && profiles[board.setting.id].stream)))) return [];
    if ((id === 'stepBack' && !board.valleyTrial) || (state.long?.retreat && (id === 'volunteer' || id === 'crew'))) return [];
    if (!board.grazer && herdAction(id)) return [];
    const { icon, name, does, cost, from: opens, isDone, how } = ACTIONS[id];
    const from = typeof opens === 'function' ? opens(board) : opens;
    const button = buttons.find(m => m.type === id);
    const price = button ? priceOf(board, state, button) : null;
    const isDoneNow = !!isDone?.(state);
    if (board.standsAlone && worldMoveOf(id)) return [];
    // Only some places have a stream or a road to open
    if (((id === 'open' || id === 'ladder') && !board.opens) || (id === 'corridor' && !board.roads)) return [];
    // Daily patches and games from before there were chapters have fewer things to do
    if (price === null && !isDoneNow && ((from !== undefined && !board.chapters) || (id === 'wall' && isLasting(board)))) return [];
    const world = worldMoveOf(id);
    const first = world ? branch(world).first.map(l => ({ id: l, isLearned: learned.includes(l) })) : undefined;
    const isEarly = from !== undefined && chapterOf(state) < from;
    const isLocked = isEarly || (!!world && stillToLearn(world, learned).length > 0);
    return [{
      id, icon, does: typeof does === 'function' ? does(board) : does, name: typeof name === 'function' ? name(board) : name,
      cost: price ?? (typeof cost === 'function' ? cost(board, state) : cost),
      status: isDoneNow ? 'done' as const : isLocked && price === null ? 'locked' as const : 'open' as const,
      when: isDoneNow || price !== null ? undefined : isEarly ? `From chapter ${from} on` : how,
      first: isDoneNow ? undefined : first,
    }];
  });
}
