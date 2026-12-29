/** What a player can plan for: the order of the cards on offer, and what waits further down the pile */
import { groundNote, nameOf } from './ground';
import { blockerOf, canLive, risksOf, unmetNeeds } from './needs';
import type { Board, GameState } from './board';

/**
 * The cards as they are shown. A phone shows only the first two or three, so one that can't be added yet is
 * moved up to second place when the first two can. Only the view: the game keeps its own order
 */
export function handOrder(board: Board, state: GameState): string[] {
  const { row } = state;
  const locked = row.find(id => !canLive(board, state, id));
  if (!locked || row.indexOf(locked) < 2) return row;
  const others = row.filter(id => id !== locked);
  return [others[0], locked, ...others.slice(1)];
}

export interface OneStep {
  id: string;
  /** One list for each thing it lacks: the species that would give it, those on offer first */
  needs: string[][];
  /** An invader to pull out first */
  pull?: string;
}

export interface Ahead {
  /** Could be added as things stand, once it is dealt */
  ready: number;
  /** Those among them that would be at risk */
  risky: number;
  /** One card away from being possible */
  close: OneStep[];
  /** Further off, only counted, so that nothing is given away */
  far: { plants: number; hunters: number; animals: number };
}

/**
 * The pile of this chapter, without its order. What later chapters bring is not in the pile yet. Where
 * animals come by themselves they are no cards, so they are left to the list of those nearby
 */
export function couldCome(board: Board, state: GameState): Ahead {
  const pile = state.deck.filter(id => !(board.animalsCome && board.needs.has(id)));
  const obtainable = new Set([...state.row, ...pile].filter(id => canLive(board, state, id)));
  const hunters = new Set([...board.hunters.values()].flat());
  const ahead: Ahead = { ready: 0, risky: 0, close: [], far: { plants: 0, hunters: 0, animals: 0 } };
  for (const id of pile) {
    if (canLive(board, state, id)) {
      ahead.ready += 1;
      ahead.risky += Number(risksOf(board, state, id).length > 0);
      continue;
    }
    const blocker = blockerOf(board, state, id);
    const all = unmetNeeds(board, state.patch, id, state.long?.boxes).map(need =>
      need.providers.filter(p => obtainable.has(p)).sort((a, b) => Number(state.row.includes(b)) - Number(state.row.includes(a))));
    // A need that another one covers is not said twice: what gives the narrower one gives both
    const covers = (narrow: string[], wide: string[]) => narrow.every(p => wide.includes(p));
    const needs = all.filter((n, i) => n.length === 0 || !all.some((m, j) => i !== j && m.length > 0 && covers(m, n) && (j < i || !covers(n, m))));
    // Ground that is wrong for it, or a pest, takes more than one card
    const isClose = groundNote(board, state, id) === null && !blocker?.pest && needs.every(n => n.length > 0) && (needs.length > 0 || !!blocker);
    if (isClose) ahead.close.push({ id, needs, ...(blocker && { pull: blocker.species.id }) });
    else ahead.far[!board.needs.has(id) ? 'plants' : hunters.has(id) ? 'hunters' : 'animals'] += 1;
  }
  ahead.close.sort((a, b) => nameOf(board, a.id).localeCompare(nameOf(board, b.id)));
  return ahead;
}
