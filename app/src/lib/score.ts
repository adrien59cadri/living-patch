/** Links, food chains, and what they are worth. */
import type { Board, GameState, Link, Linked, Score } from './board';
import { countOf, isThreatened, nameOf } from './ground';
import { COVER_POINTS, HELD_BONUS, KEYSTONE_LINKS, PILLAR_BONUS, PILLAR_LINKS, STEP_POINTS, THREATENED_BONUS, THRIVING_AT, THRIVING_BONUS, WISH_BONUS } from './numbers';
import { isUnhunted } from './population';
import { settlementBonus } from './settlement';
import { dailyProgress } from './dailyGoals';
import { wishProgress, wishText } from './wishes';

export function linksOf(board: Pick<Board, 'links'>, patch: string[], id: string): Link[] {
  return board.links.filter(l =>
    (l.from === id && patch.includes(l.to)) || (l.to === id && patch.includes(l.from)));
}

/** A link in few words, told of the species at one end: "Eats fruit of Elderberry", "Eaten by Red Fox" */
export function linkWords(board: Board, link: Link, id: string): string {
  const { label, inverse, whileYoung, many } = link.words;
  const [words, other, end] = link.from === id ? [label, link.to, whileYoung] : [inverse, link.from, many];
  const short = words.replace(/^is (an? )?/, '');
  return `${short.charAt(0).toUpperCase()}${short.slice(1)} ${nameOf(board, other)}${end ? ` ${end}` : ''}`;
}

/** The same as a sentence with both names: "American Crow eats eggs and goslings of Canada Goose" */
export const linkSentence = (board: Board, { from, to, words }: Link): string =>
  [nameOf(board, from), words.label, nameOf(board, to), words.whileYoung].filter(Boolean).join(' ');

/**
 * The longest food chain below each species, from what is at the bottom up to the species itself.
 * A new arrival can lengthen a chain but never shorten one.
 */
export function foodChains(board: Board, patch: string[]): Map<string, string[]> {
  const here = new Set(patch);
  const food = new Map(patch.map(id => [
    id, (board.needs.get(id) ?? []).filter(n => n.kind === 'food').flatMap(n => n.providers).filter(p => here.has(p)),
  ]));
  const top = STEP_POINTS.length - 1;
  // Hunters can eat each other, so a chain may not pass the same species twice
  const climb = (id: string, above: string[]): string[] => {
    let longest: string[] = [];
    for (const p of food.get(id)!) {
      if (longest.length >= top || above.length > top) break;
      if (p === id || above.includes(p)) continue;
      const chain = climb(p, [...above, id]);
      if (chain.length > longest.length) longest = chain;
    }
    return [...longest.slice(-top), id];
  };
  return new Map(patch.map(id => [id, climb(id, [])]));
}

/** Each species' step in its food chain: 0 for plants and fungi, 1 for an animal that feeds on them, and so on. */
export function chainSteps(board: Board, patch: string[]): Map<string, number> {
  const step = stepsIn(board, patch);
  return new Map(patch.map(id => [id, step(id)]));
}

/** The step of a single species. The others are not worked out. */
export const stepOf = (board: Board, patch: string[], id: string): number => stepsIn(board, patch)(id);

/** What each species feeds on, once for each board: the search for a goal asks thousands of times. */
const foods = new WeakMap<Board['needs'], Map<string, string[]>>();

/** The same walk as `foodChains`, which only counts. */
function stepsIn(board: Board, patch: string[]): (id: string) => number {
  const here = new Set(patch);
  let foodOf = foods.get(board.needs);
  if (!foodOf) foods.set(board.needs, foodOf = new Map([...board.needs].map(([id, needs]) => [id, needs.filter(n => n.kind === 'food').flatMap(n => n.providers)])));
  const top = STEP_POINTS.length - 1;
  const above: string[] = [];
  const climb = (id: string): number => {
    let longest = 0;
    for (const p of foodOf.get(id) ?? []) {
      if (longest >= top || above.length > top) break;
      if (!here.has(p) || p === id || above.includes(p)) continue;
      above.push(id);
      longest = Math.max(longest, climb(p) + 1);
      above.pop();
    }
    return Math.min(longest, top);
  };
  return climb;
}

