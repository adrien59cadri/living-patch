/** How a field closes in, a wood opens and a pond rises or drains, and what mowing and felling do. */
import type { Board, GameState } from './board';
import { countOf, isAtHome, isLasting, leftDry } from './ground';
import { CLOSES_EVERY, DAILY_CLOSES_EVERY, GROWTH, OPEN, THICKET, VOLES_HOLD, YOUNG_WOODS, growthFit, isOpenLife, isWoody } from './growth';
import { CROWNS_CLOSE_AFTER, GAPS, LIGHT, TREES_CUT, isFloorPlant, lightFit } from './light';
import { canLive, removeFrom } from './needs';
import { MIN_CHOICES } from './numbers';
import { HELPERS_DID } from './nursery';
import { linksOf } from './score';
import { WATER } from './water';

/** A field cut all at once leaves nowhere to hide: insects, what nests in the grass, and what was growing tall lose half */
export const hurtByMowing = (board: Board, state: Pick<GameState, 'patch' | 'count'>): string[] => state.patch.filter(id => {
  const species = board.speciesById.get(id)!;
  return countOf(board, state, id) > 1 && (isWoody(species) || (board.needs.has(id) && (id.startsWith('insect_') || isOpenLife(species))));
});
/** What has no place here with this much woody growth */
export const leftShaded = (board: Board, state: Pick<GameState, 'patch'>, woody: number) => state.patch.filter(id => growthFit(board.speciesById.get(id)!, woody) === 'none');
/** How many here eat the seedlings of trees */
export const seedlingEaters = (board: Board, state: Pick<GameState, 'patch' | 'count'>): number =>
  state.patch.filter(id => board.speciesById.get(id)!.eats_seedlings).reduce((sum, id) => sum + countOf(board, state, id), 0);

/** Shrubs and trees close in, or are cut back */
export function setWoody(board: Board, state: GameState, woody: number): GameState {
  const next = { ...removeFrom(board, state, leftShaded(board, state, woody).map(id => ({ id, reason: 'could not stay when trees took over the meadow' }))), woody };
  const isHome = (id: string) => isAtHome(board, next, id);
  return keepChoice(board, { ...next, deck: [...next.deck.filter(isHome), ...next.deck.filter(id => !isHome(id))] });
}

const closesEvery = (board: Board) => (board.isCalm ? DAILY_CLOSES_EVERY : CLOSES_EVERY);
/** The turn after which the field closes in a step more, or null when it stays as it is */
export function closesNext(board: Board, state: GameState): number | null {
  if (state.woody === undefined || state.woody === YOUNG_WOODS || (state.long?.hasMowing && state.woody > OPEN)) return null;
  const every = closesEvery(board) * (isHeldByVoles(board, state) ? 2 : 1);
  return every * (Math.floor(state.turn / every) + 1);
}
/** Voles eat seedlings under standing grass. What has grown into a thicket is beyond them */
const isHeldByVoles = (board: Board, state: GameState) => state.woody !== undefined && state.woody < THICKET && seedlingEaters(board, state) >= VOLES_HOLD;

/** The end of a turn on an old field */
export function closeIn(board: Board, before: GameState, state: GameState): GameState {
  if (before.long?.hasMowing && before.woody! > 1 && state.turn % CLOSES_EVERY === 0) {
    const woody = before.woody! - 1;
    return { ...setWoody(board, state, woody), news: [...state.news, `${HELPERS_DID.mow_plan}. This is now a ${GROWTH[woody].name.toLowerCase()}.`] };
  }
  if (closesNext(board, before) === state.turn) {
    const woody = before.woody! + 1;
    return { ...setWoody(board, state, woody), news: [...state.news, `Shrubs and trees closed in. This is now ${woody === YOUNG_WOODS ? '' : 'a '}${GROWTH[woody].name.toLowerCase()}.`] };
  }
  return state.turn % closesEvery(board) === 0 && isHeldByVoles(board, before) && !before.long?.hasMowing
    ? { ...state, news: [...state.news, 'Your voles ate the seedlings of trees, so the meadow stayed open.'] } : state;
}

