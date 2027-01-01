/** How a field closes in, a wood opens and a pond rises or drains, and what mowing and felling do. */
import { cutThird, thirds } from './storyMeadow';
import type { Board, GameState } from './board';
import { countOf, isAtHome, isLasting, isPlant, leftDry } from './ground';
import { CLOSES_EVERY, CROWNS_CLOSE_AFTER, DAILY_CLOSES_EVERY, GAPS, GROWN, LIGHT, MEADOW_CROWD, OPEN, SHADY_WOODS, THICKET, TREES_CUT, VOLES_HOLD, WOOD_CLOSES_EVERY, YOUNG_WOODS, isFloorPlant, isOpenLife, isWoody, ladderOf } from './land';
import { canLive, removeFrom } from './needs';
import { MIN_CHOICES, THRIVING_AT } from './numbers';
import { HELPERS_DID } from './nursery';
import { THICKET_PLANT_RULES } from './rules';
import { linksOf } from './score';
import { WATER } from './water';

/** A field cut all at once leaves nowhere to hide: insects, what nests in the grass, and what was growing tall lose half */
export const hurtByMowing = (board: Board, state: Pick<GameState, 'patch' | 'count'>): string[] => state.patch.filter(id => {
  const species = board.speciesById.get(id)!;
  return countOf(board, state, id) > 1 && (isWoody(species) || (board.needs.has(id) && (id.startsWith('insect_') || isOpenLife(species))));
});
/** How many here eat the seedlings of trees */
export const seedlingEaters = (board: Board, state: Pick<GameState, 'patch' | 'count'>): number =>
  state.patch.filter(id => board.speciesById.get(id)!.eats_seedlings).reduce((sum, id) => sum + countOf(board, state, id), 0);

/** What has no place here at this step */
export const leftAt = (board: Board, state: GameState, step: number) => state.patch.filter(id => {
  const species = board.speciesById.get(id)!;
  if ((board.rules ?? 0) >= THICKET_PLANT_RULES && state.woody !== undefined && step > state.woody
    && (!isPlant(species) || isOpenLife(species))) return false;
  return ladderOf(state)!.fit(species, step) === 'none';
});
/** The land goes to this step, by itself or by work. What is at home in it is next in the pile */
export function setStep(board: Board, state: GameState, step: number): GameState {
  const { key, left } = ladderOf(state)!;
  const next = { ...removeFrom(board, state, leftAt(board, state, step).map(id => ({ id, reason: left }))), [key]: step };
  const isHome = (id: string) => isAtHome(board, next, id);
  return keepChoice(board, { ...next, deck: [...next.deck.filter(isHome), ...next.deck.filter(id => !isHome(id))] });
}

const closesEvery = (board: Board) => (board.isCalm ? DAILY_CLOSES_EVERY : CLOSES_EVERY);
/** The turn after which shrubs, trees or crowns close in a step more, or null when it stays as it is */
export function closesNext(board: Board, state: GameState): number | null {
  if (state.meadow) return null; // The rotation tile shows the three independent ages.
  if (state.light) return state.long?.keepsGaps ? null : state.opened! + CROWNS_CLOSE_AFTER;
  const top = state.goesOn ? SHADY_WOODS : YOUNG_WOODS;
  if (state.woody === undefined || state.woody === top || (state.long?.hasMowing && state.woody > OPEN)) return null;
  const held = isHeldByVoles(board, state) || isCrowded(board, state);
  const every = state.goesOn && state.woody >= THICKET ? WOOD_CLOSES_EVERY : closesEvery(board) * (held ? 2 : 1);
  return every * (Math.floor(state.turn / every) + 1);
}
/** Voles eat seedlings under standing grass. What has grown into a thicket is beyond them */
const isHeldByVoles = (board: Board, state: GameState) => state.woody !== undefined && state.woody < THICKET && seedlingEaters(board, state) >= VOLES_HOLD;
const isCrowded = (board: Board, state: GameState) => (board.rules ?? 0) >= THICKET_PLANT_RULES && state.woody !== undefined && state.woody < THICKET
  && state.patch.filter(id => {
    const species = board.speciesById.get(id)!;
    return isPlant(species) && isOpenLife(species) && (!species.status || species.status === 'n' || species.status === 'nb')
      && countOf(board, state, id) >= THRIVING_AT;
  }).length >= MEADOW_CROWD;

/** The end of a turn for land that grows up */
export function landTurn(board: Board, before: GameState, state: GameState): GameState {
  if (state.woody !== undefined) {
    const mowingBack = !state.meadow && before.long?.hasMowing && before.woody === THICKET && state.turn % CLOSES_EVERY === 0;
    const plants = (board.rules ?? 0) >= THICKET_PLANT_RULES && (before.woody ?? 0) >= THICKET && !mowingBack
      ? state.patch.filter(id => {
        const species = board.speciesById.get(id)!;
        return isPlant(species) && isOpenLife(species);
      }).slice(0, 1) : [];
    const after = plants.length ? removeFrom(board, state, plants.map(id => ({ id, reason: 'could not stay as the thicket closed in and trees took over the meadow' }))) : state;
    if (after.meadow) {
      const mowing = after.long?.hasMowing && after.turn - after.meadow.last >= 2;
      const ages = after.meadow.ages.map(age => age + 1);
      let field: GameState = { ...after, meadow: { ...after.meadow, ages } };
      if (mowing) {
        field = cutThird(field);
        field.news = [...field.news, 'Volunteers mowed the ' + thirds[after.meadow.cuts % 3] + ' third.'];
      }
      const step = Math.min(THICKET, Math.floor(Math.max(...field.meadow!.ages) / CLOSES_EVERY));
      return field.woody === step ? field : setStep(board, field, step);
    }
    return closeIn(board, before, after);
  }
  return state.light !== undefined ? lightTurn(board, before, state) : state;
}

function closeIn(board: Board, before: GameState, state: GameState): GameState {
  if (before.long?.hasMowing && before.woody! > 1 && state.turn % CLOSES_EVERY === 0) {
    const woody = before.woody! - 1;
    return { ...setStep(board, state, woody), news: [...state.news, `${HELPERS_DID.mow_plan}. This is now a ${GROWN[woody].name.toLowerCase()}.`] };
  }
  if (closesNext(board, before) === state.turn) {
    const woody = before.woody! + 1;
    return { ...setStep(board, state, woody), news: [...state.news, `Shrubs and trees closed in. This is now ${woody >= YOUNG_WOODS ? '' : 'a '}${GROWN[woody].name.toLowerCase()}.`] };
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

function lightTurn(board: Board, before: GameState, state: GameState): GameState {
  let next = state;
  if (state.opensAt === state.turn) {
    const light = Math.min(GAPS, state.light! + 1);
    // Its holes are homes for whatever nests in them
    const boxes = [...new Set([...(state.long?.boxes ?? []), ...(board.takesBox ?? [])])];
    next = { ...setStep(board, { ...state, ...(state.long && { long: { ...state.long, boxes } }) }, light), opensAt: undefined, opened: state.turn };
    next.news = [...next.news, `The tree you killed has lost its leaves. This is now ${LIGHT[light].name.toLowerCase()}, and its holes are homes for birds.`];
  } else if (closesNext(board, before) === state.turn) {
    const light = state.light! - 1;
    next = { ...setStep(board, state, light), opened: state.turn };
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