export const isKeystone = (board: Pick<Board, 'speciesById'>, id: string) => board.speciesById.get(id)!.is_keystone === true;
export const linksToBePillar = (board: Pick<Board, 'speciesById'>, id: string) => (isKeystone(board, id) ? KEYSTONE_LINKS : PILLAR_LINKS);

/** The species of a patch that many others are linked to. */
export const pillarsOf = (board: Linked, patch: string[]): Set<string> =>
  new Set(patch.filter(id => linksOf(board, patch, id).length >= linksToBePillar(board, id)));

export const isThriving = (board: Board, state: Pick<GameState, 'patch' | 'count'>, id: string) =>
  board.needs.has(id) && countOf(board, state, id) >= THRIVING_AT && !isUnhunted(board, state.patch, id);

/** The other end of each link, by where it starts. Most links of a board lead to species that are not in the patch. */
const targetsByLinks = new WeakMap<Board['links'], Map<string, string[]>>();

function targetsOf(links: Board['links']): Map<string, string[]> {
  let targets = targetsByLinks.get(links);
  if (!targets) {
    targetsByLinks.set(links, targets = new Map());
    for (const { from, to } of links) {
      const known = targets.get(from);
      if (known) known.push(to);
      else targets.set(from, [to]);
    }
  }
  return targets;
}

/** The score of a patch by itself, or of a whole game with what else counts. */
export function scoreOf(board: Board, patch: string[], { settlement, held = false, wished = false, cover = {}, count = {} }: Partial<Pick<GameState, 'settlement' | 'held' | 'wished' | 'cover' | 'count'>> = {}): Score {
  const here = new Set(patch);
  let links = 0;
  const linksEach = new Map<string, number>();
  const targets = targetsOf(board.links);
  for (const from of here) {
    for (const to of targets.get(from) ?? []) {
      if (!here.has(to)) continue;
      links += 1;
      linksEach.set(from, (linksEach.get(from) ?? 0) + 1);
      linksEach.set(to, (linksEach.get(to) ?? 0) + 1);
    }
  }
  let pillars = 0;
  for (const [id, count] of linksEach) if (count >= linksToBePillar(board, id)) pillars += 1;
  const threatened = patch.filter(id => isThreatened(board.speciesById.get(id)!)).length;
  const chain = [...chainSteps(board, patch).values()].reduce((sum, step) => sum + STEP_POINTS[step], 0);
  const thriving = patch.filter(id => isThriving(board, { patch, count }, id)).length;
  const spread = Object.values(cover).reduce((sum, c) => sum + c, 0);
  const total = settlementBonus(settlement) + chain + links + pillars * PILLAR_BONUS + threatened * THREATENED_BONUS + thriving * THRIVING_BONUS + (held ? HELD_BONUS : 0) + (wished ? WISH_BONUS : 0) - spread * COVER_POINTS;
  return { ...(settlement && { settlement: settlementBonus(settlement) }), species: patch.length, chain, links, pillars, threatened, thriving, held, wished, cover: spread, total };
}

/** The wish of this patch in words, and how it is going. */
export function wishOf(board: Board, state: GameState): { text: string; progress: string; met: boolean } | null {
  if (board.dailyGoal) return dailyProgress(board, state);
  const wish = state.long?.wish ?? board.wish;
  if (!wish) return null;
  const { met, text } = wishProgress(wish, {
    patch: state.patch,
    herd: state.herd,
    mostDeer: state.mostDeer,
    culls: state.culls,
    turn: state.turn,
    lastLoss: state.long?.lastLoss ?? 0,
    get thriving() {
      return state.patch.filter(id => isThriving(board, state, id)).length;
    },
    animals: state.patch.filter(id => board.needs.has(id)),
    // Worked out only when asked for: the search below looks at thousands of patches
    get hunters() {
      return [...chainSteps(board, state.patch).values()].filter(step => step >= 2).length;
    },
  });
  return { text: wishText(wish, id => nameOf(board, id), !!state.long), progress: text, met };
}

export const totalOf = (board: Board, state: GameState) => scoreOf(board, state.patch, state).total;
