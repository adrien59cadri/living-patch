import { pondCosts } from './fishing';
import { fieldJob } from './setbacks';
import { CAMPAIGN_NEEDS, campaignBlock } from './campaignWork';
import { PAYMENT } from './stepBack';
import { profiles } from './waterBudget';
import { workPrices } from './pondWeather';
import { isLasting } from './ground';
import { CULL_SIZE, HUNT_KEEPS } from './herd';
import { BOX_COST, CORRIDOR_COST, CREW_COST, CULL_COST, DAM_COST, DEER_FENCE_COST, FELL_COST, LADDER_COST, FENCE_COST, GAP_PLAN_COST, GIRDLE_COST, HOLES_HOLD, HUNT_COST, LASTING_COST, MOST_SEEDS, MOST_VOLUNTEERS, MOW_COST, MOW_PART_COST, MOW_PLAN_COST, STORY_MOW_PLAN_COST, NURSERY_COST, NURSERY_GROWS, OPEN_COST, PROTECT_COST, SEED_COST, SHARE_COST, THRIVING_AT, VOLUNTEER_COST, DAM_HOLDS, WALL_COST, WALL_TURNS, DRAIN_COST, CHAPTER_POND_COST, pullCost } from './numbers';
import { herdAction, priceOf } from './prices';
import { setbackOf } from './trouble';
import { GIRDLED_FALLS_AFTER } from './land';
import { listed } from './points';
import { TREE, stillToLearn } from './tree';
import type { Board, GameState, Move } from './board';
import type { LearnId } from './tree';
import type { CampaignWork } from '../../../pack-tools/lib/vocabulary';

/*
 * Everything a player can do besides adding cards, described once: what it does, what it costs and when it opens.
 * The info behind each tile lists the actions that belong to it. The rules themselves are `priceOf` in prices.ts.
 */
export type ActionId = Exclude<Move['type'], 'add' | 'swap' | 'end' | 'goOn' | 'wish' | 'raise' | 'event'>;

interface Action {
  branch: ActionBranch;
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
  /** Work used first in the campaign. Volunteers must also be present in this patch. */
  needs?: readonly CampaignWork[];
}

export type ActionBranch = 'people' | 'weeds' | 'plants' | 'deer' | 'water' | 'banks' | 'openLand' | 'wildlife' | 'oysters';
export const ACTION_BRANCHES: Record<ActionBranch, { icon: string; name: string }> = {
  people: { icon: '🙋', name: 'People' },
  weeds: { icon: '🌿', name: 'Weeds' },
  plants: { icon: '🌱', name: 'Plants' },
  deer: { icon: '🦌', name: 'Deer' },
  water: { icon: '🌊', name: 'Water' },
  banks: { icon: '🏞️', name: 'Banks' },
  openLand: { icon: '☀️', name: 'Open land' },
  wildlife: { icon: '🐾', name: 'Wildlife' },
  oysters: { icon: '🦪', name: 'Oysters' },
};

const branch = (move: 'share' | 'open' | 'corridor') => TREE.find(b => b.move === move)!;

import { settlementJobs } from './settlement';

