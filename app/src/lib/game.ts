/**
 * Build a Patch: each turn, spend effort on species and on looking after the land, then end the turn and
 * the deer and the invaders have theirs, and every species breeds. An animal stays only while something it needs is in the patch. Everything here is worked out from the dataset. The rules and the
 * reasons for them are in docs/game-design.md: keep it in step with this file.
 *
 * The numbers were tuned by simulation: someone who only adds species does much worse than someone
 * who also looks after the land.
 */
import { pondEnd } from './fishing';
import type { Store } from './waterBudget';
import type { Setback } from './setbacks';
import type { EventId } from '../../../pack-tools/lib/campaign-events';
import { arrive, gather, settle } from './arrivals';
import type { Board, GameState, Move } from './board';
import { FIELD_GOAL_LOSS, POND_GOAL_LOSS, goalsNow } from './chapters';
import { playEvent } from './events';
import { closeDryCreek, dryQuiet, dryWater, floodDryBank, mowDryCreek, plantDryBank } from './dryCreek';
import { countOf, damBuilders, groundNote, isLasting, isMixed, isOver, isPlant, isWet, listNames, mostOf, nameOf } from './ground';
import { DAPPLED, GIRDLED_FALLS_AFTER, OPEN, THICKET, TREES_CUT, isWoody } from './land';
import { CULL_SIZE, biteOf, eatenNext, growHerd, isWalled } from './herd';
import { attackedNext, diesNext, spreadInvaders, weedsSpread } from './invaders';
import { FLOOD_RULES, LAND_GOALS_RULES, PLANT_RULES, STAYING_INVADERS_RULES, STORY_CREEK_RULES, STORY_WEED_ARRIVAL_RULES, WOOD_RULES } from './rules';
import { coverNews } from './smother';
import { cutThird, refugeHeld } from './storyMeadow';
import { hurtByMowing, landTurn, setStep, setWater, treeToCut, waterNews } from './landSteps';
import { canLive, nearbyOf, removeFrom, risksOf, unmetNeeds } from './needs';
import { answersFor, keepWishNear, nextWish } from './nextWish';
import {
  BEAVERS_DAM, BEAVERS_RAISE_EVERY, DAM_HOLDS, HELD_BONUS, LONG_SETBACK_EVERY, LONG_WISH_EFFORT, MIN_CHOICES, 
  NEW_ANIMALS, NEW_PLANTS, RAISE_SCARCEST, REGROWS_AFTER, ROW_SIZE, RUNAWAY_BITE, STARTING_ANIMALS, STARTING_EFFORT, STARTING_STAND,
  STOCK_PLANTS, WALL_TURNS,
} from './numbers';
import { raise } from './nursery';
import { weather } from './pondWeather';
import { breed, feed, hasFawnHunter, strippedNext } from './population';
import { canDo, incomeOf, priceOf } from './prices';
import { wishOf } from './score';
import { SETBACKS } from './setbacks';
import { advanceColony, initialSettlement, tend } from './settlement';
import { growsFor } from './slow';
import { afterCare, payment } from './stepBack';
import { floodRemaining, driveOut, forecastWater, hasLivingBank, isExposed, isHeldByPlants, mostUsedPlant, plantsAtRisk, setbackOf } from './trouble';
import { MARSH, POND, afterBreak } from './water';
import { initialStore, prepareDam, profiles, work } from './waterBudget';

/** And no more than this many trees and shrubs are on offer at once, while there is something else */
const MOST_WOODY = 2;

export function startGame(board: Board): GameState {
  const empty: GameState = {
    turn: 0,
    ...(board.fishingPond && { fishing: { reduced: false, algae: 4, access: false, streak: 0 } }),
    ...(board.settlement && { settlement: initialSettlement() }),
    ...(board.isLong && !board.dryCreek && { store: initialStore(profiles[board.setting.id], board.startWater) }),
    ...(board.startWater !== undefined && { water: board.startWater }),
    ...(board.startWoody !== undefined && { woody: board.startWoody, ...(board.isLong && (board.rules ?? 0) >= WOOD_RULES && { goesOn: true }) }),
    ...(board.dryCreek && { dryCreek: { slots: [null, null, null], quiet: 0 } }),
    ...(board.startLight !== undefined && { light: board.startLight, opened: 0 }),
    effort: STARTING_EFFORT,
    patch: [...board.start],
    row: [],
    deck: board.deck,
    count: Object.fromEntries(board.start.map(id => [id, Math.min(board.seeds?.includes(id) ? NEW_PLANTS : board.needs.has(id) ? STARTING_ANIMALS : STARTING_STAND, mostOf(board, { water: board.startWater, woody: board.startWoody, light: board.startLight }, id))])),
    herd: board.herd,
    herdBirths: 0,
    mostDeer: board.herd,
    culls: 0,
    cover: board.startCover ?? {},
    regrowing: {},
    fenced: [],
    wallUntil: 0,
    isHunted: false,
    volunteers: 0,
    ...(board.campaignTools && board.storyMeadow && { meadow: { ages: [0, 0, 0], cuts: 0, last: -1, streak: 0 } }),
    ...(board.campaignTools && { campaignKnown: [...(board.campaignKnownAtStart ?? [])] }),
    lost: [],
    isProtected: false,
    held: false,
    wished: false,
    news: [],
  };
  const row = drawCards(board, empty, [], board.deck, ROW_SIZE);
  const state = gather(board, { ...empty, row, deck: board.deck.filter(id => !row.includes(id)) }, []);
  return board.isLong ? keepPlant(board, keepWishNear(board, { ...state, long: { wish: nextWish(board, state, 0), wishes: 0, weathered: 0, strikes: board.setbackStrikes, lastLoss: 0, chapter: 1, began: 0 } })) : state;
}

