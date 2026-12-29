/** Which wish comes next, and which cards answer it. */
import type { Board, GameState } from './board';
import { WORTH_WISHING_FOR } from './deal';
import { hasGround, isAtHome } from './ground';
import { dealOf } from './level';
import { canLive, nearbyOf } from './needs';
import { plainSeed } from './pondWeather';
import { isUnhunted } from './population';
import { seededRandom } from './random';
import { isThriving } from './score';
import { isInGroup } from './wishes';
import type { GroupId, Wish } from './wishes';

/** An answer to a problem is among this many next cards */
const ANSWER_WITHIN = 5;
/** Beavers with fewer kinds of food than this are one bad turn away from trouble */
const BEAVER_FOODS = 3;

/** What the patch is short of, each with the species that would help: hunters of what runs wild, a beaver for the pond, and food for it */
export function answersFor(board: Board, state: GameState): string[][] {
  if (!state.long || board.animalsCome) return [];
  const isBuilder = (id: string) => !!board.speciesById.get(id)!.builds_dams;
  const answers = state.patch.filter(id => isUnhunted(board, state.patch, id)).map(id => board.hunters.get(id)!);
  const here = state.patch.filter(isBuilder);
  const builders = here.length > 0 ? here : state.water ? [...board.needs.keys()].filter(isBuilder) : [];
  if (here.length === 0 && builders.length > 0) answers.push(builders);
  for (const id of builders) {
    const foods = [...new Set(board.needs.get(id)!.filter(n => n.kind === 'food').flatMap(n => n.providers))];
    const missing = foods.filter(f => !state.patch.includes(f));
    if (foods.length - missing.length < BEAVER_FOODS) answers.push(missing);
  }
  return answers;
}

/** Moves one answer to each problem up the pile, unless one is on offer or close already */
function keepAnswersNear(board: Board, state: GameState): GameState {
  const close = state.deck.slice(0, ANSWER_WITHIN);
  const picked = new Set<string>();
  for (const answer of answersFor(board, state)) {
    const helps = (id: string) => answer.includes(id) && canLive(board, state, id);
    if (state.row.some(helps)) continue;
    const found = state.deck.find(helps);
    if (found) picked.add(found);
  }
  if ([...picked].every(id => close.includes(id))) return state;
  // All of them move together, or one would push another out of reach
  const rest = state.deck.filter(id => !picked.has(id));
  const at = Math.max(0, ANSWER_WITHIN - picked.size);
  return { ...state, deck: [...rest.slice(0, at), ...picked, ...rest.slice(at)] };
}

/** A wished-for animal is among this many next cards, and stays there until it comes */
const LONG_WISH_WITHIN = 15;
export function keepWishNear(board: Board, before: GameState): GameState {
  const state = keepAnswersNear(board, before);
  const wish = state.long?.wish;
  if (board.animalsCome) {
    if (wish?.kind !== 'bring' || !state.deck.includes(wish.id) || nearbyOf(board, state).includes(wish.id)) return state;
    return { ...state, deck: [wish.id, ...state.deck.filter(id => id !== wish.id)] };
  }
  if (wish?.kind !== 'bring' || state.deck.indexOf(wish.id) < LONG_WISH_WITHIN) return state;
  const deck = state.deck.filter(id => id !== wish.id);
  return { ...state, deck: [...deck.slice(0, LONG_WISH_WITHIN - 1), wish.id, ...deck.slice(LONG_WISH_WITHIN - 1)] };
}

/** The wishes of a long game take turns. Each asks for a little more than there is */
const LONG_WISHES = ['bring', 'group', 'calm', 'hunters', 'thriving'] as const;

/** The wish after this many came true: always something the patch does not have yet. */
export function nextWish(board: Board, state: GameState, granted: number): Wish {
  const random = seededRandom(`${dealOf(board.valleyTrial ? plainSeed(board.seed) : board.seed)}/wish/${granted}`);
  const pick = <T,>(items: T[]): T | undefined => items[Math.floor(random() * items.length)];
  const all = [...state.patch, ...state.row, ...state.deck];
  const isHunter = (id: string) => !!board.eats.get(id)?.some(p => board.needs.has(p));
  // Once a pond fish was wished for in dry woods, and the wish stayed open for eighty turns
  const make = (kind: (typeof LONG_WISHES)[number]): Wish | null => {
    switch (kind) {
      case 'bring': {
        const id = pick([...state.row, ...state.deck.slice(0, LONG_WISH_WITHIN)].filter(id => isHunter(id) && hasGround(board, state, id) && WORTH_WISHING_FOR.test(id) && isAtHome(board, state, id)));
        return id ? { kind, id } : null;
      }
      case 'group': {
        const supply = (g: GroupId) => all.filter(id => isInGroup(id, g)).length;
        const have = (g: GroupId) => state.patch.filter(id => isInGroup(id, g)).length;
        const group = pick((['bird', 'mammal', 'insect'] as GroupId[]).filter(g => supply(g) >= Math.max(4, have(g) + 2)));
        return group ? { kind, group, count: Math.max(4, have(group) + 2) } : null;
      }
      case 'hunters': {
        const count = Math.max(3, state.patch.filter(isHunter).length + 2);
        return all.filter(isHunter).length >= count ? { kind, count } : null;
      }
      case 'thriving': {
        const count = Math.max(3, state.patch.filter(id => isThriving(board, state, id)).length + 2);
        return all.filter(id => board.needs.has(id)).length >= 2 * count ? { kind, count } : null;
      }
      case 'calm': return { kind, turns: 5 + Math.min(10, granted), since: state.turn };
    }
  };
  for (let i = granted; ; i++) {
    const wish = make(LONG_WISHES[i % LONG_WISHES.length]);
    if (wish) return wish;
  }
}