export const ACTIONS: Record<ActionId, Action> = {
  ...settlementJobs,
  stepBack: { branch: 'people', icon: '🌿', name: 'Step back', does: 'Pay once per turn to leave one monitoring group.', cost: PAYMENT, from: 5 },
  volunteer: { branch: 'people', icon: '🙋', name: 'Invite volunteers', does: `Each group adds 1 effort a turn, up to ${MOST_VOLUNTEERS} groups. The next one costs more.`, cost: VOLUNTEER_COST, isDone: s => s.volunteers >= MOST_VOLUNTEERS },
  runoff_cut: { branch: 'water', icon: '💧', name: 'Cut fertilizer runoff', does: 'Reduce nutrients at the source. A planted buffer is still needed.', cost: pondCosts.runoff_cut, needs: CAMPAIGN_NEEDS.runoff_cut, isDone: s => !!s.fishing?.reduced },
  skim: { branch: 'water', icon: '🪣', name: 'Skim algae', does: 'Open up to two sections now. Nutrients still enter.', cost: pondCosts.skim, needs: CAMPAIGN_NEEDS.skim },
  landing: { branch: 'banks', icon: '🎣', name: 'Open fishing spot', does: 'Keep one short stretch accessible beside the planted edge.', cost: pondCosts.landing, from: 2, needs: CAMPAIGN_NEEDS.landing, isDone: s => !!s.fishing?.access },
  crew: { branch: 'weeds', icon: '🎓', name: 'Train volunteers to pull weeds', does: 'They pull out one invasive plant a turn, for free, once it has been here for a turn. It adds no effort.', cost: CREW_COST, from: 2, needs: CAMPAIGN_NEEDS.crew, isDone: s => !!s.long?.hasCrew },
  nursery: { branch: 'plants', icon: '🪴', name: 'Set up a plant nursery', does: `Plants out ${NURSERY_GROWS} a turn of your scarcest plant, or of one you pick.`, cost: NURSERY_COST, from: 3, isDone: s => !!s.long?.hasNursery },
  cull: { branch: 'deer', icon: '🦌', name: 'Reduce the herd', does: `Takes ${CULL_SIZE} deer, once. The others go on breeding.`, cost: CULL_COST, needs: CAMPAIGN_NEEDS.cull },
  fence: { branch: 'deer', icon: '🥅', name: 'Fence a plant', does: 'Deer can’t reach that plant any more.', cost: FENCE_COST, how: 'Tap a plant that deer eat' },
  wall: { branch: 'deer', icon: '🪵', name: 'Stack brush into a wall', does: `Keeps deer out for ${WALL_TURNS} turns.`, cost: WALL_COST },
  hunt: { branch: 'deer', icon: '🎯', name: 'Yearly hunt', does: `Takes deer every turn until ${HUNT_KEEPS} are left.`, cost: HUNT_COST, from: board => (board.animalsCome ? undefined : 2), needs: CAMPAIGN_NEEDS.hunt, isDone: s => s.isHunted },
  deer_fence: { branch: 'deer', icon: '🚧', name: 'Deer fence', does: 'Keeps deer away from every plant, for good.', cost: DEER_FENCE_COST, from: 3, isDone: s => !!s.long?.hasDeerFence },
  pull: { branch: 'weeds', icon: '🌿', name: 'Pull out an invasive plant', does: 'It grows back unless enough native plants take its place. The further it has spread, the more it costs.', cost: pullCost(1), needs: CAMPAIGN_NEEDS.pull },
  protect: { branch: 'banks',
    icon: '🛡️', name: 'Protect the patch',
    does: 'The work depends on the next danger.',
    cost: board => (isLasting(board) ? LASTING_COST : PROTECT_COST),
  },
  box: { branch: 'wildlife', icon: '🪺', name: 'Put up nest boxes', does: `This species can grow past ${HOLES_HOLD} for the rest of the game.`, cost: BOX_COST },
  pond: { branch: 'water', icon: '🐸', name: 'Dig a pond', does: 'Dig a hollow that holds up to two steps of water. Pond species can move in from now on.', cost: CHAPTER_POND_COST, from: 2 },
  mend: { branch: 'water', icon: '🪵', name: 'Mend the dam', does: 'Seal the leak until the dam takes damage again.', cost: workPrices.mend },
  build: { branch: 'water', icon: '🪵', name: 'Build the dam higher', does: 'Add one step of height until damage lowers it again.', cost: workPrices.build },
  outlet: { branch: 'water', icon: '💧', name: 'Open outlet', does: 'Keep water at marsh height or lower until you close the outlet.', cost: workPrices.outlet },
  close: { branch: 'water', icon: '💧', name: 'Close outlet', does: 'Rain can refill the pond until you reopen the outlet.', cost: workPrices.close },
  dam: { branch: 'water',
    icon: '🦫', name: 'Dam the creek',
    does: `Hold an extra step of water in the banks for ${DAM_HOLDS} turns. Repairs extend this.`,
    cost: DAM_COST, from: 2,
  },
  drain: { branch: 'water', icon: '💧', name: 'Let some water out', does: 'Lower the outlet by one step until closed.', cost: DRAIN_COST },
  mow_part: { branch: 'openLand', icon: '🌾', name: 'Mow a third', does: board => board.storyMeadow ? 'Cut the next third in rotation. Leave tall grass for wildlife.' : board.dryCreek ? 'Open one third for a bank tree. It closes after four turns if left unplanted.' : 'Move one step toward open meadow. Shrubs can grow back.', cost: MOW_PART_COST, needs: CAMPAIGN_NEEDS.mow_part },
  mow: { branch: 'openLand', icon: '🚜', name: 'Mow all of it', does: 'Opens the whole field again, but insects and what nests in the grass lose half.', cost: MOW_COST },
  mow_plan: { branch: 'openLand', icon: '📅', name: board => board.storyMeadow ? 'Automatic mowing' : 'A third each year', does: board => board.storyMeadow ? 'Volunteers cut the next third every two turns.' : 'The field stays open from now on.', cost: board => board.storyMeadow ? STORY_MOW_PLAN_COST : MOW_PLAN_COST, from: 2, isDone: s => !!s.long?.hasMowing },
  girdle: { branch: 'openLand', icon: '🪾', name: 'Kill a tree, leave it standing', does: `Lets light in after ${GIRDLED_FALLS_AFTER} turns, and the dead wood has holes for birds.`, cost: GIRDLE_COST },
  fell: { branch: 'openLand', icon: '🪓', name: 'Cut down a tree', does: 'Lets light in at once.', cost: FELL_COST },
  gap_plan: { branch: 'openLand', icon: '🌤️', name: 'Keep the gaps open', does: 'A tree comes out whenever a gap closes.', cost: GAP_PLAN_COST, from: 2, isDone: s => !!s.long?.keepsGaps },
  seed: { branch: 'plants', icon: '🌱', name: 'Collect seed', does: `That plant can then grow from the start in a new game next to this patch. Up to ${MOST_SEEDS} kinds.`, cost: SEED_COST, from: 2, how: `Tap a plant with ${THRIVING_AT} or more` },
  share: { branch: 'plants', icon: branch('share').icon, name: branch('share').then, does: branch('share').gives, cost: SHARE_COST, from: 3, isDone: s => !!s.long?.isShared },
  open: { branch: 'water', icon: branch('open').icon, name: branch('open').then, does: board => {
    const active = board.opens?.filter(o => !o.isRetired) ?? [];
    return active.some(o => o.local) ? active.filter(o => o.local).map(o => o.local!.effect).join(' ')
      : active.length ? `Fish then come by themselves in every new game in ${listed(active.map(o => o.name), Infinity)}.` : branch('open').gives;
  }, cost: OPEN_COST, from: 2 },
  ladder: { branch: 'water', icon: '🪜', name: 'Build a fish ladder', does: 'Cheaper, but only a few kinds of fish can climb it. What blocks the stream stays, and can still be taken out later.', cost: LADDER_COST, from: 2 },
  corridor: { branch: 'wildlife', icon: branch('corridor').icon, name: branch('corridor').then, does: branch('corridor').gives, cost: CORRIDOR_COST, from: 2 },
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
  status: 'done' | 'locked' | 'open' | 'unavailable';
  /** When or where it can be done, if not by a button on the tile right now */
  when?: string;
  /** What is learned first, and whether it was */
  first?: { id: LearnId; isLearned: boolean }[];
}