/**
 * Everything that goes when this turn ends, if nothing more is done about it, and why. It plays the turn, so that it
 * can't miss anything: deer and weeds, a setback, trees that close a meadow or a gap, and the animals that depend on them.
 */
export const lossesNext = (board: Board, state: GameState): GameState['lost'] =>
  play(board, state, { type: 'end' }).lost.slice(state.lost.length);
export const lostNext = (board: Board, state: GameState): string[] => lossesNext(board, state).map(l => l.id);

/**
 * Play a saved list of moves again. Null when one no longer works, which happens when the
 * species data changed since the game was saved.
 */
export function replay(board: Board, moves: Move[]): GameState | null {
  let state = startGame(board);
  for (const move of moves) {
    const next = play(board, state, move);
    if (next === state) return null;
    state = next;
  }
  return state;
}

/** The next cards from the pile, reaching further down when needed so that the row offers a real choice. */
function drawCards(board: Board, state: GameState, kept: string[], pile: string[], count: number): string[] {
  const playable = (id: string) => canLive(board, state, id);
  const drawn: string[] = [];
  const near = nearbyOf(board, state);
  const isWanted = (id: string) => near.some(animal => unmetNeeds(board, state.patch, animal).some(n => n.providers.includes(id)));
  if (board.animalsCome) {
    pile = pile.filter(id => !board.needs.has(id));
    // One of the plants on offer always helps an animal nearby
    const wanted = count > 0 && !kept.some(isWanted) ? pile.find(isWanted) : undefined;
    if (wanted) drawn.push(wanted);
  }
  // Only one card at a time may be for ground this is not, or the row can fill with them
  const suits = (id: string) => groundNote(board, state, id) === null;
  // A plant is always among the cards while there are any: only plants let new animals in and keep them fed
  const isPlant = (id: string) => !board.needs.has(id);
  const isTall = (id: string) => (state.light !== undefined ? board.speciesById.get(id)!.form === 'tree' : isWoody(board.speciesById.get(id)!));
  const limitsTall = state.woody !== undefined || state.light !== undefined;
  const ensurePlant = !!state.long && !board.animalsCome;
  // One plant from a nursery at a time, as soon as it can grow
  if (board.stock && drawn.length < count && ![...kept, ...drawn].some(id => board.stock!.includes(id))) {
    const ready = pile.find(id => board.stock!.includes(id) && !drawn.includes(id) && suits(id) && playable(id));
    if (ready) drawn.push(ready);
  }
  if (ensurePlant && drawn.length < count && ![...kept, ...drawn].some(isPlant)) {
    const plants = pile.filter(isPlant);
    const fitting = plants.filter(suits);
    // On a field what grows with the grass comes first
    const plant = (limitsTall ? fitting.find(id => !isTall(id)) : undefined) ?? fitting[0] ?? plants[0];
    if (plant) drawn.push(plant);
  }
  while (drawn.length < count) {
    const all = pile.filter(id => !drawn.includes(id));
    if (all.length === 0) break;
    let left = all;
    if (isLasting(board) && [...kept, ...drawn].some(id => !suits(id)) && left.some(suits)) left = left.filter(suits);
    if (ensurePlant && limitsTall && [...kept, ...drawn].filter(isTall).length >= MOST_WOODY && left.some(id => !isTall(id))) left = left.filter(id => !isTall(id));
    const missing = MIN_CHOICES - [...kept, ...drawn].filter(playable).length;
    // A real choice comes before the ground
    const reach = missing >= count - drawn.length ? left.find(playable) ?? all.find(playable) : undefined;
    drawn.push(reach ?? left[0]);
  }
  // On a phone only the first cards are in view, so start with those that can be added
  return drawn.sort((a, b) => Number(playable(b)) - Number(playable(a)));
}

