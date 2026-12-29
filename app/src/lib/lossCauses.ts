import { nameOf } from './ground';
import type { Board, Loss } from './board';
import type { Timeline } from './timeline';

type Missing = 'food' | 'home' | 'water' | 'another species';

/** The need that was lost, or null when something took the species, such as deer or a flood */
function missingIn(board: Board, { id, reason, after }: Loss): Missing | null {
  if (after?.length) {
    // The game names the providers that were here, so the need is the one they all belong to
    const need = board.needs.get(id)?.find(n => after.every(p => n.providers.includes(p)) && reason.includes(n.kind === 'food' ? 'last food' : n.phrase));
    return need?.kind === 'food' ? 'food' : need?.isHome ? 'home' : 'another species';
  }
  if (/only one kind of food/.test(reason)) return 'food';
  if (/none of its usual homes/.test(reason)) return 'home';
  return /\bwater\b|dried out/.test(reason) ? 'water' : null;
}

/**
 * One line for each species lost in a game: when, why, which need went, and back to what began it.
 * It only reads the reasons that the game recorded, and says so where there is none.
 */
export function causesOf(board: Board, { states }: Timeline): string[] {
  const lost = states[states.length - 1].lost;
  // The list only grows, so the first state that has a loss says when it happened
  const turnOf = (index: number) => states[states.findIndex(s => s.lost.length > index) - 1].turn + 1;
  /** The providers that went, the first of them first. A species can be lost more than once, so look back from here */
  const before = (index: number) => (lost[index].after ?? [])
    .flatMap(id => { const at = lost.findLastIndex((l, i) => i < index && l.id === id); return at < 0 ? [] : [at]; }).sort((a, b) => a - b);
  const why = (index: number) => `${nameOf(board, lost[index].id)} ${lost[index].reason || 'was lost, reason unknown'}`;
  return lost.map((loss, index) => {
    const missing = missingIn(board, loss);
    const trail: string[] = [];
    for (let [first] = before(index); first !== undefined; [first] = before(first)) trail.push(`${why(first)} (turn ${turnOf(first)})`);
    return `Turn ${turnOf(index)}: ${why(index)}.${missing ? ` Lost need: ${missing}.` : ''}${trail.length > 0 ? ` First: ${trail.join(', because ')}.` : ''}`;
  });
}