const chapterOf = (state: GameState) => state.long?.chapter ?? 1;

/** How these actions stand in this game. Those that this game never offers are left out. `buttons` are on the tile now */
export function actionsNow(board: Board, state: GameState, ids: readonly ActionId[], buttons: readonly Move[] = [], learned: LearnId[] = []): ActionNow[] {
  return ids.flatMap(id => {
    if (id in pondCosts && !board.fishingPond) return [];
    const absent = board.campaignTools && !board.campaignTools.available.some(tool => tool === id);
    if (absent && !board.campaignTools?.absent.some(tool => tool.id === id)) return [];
    if (id in settlementJobs && !board.settlement) return [];
    if (board.settlement && ['crew', 'pond', 'protect'].includes(id)) return [];
    const controls = state.store && state.water !== undefined;
    if (!controls && (id in workPrices || id === 'drain')) return [];
    if (id === 'dam' && !(board.wetLife && profiles[board.setting.id].stream)) return [];
    if ((id === 'stepBack' && !board.valleyTrial) || (state.long?.retreat && (id === 'volunteer' || id === 'crew'))) return [];
    if (!board.grazer && herdAction(id)) return [];
    const { icon, name, does, cost, from: opens, isDone, how } = ACTIONS[id];
    const from = typeof opens === 'function' ? opens(board) : opens;
    const button = buttons.find(m => m.type === id);
    const price = button ? priceOf(board, state, button) : null;
    const job = id === 'protect' ? fieldJob(setbackOf(board, state).setback, board.setting.id, isLasting(board)) : undefined;
    if (id === 'protect' && !job) return [];
    const isDoneNow = id === 'protect' ? state.isProtected : !!isDone?.(state);
    if (board.standsAlone && worldMoveOf(id)) return [];
    // Only some places have a stream or a road to open
    if (((id === 'open' || id === 'ladder') && !board.opens?.some(o => !o.isRetired && (id !== 'ladder' || o.ladder))) || (id === 'corridor' && !board.roads?.some(r => !r.isRetired))) return [];
    // Daily patches have fewer things to do
    if (price === null && !isDoneNow && ((from !== undefined && !board.chapters) || (id === 'wall' && isLasting(board)))) return [];
    const world = worldMoveOf(id);
    const first = world ? branch(world).first.map(l => ({ id: l, isLearned: learned.includes(l) })) : undefined;
    const isEarly = from !== undefined && chapterOf(state) < from;
    const blocked = campaignBlock(board, state, id);
    const isLocked = !!blocked || isEarly || (!!world && stillToLearn(world, learned).length > 0);
    return [{
      id, icon, does: job?.done ?? (typeof does === 'function' ? does(board) : does),
      name: job?.label ?? (typeof name === 'function' ? name(board) : name),
      cost: price ?? (typeof cost === 'function' ? cost(board, state) : cost),
      status: isDoneNow ? 'done' as const : absent ? 'unavailable' as const : isLocked && price === null ? 'locked' as const : 'open' as const,
      when: isDoneNow ? undefined : blocked ?? (price !== null ? undefined : isEarly ? `From chapter ${from} on` : how),
      first: isDoneNow ? undefined : first,
    }];
  });
}