/** In a long game, the card that makes way for a new one if this turn ends with none added. Never the one wished for, or one that answers a problem */
export function movesOnNext(board: Board, state: GameState): string | null {
  if (!state.long || state.long.hasAdded || state.deck.length === 0) return null;
  const { wish } = state.long;
  const answers = answersFor(board, state).flat();
  const free = state.row.filter(id => (wish.kind !== 'bring' || id !== wish.id) && !(answers.includes(id) && canLive(board, state, id)));
  return free[0] ?? null;
}

/** Without this, a row of cards nobody wants would stay the same for good */
function moveOn(board: Board, before: GameState, state: GameState): GameState {
  const gone = movesOnNext(board, before);
  if (!gone) return state;
  const kept = state.row.filter(id => id !== gone);
  const [card] = drawCards(board, state, kept, state.deck, 1);
  if (!card) return state;
  return { ...state, row: [...kept, card], deck: [...state.deck.filter(id => id !== card), gone] };
}

/** Species that a change of the land brings are on offer at once. The cards that were there go under the pile */
function dealAtOnce(board: Board, state: GameState, coming: string[]): GameState {
  if (coming.length === 0) return state;
  const pile = [...coming, ...state.deck, ...state.row];
  const row = drawCards(board, state, [], pile, ROW_SIZE);
  return gather(board, { ...state, row, deck: pile.filter(id => !row.includes(id)) }, []);
}

/** Deals into empty places. A long game can use up the pile, and species lost after that go back into it. */
function refillRow(board: Board, state: GameState): GameState {
  if (!board.isLong || state.row.length >= ROW_SIZE) return state;
  const drawn = drawCards(board, state, state.row, state.deck, ROW_SIZE - state.row.length);
  return drawn.length === 0 ? state : { ...state, row: [...state.row, ...drawn], deck: state.deck.filter(id => !drawn.includes(id)) };
}

/** Changed land or water can take the last plant off the row while others wait in the pile. One then comes in for a card that can't be added, or else for an animal */
function keepPlant(board: Board, state: GameState): GameState {
  if ((board.rules ?? 0) < PLANT_RULES || !state.long || board.animalsCome) return state;
  const { wish } = state.long;
  const isAnimal = (id: string) => board.needs.has(id);
  if (state.row.some(id => !isAnimal(id)) || state.deck.every(isAnimal)) return state;
  const free = state.row.filter(id => wish.kind !== 'bring' || id !== wish.id);
  const gone = free.find(id => !canLive(board, state, id)) ?? free[free.length - 1];
  if (!gone) return state;
  const [card] = drawCards(board, state, state.row.filter(id => id !== gone), state.deck, 1);
  return { ...state, row: state.row.map(id => (id === gone ? card : id)), deck: [...state.deck.filter(id => id !== card), gone] };
}

export function play(board: Board, state: GameState, move: Move): GameState {
  const played = playMove(board, state, move);
  let next = played === state ? state : keepPlant(board, played);
  const learned = next !== state && board.campaignTools?.available.find(id => id === move.type);
  if (learned && !state.campaignKnown?.includes(learned)) next = { ...next, campaignKnown: [...(state.campaignKnown ?? []), learned] };
  if (next === state || !board.chapters || move.type === 'end' || move.type === 'goOn' || move.type === 'event') return next;
  // This helps other places, not this one
  if (move.type === 'share' || move.type === 'open' || move.type === 'ladder' || move.type === 'corridor') return next;
  // Trained volunteers would have pulled it out themselves
  if (move.type === 'pull' && state.long!.hasCrew) return next;
  return { ...next, long: { ...next.long!, lastHelp: state.turn + 1 } };
}

/** Plants the card, or lets the animal in, and draws another */
function playCard(board: Board, state: GameState, next: GameState, id: string) {
  next.patch = [...state.patch, id];
  if (state.long) next.long = { ...state.long, hasAdded: true, ...(board.isSlow && { added: (state.long.added ?? 0) + 1 }) };
  // Set before the next card is drawn, as that looks for one that can live on what is grown
  if (board.isSlow && isPlant(board.speciesById.get(id)!)) next.growing = { ...state.growing, [id]: state.turn + growsFor(board.speciesById.get(id)!) };
  next.count = { ...state.count, [id]: Math.min(board.stock?.includes(id) ? STOCK_PLANTS : board.needs.has(id) ? NEW_ANIMALS : NEW_PLANTS, mostOf(board, state, id)) };
  if (isPlant(board.speciesById.get(id)!)) {
    next.regrowing = Object.fromEntries(Object.entries(state.regrowing).map(([weed, r]) => [weed, { ...r, planted: r.planted + 1 }]));
  }
  // The new card takes the place of the old one, so the rest of the row stays put.
  const kept = state.row.filter(other => other !== id);
  const [card] = drawCards(board, next, kept, state.deck, 1);
  next.row = state.row.flatMap(other => (other !== id ? [other] : card ? [card] : []));
  next.deck = state.deck.filter(other => other !== card);
}