/** The kind of tree that is taken out: of those with trees to spare, the one with the fewest links here */
export function treeToCut(board: Board, state: Pick<GameState, 'patch' | 'count'>): string | null {
  const spare = state.patch.filter(id => board.speciesById.get(id)!.form === 'tree' && countOf(board, state, id) > TREES_CUT + 1);
  const links = new Map(spare.map(id => [id, linksOf(board, state.patch, id).length]));
  return spare.reduce<string | null>((least, id) => (least === null || links.get(id)! < links.get(least)! ? id : least), null);
}
export const canOpen = (board: Board, state: GameState) =>
  state.light !== undefined && state.light + Number(state.opensAt !== undefined) < GAPS && treeToCut(board, state) !== null;
/** What has no place here with this much light */
export const leftInShade = (board: Board, state: Pick<GameState, 'patch'>, light: number) => state.patch.filter(id => lightFit(board.speciesById.get(id)!, light) === 'none');

/** More or less light reaches the floor. What is at home in it is next in the pile */
export function setLight(board: Board, state: GameState, light: number): GameState {
  const next = { ...removeFrom(board, state, leftInShade(board, state, light).map(id => ({ id, reason: 'could not live in the shade when the gap closed' }))), light };
  const isHome = (id: string) => isAtHome(board, next, id);
  return keepChoice(board, { ...next, deck: [...next.deck.filter(isHome), ...next.deck.filter(id => !isHome(id))] });
}
/** The turn after which the crowns close a step, or null when it is as dark as it gets, or kept open */
export const crownsCloseNext = (state: GameState): number | null => (!state.light || state.long?.keepsGaps ? null : state.opened! + CROWNS_CLOSE_AFTER);

/** The end of a turn in shady woods */
export function lightTurn(board: Board, before: GameState, state: GameState): GameState {
  let next = state;
  if (state.opensAt === state.turn) {
    const light = Math.min(GAPS, state.light! + 1);
    // Its holes are homes for whatever nests in them
    const boxes = [...new Set([...(state.long?.boxes ?? []), ...(board.takesBox ?? [])])];
    next = { ...setLight(board, { ...state, ...(state.long && { long: { ...state.long, boxes } }) }, light), opensAt: undefined, opened: state.turn };
    next.news = [...next.news, `The tree you killed has lost its leaves. This is now ${LIGHT[light].name.toLowerCase()}, and its holes are homes for birds.`];
  } else if (crownsCloseNext(before) === state.turn) {
    const light = state.light! - 1;
    next = { ...setLight(board, state, light), opened: state.turn };
    next.news = [...next.news, `The crowns closed over the gap. This is now ${LIGHT[light].name.toLowerCase()}.`];
  }
  return next;
}
/** Plants of the floor that are here: all but trees */
export const floorPlants = (board: Board, patch: string[]): string[] => patch.filter(id => isFloorPlant(board.speciesById.get(id)!));

/** The water rises or falls. What can't live here any more goes, and what is at home now is next in the pile */
export function setWater(board: Board, state: GameState, water: number): GameState {
  const next = { ...removeFrom(board, state, leftDry(board, state, water).map(id => ({ id, reason: 'could not stay when the water went' }))), water };
  const isHome = (id: string) => isAtHome(board, next, id);
  const sorted = { ...next, deck: [...next.deck.filter(isHome), ...next.deck.filter(id => !isHome(id))] };
  return isLasting(board) ? keepChoice(board, sorted) : sorted;
}

/** New water can leave the row with little to add: cards that can't be added then make way at once */
function keepChoice(board: Board, state: GameState): GameState {
  let { row, deck } = state;
  const canAddNow = (id: string) => canLive(board, state, id);
  const plantsOnly = board.animalsCome;
  while (row.filter(canAddNow).length < MIN_CHOICES) {
    const card = deck.find(id => canAddNow(id) && !(plantsOnly && board.needs.has(id)));
    const gone = row.find(id => !canAddNow(id));
    if (!card || !gone) break;
    row = row.map(id => (id === gone ? card : id));
    deck = [...deck.filter(id => id !== card), gone];
  }
  return { ...state, row, deck };
}
export const waterNews = (from: number, to: number) => `Your ${WATER[from].name.toLowerCase()} is now a ${WATER[to].name.toLowerCase()}.`;
