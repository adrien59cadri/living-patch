/** Invasive plants and pests: when they come, what they take and what holds them back. */
import { HELPERS_DID } from './nursery';
import { canLive } from './needs';
import { GAPS } from './land';
import type { Board, GameState, Invader } from './board';
import { countOf, isLasting, isOver, isPlant, likesWetGround, nameOf } from './ground';
import { BITE, appetiteOf, biteOf, eatenNext } from './herd';
import { LONG_INVADER_EVERY, MIX_KINDS, MOST_COVER, PEST_BITE, REGROWS_AFTER, RUNAWAY_BITE, THRIVING_AT } from './numbers';
import { strippedNext } from './population';
import { STORY_WEED_ARRIVAL_RULES } from './rules';
import { WEED_INTERVAL, holdsWeeds } from './stepBack';
import { smothers } from './smother';
import { MARSH } from './water';

/** The turn after which an invader comes next, or null when it won't */
export function nextArrival({ arrives, every }: Invader, turn: number): number | null {
  if (arrives > turn) return arrives;
  return every ? arrives + every * (Math.floor((turn - arrives) / every) + 1) : null;
}

export function resistance(board: Board, state: GameState) {
  const plants = state.patch.filter(id => isPlant(board.speciesById.get(id)!));
  const thriving = plants.filter(id => countOf(board, state, id) >= THRIVING_AT);
  const wet = thriving.filter(id => likesWetGround(board.speciesById.get(id)!)).length;
  const strength = Number(thriving.length >= 10) + Number(plants.length >= MIX_KINDS) + Number(wet >= 2 && (state.water ?? 0) >= MARSH);
  return { thriving: thriving.length, kinds: plants.length, wet, strength };
}

export function weedDue(board: Board, state: GameState, turn = state.turn) {
  const weeds = board.invaders.filter(i => !i.pest);
  const elapsed = turn + 1 - state.long!.retreat!.started;
  return elapsed % WEED_INTERVAL === 0 ? weeds[(elapsed / WEED_INTERVAL - 1) % weeds.length] : undefined;
}

/**
 * What invaders take at the end of this turn. An invasive plant smothers one plant for each step it has
 * spread. A pest is on all the trees it can live on, and takes more of each the further it has spread.
 */
export function attackedNext(board: Board, state: GameState): { id: string; by: Invader; takes: number }[] {
  return board.invaders.flatMap(by => {
    const cover = state.cover[by.species.id] ?? 0;
    const here = cover > 0 ? state.patch.filter(id => by.targets.includes(id)) : [];
    return by.pest ? here.map(id => ({ id, by, takes: PEST_BITE * cover })) : here.slice(0, cover).map(id => ({ id, by, takes: BITE }));
  });
}

/** The animals in the patch that eat a pest. */
export const eatersOf = (patch: string[], { pest }: Invader): string[] => patch.filter(id => pest?.eatenBy.includes(id));

/** Pests that are here or on their way. */
const activePests = (board: Board, state: GameState) =>
  board.invaders.filter(i => i.pest && !isOver(state) && (state.cover[i.species.id] > 0 || (nextArrival(i, state.turn) ?? 0) - state.turn > 0 && (!i.every || nextArrival(i, state.turn)! - state.turn <= LONG_INVADER_EVERY)));
/** The pest that kills this plant, and the one this animal eats, if it is here or on its way */
export const pestOf = (board: Board, state: GameState, id: string) => activePests(board, state).find(i => i.targets.includes(id));
export const pestEatenBy = (board: Board, state: GameState, id: string) => activePests(board, state).find(i => i.pest!.eatenBy.includes(id));

/** The plants of which none are left after this turn's deer and invaders */
export function diesNext(board: Board, state: GameState): string[] {
  const taken = new Map<string, number>();
  for (const { id, takes } of attackedNext(board, state)) taken.set(id, (taken.get(id) ?? 0) + takes);
  for (const id of eatenNext(board, state)) taken.set(id, (taken.get(id) ?? 0) + biteOf(board));
  for (const { id } of strippedNext(board, state)) taken.set(id, (taken.get(id) ?? 0) + RUNAWAY_BITE);
  return [...taken].filter(([id, n]) => n >= countOf(board, state, id)).map(([id]) => id);
}

/** How many plants keep an invasive one out. Where deer are eating, some of the young ones don't make it. */
export const nativesNeeded = (herd: number, board?: Board) => (appetiteOf(herd, board) > 0 ? 2 : 1);