function swapRow(board: Board, state: GameState, next: GameState): GameState {
  // Where animals come by themselves, others come near as well
  const near = nearbyOf(board, state);
  const pile = [...state.deck.filter(id => !near.includes(id)), ...state.row, ...near];
  next.row = drawCards(board, { ...next, deck: pile }, [], pile, ROW_SIZE);
  next.deck = pile.filter(id => !next.row.includes(id));
  return keepWishNear(board, gather(board, next, []));
}

function workOnReef(board: Board, state: GameState, next: GameState, job: 'shell' | 'stock' | 'survey'): GameState {
  const settlement = tend(state.settlement!, job);
  const id = board.settlement!.species;
  const count = { ...state.count, [id]: settlement.grown + settlement.brought + settlement.wild };
  const patch = count[id] && !state.patch.includes(id) ? [...state.patch, id] : state.patch;
  return { ...next, patch, settlement, count };
}

function playMove(board: Board, state: GameState, move: Move): GameState {
  if (!canDo(board, state, move)) return state;
  if (move.type === 'goOn') {
    const next: GameState = { ...state, news: [], long: { ...state.long!, wentOn: true } };
    const chapter = state.long!.chapter! + 1;
    next.long = { ...next.long!, chapter, began: state.turn, isDone: false, weatheredBefore: state.long!.weathered, speciesBefore: state.patch.length };
    next.news = coverNews(board, state, next);
    return keepWishNear(board, dealAtOnce(board, next, board.chapters![chapter - 1].brings));
  }
  if (move.type === 'event') return playEvent(board, state, move.id as EventId);
  if (move.type === 'end') {
    const next = refillRow(board, moveOn(board, state, endTurn(board, state)));
    if (board.isSlow) next.long = { ...next.long!, added: 0 };
    return keepWishNear(board, next.long?.hasAdded ? { ...next, long: { ...next.long, hasAdded: false } } : next);
  }
  const next: GameState = { ...state, news: [], effort: state.effort - priceOf(board, state, move)! };
  switch (move.type) {
    case 'shell': case 'stock': case 'survey': return workOnReef(board, state, next, move.type);
    case 'add':
      playCard(board, state, next, move.id);
      if ((board.rules ?? 0) >= FLOOD_RULES && isPlant(board.speciesById.get(move.id)!)) {
        next.freshPlants = [...(state.freshPlants ?? []), move.id];
      }
      return keepWishNear(board, board.dryCreek ? plantDryBank(next, move.id) : next);
    case 'swap': return swapRow(board, state, next);
    case 'stepBack': {
      const retreat = payment(state.long?.retreat, state.turn);
      next.long = { ...state.long!, retreat, hasCrew: false };
      if (retreat.paid % 3 === 0 && state.volunteers > 1) next.volunteers--;
      break;
    }
    case 'pull':
      if (state.long?.retreat) next.long = { ...state.long, retreat: { ...state.long.retreat, pulledAt: state.turn } };
      next.cover = Object.fromEntries(Object.entries(state.cover).filter(([id]) => id !== move.id));
      next.regrowing = { ...state.regrowing, [move.id]: { back: state.turn + REGROWS_AFTER, planted: 0 } };
      break;
    case 'box': next.long = { ...state.long!, boxes: [...(state.long!.boxes ?? []), move.id] }; break;
    case 'fence': next.fenced = [...state.fenced, move.id]; break;
    case 'seed': next.long = { ...state.long!, seeds: [...(state.long!.seeds ?? []), move.id] }; break;
    case 'cull':
      next.herd = Math.max(0, state.herd - CULL_SIZE);
      next.culls = state.culls + 1;
      break;
    case 'wall': next.wallUntil = state.turn + WALL_TURNS; break;
    case 'hunt':
      next.isHunted = true;
      next.culls = state.culls + 1;
      break;
    case 'volunteer': next.volunteers = state.volunteers + 1; break;
    case 'protect':
      next.isProtected = true;
      if (state.long && isLasting(board)) next.long = { ...state.long, protected: [...(state.long.protected ?? []), setbackOf(board, state).setback.id] };
      break;
    case 'runoff_cut': next.fishing = { ...state.fishing!, reduced: true }; break;
    case 'skim': next.fishing = { ...state.fishing!, algae: Math.max(0, state.fishing!.algae - 2) }; break;
    case 'landing': next.fishing = { ...state.fishing!, access: true }; break;
    case 'crew': next.long = { ...state.long!, hasCrew: true }; break;
    case 'deer_fence': next.long = { ...state.long!, hasDeerFence: true }; break;
    case 'share': next.long = { ...state.long!, isShared: true }; break;
    case 'open': next.long = { ...state.long!, opened: [...(state.long!.opened ?? []), move.id] }; break;
    case 'ladder': next.long = { ...state.long!, ladders: [...(state.long!.ladders ?? []), move.id] }; break;
    case 'corridor': next.long = { ...state.long!, joined: [...(state.long!.joined ?? []), move.id] }; break;
    case 'nursery': next.long = { ...state.long!, hasNursery: true }; break;
    case 'raise': next.long = { ...state.long!, raises: move.id === RAISE_SCARCEST ? undefined : move.id }; break;
    case 'wish': {
      const skipped = (state.long!.skipped ?? 0) + 1;
      next.long = { ...state.long!, skipped, wish: nextWish(board, state, state.long!.wishes + skipped) };
      break;
    }
    case 'mow_part': if (next.meadow) return cutThird(next);
      return keepWishNear(board, board.dryCreek ? mowDryCreek(next) : setStep(board, next, state.woody! - 1));
    case 'mow': {
      const count = { ...state.count };
      for (const id of hurtByMowing(board, state)) count[id] = Math.ceil(countOf(board, state, id) / 2);
      return keepWishNear(board, setStep(board, { ...next, count }, OPEN));
    }
    case 'mow_plan': next.long = { ...state.long!, hasMowing: true }; break;
    case 'girdle': {
      const tree = treeToCut(board, state)!;
      next.count = { ...state.count, [tree]: countOf(board, state, tree) - TREES_CUT };
      next.opensAt = state.turn + GIRDLED_FALLS_AFTER;
      break;
    }
    case 'fell': {
      const tree = treeToCut(board, state)!;
      const count = { ...state.count, [tree]: countOf(board, state, tree) - TREES_CUT };
      return keepWishNear(board, setStep(board, { ...next, count, opened: state.turn }, state.light! + 1));
    }
    case 'gap_plan': next.long = { ...state.long!, keepsGaps: true }; break;
    case 'build': case 'mend': case 'outlet': case 'close': case 'drain':
      return { ...next, store: work(state.store!, move.type)! };
    case 'dam': {
      const isNew = !state.long!.wetDealt;
      next.long = { ...state.long!, damUntil: state.turn + DAM_HOLDS, wetDealt: true };
      return keepWishNear(board, isNew ? dealAtOnce(board, next, board.wetLife!) : next);
    }
    case 'pond': {
      next.long = { ...state.long!, hasPond: true };
      return keepWishNear(board, dealAtOnce(board, next, board.pondLife!));
    }
  }
  return keepWishNear(board, next);
}

/** On a slower game, plants that have grown can feed others from now on */
function growUp(board: Board, state: GameState, next: GameState) {
  if (!state.growing) return;
  const [grown, growing] = [true, false].map(isGrown => Object.entries(state.growing!).filter(([id, at]) => at <= next.turn === isGrown && state.patch.includes(id)));
  next.growing = Object.fromEntries(growing);
  if (grown.length > 0) next.news = [`${listNames(board, grown.map(([id]) => id))} ${grown.length === 1 ? 'is' : 'are'} grown, and can feed others now.`];
}

/** What the invaders, the deer and the animals that nothing hunts take from the plants */
function takeBites(board: Board, state: GameState, next: GameState): GameState {
  const attacked = attackedNext(board, state);
  const eaten = eatenNext(board, state);
  const dies = diesNext(board, state);
  const bites = [
    ...attacked.map(({ id, by, takes }) => {
      const verb = by.pest ? 'killed' : 'smothered';
      return { id, takes, verb: `${nameOf(board, by.species.id)} ${verb}`, gone: `was ${verb} by ${nameOf(board, by.species.id)}` };
    }),
    ...eaten.map(id => ({ id, takes: biteOf(board), verb: 'Deer ate', gone: 'was eaten by deer' })),
    ...strippedNext(board, state).map(({ id, by }) => ({ id, takes: RUNAWAY_BITE, verb: `${nameOf(board, by)}, with nothing to hunt it, stripped`, gone: `was stripped by ${nameOf(board, by)}, which nothing here hunts` })),
  ];
  const count = { ...state.count };
  for (const { id, verb, takes } of bites) {
    const left = countOf(board, { count }, id) - takes;
    count[id] = Math.max(0, left);
    if (!dies.includes(id)) next.news = [...next.news, `${verb} ${takes} of your ${nameOf(board, id)}, ${left} left.`];
  }
  next.count = count;
  return removeFrom(board, next, dies.map(id => ({ id, reason: bites.find(b => b.id === id)!.gone })));
}