export function weedsSpread(board: Board, before: GameState, after: GameState): boolean {
  return board.invaders.filter(i => !i.pest).some(({ species: { id } }) =>
    ((board.rules ?? 0) < STORY_WEED_ARRIVAL_RULES || (before.cover[id] ?? 0) > 0)
    && ((after.cover[id] ?? 0) > (before.cover[id] ?? 0)
      || ((before.cover[id] ?? 0) > 0 && before.cover[id] < MOST_COVER && !smothers(board, before))));
}

/** Spread and arrivals; return removals so a same-turn return is not mistaken for one that stayed. */
export function spreadInvaders(board: Board, state: GameState, next: GameState) {
  const removed = new Set<string>();
  // Light helps weeds too. Pests are counted below
  const spreads = state.light === GAPS ? 2 : 1;
  next.cover = Object.fromEntries(Object.entries(state.cover).map(([id, c]) => [id, Math.min(MOST_COVER, c + spreads)]));
  for (const invader of board.invaders.filter(i => i.pest && state.cover[i.species.id] > 0)) {
    const { species, targets } = invader;
    const eaters = eatersOf(state.patch, invader);
    const isStarving = !next.patch.some(id => targets.includes(id));
    // What eats some pests only holds them back: they wait a turn longer for each kind, and never leave while a tree is left
    const change = isStarving ? -1 - (invader.pest!.onlySlowed ? 0 : eaters.length)
      : invader.pest!.onlySlowed ? Number(next.turn % (eaters.length + 1) === 0) : 1 - eaters.length;
    const spread = Math.min(MOST_COVER, state.cover[species.id] + change);
    if (spread > 0) {
      next.cover[species.id] = spread;
      continue;
    }
    delete next.cover[species.id];
    removed.add(species.id);
    next.news = [...next.news, isStarving
      ? `${nameOf(board, species.id)} died out, with no tree left to live on.`
      : `${eaters.map(id => nameOf(board, id)).join(' and ')} ate the last of ${nameOf(board, species.id)}.`];
  }
  // They go once it has been here for a turn, so a new one still does some harm
  const pulled = state.long?.hasCrew ? board.invaders.find(i => !i.pest && state.cover[i.species.id] > 0)?.species.id : undefined;
  if (pulled) {
    delete next.cover[pulled];
    removed.add(pulled);
    next.news = [...next.news, `${HELPERS_DID.crew} ${nameOf(board, pulled)}.`];
  }
  for (const invader of board.invaders) {
    const { species, pest, targets } = invader;
    if (next.cover[species.id] > 0) continue;
    if (state.long?.retreat && !pest) {
      if (weedDue(board, state) !== invader) continue;
      if (holdsWeeds(board.seed, state.turn, resistance(board, state).strength)) {
        next.news = [...next.news, 'Plant cover kept out ' + nameOf(board, species.id) + '.'];
        continue;
      }
    } else if (nextArrival(invader, state.turn) !== next.turn) continue;
    if (pest && !next.patch.some(id => targets.includes(id))) {
      next.news = [...next.news, `${nameOf(board, species.id)} came by, and found no tree to live on.`];
      continue;
    }
    if (!pest && smothers(board, state)) {
      next.news = [...next.news, `${nameOf(board, species.id)} came by, and found no open ground.`];
      continue;
    }
    next.cover[species.id] = 1;
    next.news = [...next.news, `${nameOf(board, species.id)} has invaded your patch.`];
  }
  // Where native plants shade and cover the ground, weeds lose a step a turn and none comes back
  if (smothers(board, state)) {
    for (const { species } of board.invaders.filter(i => !i.pest)) {
      if (!state.cover[species.id]) delete next.cover[species.id];
      else if (next.cover[species.id]) {
        next.cover[species.id] = state.cover[species.id] - 1;
        if (next.cover[species.id] > 0) continue;
        delete next.cover[species.id];
        next.news = [...next.news, `Native plants smothered the last of ${nameOf(board, species.id)}.`];
      }
    }
    next.regrowing = {};
    return removed;
  }
  next.regrowing = pulled ? { [pulled]: { back: next.turn + REGROWS_AFTER, planted: 0 } } : {};
  // With every plant already in, those there fill the gap, or a pulled one would return for good
  const nothingToPlant = isLasting(board) && ![...state.row, ...state.deck].some(id => isPlant(board.speciesById.get(id)!) && canLive(board, state, id));
  for (const [id, growth] of Object.entries(state.regrowing)) {
    if (growth.planted >= nativesNeeded(state.herd, board) || nothingToPlant) {
      next.news = [...next.news, `Native plants took the place of ${nameOf(board, id)}, so it won't be back.`];
    } else if (next.turn >= growth.back) {
      next.cover[id] = 1;
      next.news = [...next.news, `${nameOf(board, id)} grew back, because too little was planted in its place.`];
    } else {
      next.regrowing[id] = growth;
    }
  }
  return removed;
}