/** Young oysters settle, grow and die */
function settleReef(board: Board, state: GameState, next: GameState): GameState {
  const id = board.settlement!.species;
  const poor = state.long!.strikes === next.turn && setbackOf(board, state).setback.id === 'poor_settlement';
  const colony = advanceColony(state.settlement!, next.count[id] ?? 0, board.seed, next.turn, poor);
  next.settlement = colony;
  const total = colony.grown + colony.wild;
  if (total) {
    next.count[id] = total;
    if (!next.patch.includes(id)) next.patch = [...next.patch, id];
  } else if (next.patch.includes(id)) {
    next = removeFrom(board, next, [{ id, reason: 'the last survivors died before new young settled' }]);
  }
  next.news.push(colony.wild ? colony.wild + ' wild young settled on shell.' : 'No new wild settlers.');
  return next;
}

function strikePlants(board: Board, before: GameState, state: GameState, setback: Setback) {
  const count = { ...state.count };
  const news = [...state.news];
  const lost = plantsAtRisk(board, state.patch, setback).filter(id => {
    const left = setback.id === 'flood' ? floodRemaining(board, before, id, state) : 0;
    if (!left) return true;
    count[id] = left;
    news.push(`The flood thinned ${nameOf(board, id)} to ${left}.`);
    return false;
  });
  return removeFrom(board, { ...state, count, news }, lost.map(id => ({ id, reason: setback.took })));
}

/** The setback comes, and takes what nothing protects */
function strike(board: Board, state: GameState, next: GameState, setback: Setback, isWaterEvent: boolean, spill: number): GameState {
  if (setback.id === 'flood' && !next.isProtected && hasLivingBank(board, next.patch)) {
    next.news = [...next.news, 'The roots of your living bank held, so the flood washed nothing away.'];
  }
  if (setback.id !== 'flood' && !next.isProtected && isHeldByPlants(board, next.patch, setback.id)) {
    next.news = [...next.news, setback.id === 'drought' ? 'Your hedges kept water in the soil on the first dry turn.' : 'Your hedges held back the soil, so the stream stayed clear.'];
  }
  if (setback.id === 'poor_settlement') {
    next.news = [...next.news, 'No wild young settled this turn.'];
  } else if (isWaterEvent) {
    if (setback.id === 'flood' && spill >= 2 && !next.isProtected && !hasLivingBank(board, next.patch)) {
      next = driveOut(board, next, setback);
      next = strikePlants(board, state, next, setback);
    }
  } else if (next.isProtected) {
    next.news = [...next.news, `${setback.name} came, and did no harm.`];
  } else {
    const animals = (patch: string[]) => patch.filter(id => board.needs.has(id)).length;
    // Animals at risk go first and are not held against the patch, or taking a chance on one could stall a chapter
    next = driveOut(board, next, setback);
    const before = animals(next.patch);
    next = strikePlants(board, state, next, setback);
    const sick = setback.id === 'blight' && isMixed(board, next.patch) ? mostUsedPlant(board, next.patch) : null;
    if (sick) {
      next = { ...next, count: { ...next.count, [sick]: Math.ceil(countOf(board, next, sick) / 2) }, news: [...next.news, `Your mix of plants slowed the blight. It took only half of your ${nameOf(board, sick)}.`] };
    }
    if (before > 0 && animals(next.patch) === before) {
      next = { ...next, held: true };
    } else if (before > 0) {
      next = { ...next, news: [...next.news, `${setback.name} came and an animal had to leave${state.long ? '' : `, so there is no ${HELD_BONUS}-point bonus`}.`] };
    }
    if (setback.id === 'dam_break' && setback.protect) {
      const water = afterBreak(state.water!);
      next = { ...setWater(board, next, water), news: [...next.news, `The dam gave way. ${waterNews(state.water!, water)}`] };
    }
  }
  return next;
}

/** Water moves as far as was forecast, and what it leaves dry goes */
function moveWater(board: Board, state: GameState, next: GameState, store: Store, setback: Setback, isStruck: boolean): GameState {
  const { stored, empty, hollow } = store;
  if (state.water !== undefined && state.water !== Math.min(POND, stored)) next = setWater(board, next, Math.min(POND, stored));
  if (!hollow && state.store!.hollow) {
    next = removeFrom(board, next, next.patch.filter(id => board.pondLife?.includes(id)).map(id => ({ id, reason: 'the hollow dried out' })));
  }
  if (empty === 1) next.news.push('Soil empty. Growth slows. Another empty turn threatens wet plants.');
  if (empty === 2 && !isWet(state) && !state.long?.protected?.includes('drought') && !(state.isProtected && setback.id === 'drought')) {
    next = removeFrom(board, next, plantsAtRisk(board, next.patch, SETBACKS.drought)
      .filter(id => !hollow || !board.pondLife?.includes(id)).map(id => ({ id, reason: SETBACKS.drought.took })));
  }
  if (isStruck) next.held = state.patch.some(id => board.needs.has(id)) &&
    !next.lost.slice(state.lost.length).some(loss => board.needs.has(loss.id));
  return next;
}

export function endTurn(board: Board, state: GameState): GameState {
  let next: GameState = { ...state, news: [], turn: state.turn + 1, effort: state.effort + incomeOf(board, state) };
  growUp(board, state, next);
  next = takeBites(board, state, next);

  const flow = forecastWater(board, state);
  if (flow) next.store = flow.next;
  next = raise(board, feed(board, breed(board, next)));
  if (board.settlement && state.settlement) next = settleReef(board, state, next);
  const removedInvaders = spreadInvaders(board, state, next);
  growHerd(board, state, next, () => hasFawnHunter(board, next.patch));
  if (isWalled(state) && !isWalled(next)) next.news = [...next.news, 'The brush wall has rotted away.'];

  const { setback, strikes } = setbackOf(board, state);
  const isWaterEvent = !!flow && ['dam_break', 'dry_year', 'drought', 'flood'].includes(setback.id);
  if (next.turn === strikes) next = strike(board, state, next, setback, isWaterEvent, flow?.spill ?? 0);
  if (next.freshPlants) delete next.freshPlants;
  if (flow) next = moveWater(board, state, next, flow.next, setback, isWaterEvent && next.turn === strikes);
  else if (!state.long && next.water !== undefined && next.water < POND && next.turn % BEAVERS_RAISE_EVERY === 0 && damBuilders(board, next) >= BEAVERS_DAM) {
    next = { ...setWater(board, next, next.water + 1), news: [...next.news, `Your beavers raised their dam. ${waterNews(next.water, next.water + 1)}`] };
  }
  if (board.dryCreek) {
    if (next.turn % BEAVERS_RAISE_EVERY === 0) {
      const water = dryWater(board, next);
      if (water !== next.water) {
        const from = next.water!;
        if (water > from) next = floodDryBank(board, next, water);
        next = setWater(board, next, water);
        next.news = [...next.news, water > from ? `Your beavers raised their dam. ${waterNews(from, water)} Trees that die standing leave nesting holes.` : `Without enough beavers, the water fell. ${waterNews(from, water)}`];
      }
    }
    next = closeDryCreek(next);
  } else next = landTurn(board, state, next);
  if (board.comers) next = arrive(board, next);
  if (board.animalsCome) next = settle(board, next);
  if (board.dryCreek) next.dryCreek = { ...next.dryCreek!, quiet: dryQuiet(board, state, next) };
  next.mostDeer = Math.max(state.mostDeer, next.herd);
  if (board.dailyGoal === 'bare' && next.lost.length > state.lost.length) next.lastDailyLoss = next.turn;
  if (state.long) return longTurn(board, state, next, removedInvaders);
  return isOver(next) ? { ...next, wished: wishOf(board, next)?.met ?? false } : next;
}

/** What a long game keeps track of: a setback may be followed by the next, and a wish too */
function longTurn(board: Board, before: GameState, after: GameState, removedInvaders: Set<string>): GameState {
  // What the turn itself changed, such as a dry year
  const long = { ...after.long! };
  const next: GameState = { ...after, held: false, long };
  if (long.retreat) {
    const weeds = board.invaders.some(i => !i.pest && after.cover[i.species.id] > 0);
    long.retreat = afterCare(long.retreat, before.turn, weeds || after.lost.length > before.lost.length);
  }
  if (after.lost.length > before.lost.length) long.lastLoss = after.turn;
  if (after.turn === long.strikes) {
    if (after.held) {
      long.weathered += 1;
      next.news = [...next.news, `Your patch held against the ${setbackOf(board, before).setback.name.toLowerCase()}.`];
    }
    long.strikes += LONG_SETBACK_EVERY;
    // What was built against it still stands
    next.isProtected = !!long.protected?.includes(setbackOf(board, next).setback.id);
  }
  const wish = wishOf(board, next)!;
  if (wish.met) {
    next.news = [...next.news, `Your wish came true: ${wish.text}. It brings ${LONG_WISH_EFFORT} effort, and a new wish.`];
    next.effort += LONG_WISH_EFFORT;
    long.wishes += 1;
    long.wish = nextWish(board, next, long.wishes + (long.skipped ?? 0));
  }
  if (next.store && next.water !== undefined) {
    const damage = (long.strikes === next.turn + 1 && setbackOf(board, next).setback.id === 'dam_break') || weather(board.seed, next.turn).wear;
    next.store = prepareDam(next.store, next.turn, damage, damBuilders(board, next) >= BEAVERS_DAM);
  }
  if (board.wetLife && (!next.store || profiles[board.setting.id].stream)) {
    const beavers = damBuilders(board, next);
    if (beavers > 0 && (long.damUntil !== undefined || beavers >= BEAVERS_DAM)) {
      if (long.damUntil === undefined) next.news = [...next.news, 'Beavers dammed the creek, and the ground is getting wet.'];
      long.damUntil = next.turn + DAM_HOLDS;
      // The player did not choose this moment, so the cards on offer stay
      if (!long.wetDealt) {
        const near = nearbyOf(board, next);
        next.deck = [...near, ...board.wetLife, ...next.deck.filter(id => !near.includes(id))];
      }
      long.wetDealt = true;
    } else if (long.damUntil !== undefined && next.turn >= long.damUntil) {
      delete long.damUntil;
      next.news = [...next.news, 'The dam washed out, and the ground is drying.'];
    }
  }
  next.news = [...next.news, ...coverNews(board, before, next)];
  if ((board.rules ?? 0) >= LAND_GOALS_RULES && (long.chapter === 3 || long.chapter === 4)) {
    if (board.setting.id === 'beaver_pond' && before.water !== undefined && before.water >= MARSH && next.water !== undefined && next.water < MARSH) {
      next.news.push(POND_GOAL_LOSS);
    }
    if (board.setting.id === 'old_field' && before.woody !== undefined && before.woody < THICKET && next.woody !== undefined && next.woody >= THICKET) {
      next.news.push(FIELD_GOAL_LOSS);
    }
  }
  const invaderStayed = (board.rules ?? 0) >= STAYING_INVADERS_RULES
    ? Object.keys(next.cover).some(id => before.cover[id] > 0 && !removedInvaders.has(id))
    : Object.keys(next.cover).length > 0;
  if (invaderStayed) long.lastInvader = next.turn;
  if (board.campaignId && (board.rules ?? 0) >= STORY_CREEK_RULES) {
    const weeds = board.invaders.filter(i => !i.pest);
    if (weeds.some(i => next.cover[i.species.id] > 0 && ((board.rules ?? 0) < STORY_WEED_ARRIVAL_RULES
      || (before.cover[i.species.id] > 0 && !removedInvaders.has(i.species.id))))) long.lastWeed = next.turn;
    const quiet = board.chapters?.[long.chapter! - 1]?.goals.find(g => g.kind === 'quiet');
    if (quiet && (next.lost.length > before.lost.length || before.herd > quiet.most || next.herd > quiet.most
      || before.patch.filter(id => board.needs.has(id)).length < quiet.animals
      || next.patch.filter(id => board.needs.has(id)).length < quiet.animals
      || weedsSpread(board, before, next))) long.lastUnquiet = next.turn;
  }
  if ((next.woody ?? 0) >= THICKET) long.lastThicket = next.turn;
  if (next.light !== undefined && next.light < DAPPLED) long.lastShade = next.turn;
  if (next.fishing) next.fishing = pondEnd(board, next);
  if (next.meadow && long.chapter === 2) {
    next.meadow = { ...next.meadow, streak: refugeHeld(board, next) ? next.meadow.streak + 1 : 0 };
  }
  const goals = goalsNow(board, next);
  if (goals.length > 0 && goals.every(g => g.met)) {
    long.isDone = true;
    long.stood ??= next.turn;
    next.news = [...next.news, `Chapter ${long.chapter} is complete: ${board.chapters![long.chapter! - 1].name}.`];
  }
  return next;
}

/** The plants in danger, and from what. See lostNext for what happens to the animals. */
export function dangersOf(board: Board, state: GameState): Map<string, { icon: string; text: string }> {
  if (isOver(state)) return new Map();
  const { setback } = setbackOf(board, state);
  return new Map<string, { icon: string; text: string }>([
    ...(isExposed(board, state) ? plantsAtRisk(board, state.patch, setback) : []).map(id => [id, { icon: setback.icon, text: `at risk from: ${setback.name}` }] as const),
    ...state.patch.filter(id => risksOf(board, state, id).length > 0).map(id => [id, { icon: '⚠️', text: `at risk: ${risksOf(board, state, id)[0].kind === 'food' ? 'only one kind of food here' : 'none of its usual homes here'}` }] as const),
    ...strippedNext(board, state).map(({ id, by }) => [id, { icon: '🍽️', text: `${nameOf(board, by)} is stripping it` }] as const),
    ...eatenNext(board, state).map(id => [id, { icon: '🦌', text: diesNext(board, state).includes(id) ? 'deer will eat the last of it this turn' : 'deer will thin it this turn' }] as const),
    ...attackedNext(board, state).map(({ id, by }) => [id, by.pest ? { icon: '🐛', text: `${nameOf(board, by.species.id)} is killing it` } : { icon: '🥀', text: 'being smothered' }] as const),
  ]);
}
