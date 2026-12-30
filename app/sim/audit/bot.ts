/** The simple players of the audits. They look only at what the screen shows */
import { unlockedBy } from '../../src/lib/needs';
import { canAdd, costOf, priceOf } from '../../src/lib/prices';
import { linksOf } from '../../src/lib/score';
import type { Board, GameState, Move } from '../../src/lib/board';

export const end: Move = { type: 'end' };
export type Policy = 'cards' | 'care' | 'noVolunteers' | 'noHunt' | 'randomCare';

/** What a player decides once, for a whole game: the turn from which groups are invited, and what is done about deer */
export interface Way { volunteersFrom: number; hunt: boolean; cull: 'never' | 'unhunted' | 'always'; /** Jobs this player does not know */ without?: Move['type'][] }
const wayOf = (policy: Policy): Way => ({ volunteersFrom: policy === 'noVolunteers' ? Infinity : 0, hunt: policy !== 'noHunt', cull: 'unhunted' });

// Save for the next priority instead of spending the last effort on a cheap card.
export function choose(b: Board, s: GameState, policy: Policy, random: () => number, way = wayOf(policy)): Move {
  const chapter = s.long?.chapter;
  if (policy !== 'cards') {
    const priorities: Move[] = [];
    if (s.volunteers < 2 && s.turn >= way.volunteersFrom && s.turn < way.volunteersFrom + 8) priorities.push({ type: 'volunteer' });
    if (way.hunt) priorities.push({ type: 'hunt' });
    if (s.herd >= 3 && (way.cull === 'always' || (way.cull === 'unhunted' && !s.isHunted))) priorities.push({ type: 'cull' });
    priorities.push({ type: 'crew' });
    if (!s.long?.hasCrew) for (const id of Object.keys(s.cover)) priorities.push({ type: 'pull', id });
    if (chapter === 4) priorities.push({ type: 'deer_fence' });
    if (chapter === 4 && s.long?.hasCrew && (s.isHunted || s.long.hasDeerFence)) return end;
    if (s.light === 0) priorities.push({ type: 'fell' });
    priorities.push({ type: 'mow_plan' }, { type: 'gap_plan' }, { type: 'mow_part' });
    if (s.water !== undefined && s.water < 2) priorities.push({ type: 'dam' });
    priorities.push({ type: 'pond' }, { type: 'nursery' });
    for (const move of priorities) {
      if (way.without?.includes(move.type)) continue;
      const price = priceOf(b, s, move);
      if (price !== null) return price <= s.effort ? move : end;
    }
  }
  const cards = s.row.filter(id => canAdd(b, s, id));
  if (!cards.length) return end;
  const value = (id: string) => (1 + linksOf(b, s.patch, id).length + unlockedBy(b, s, id).length) / Math.max(1, costOf(b, s, id).total);
  const id = policy === 'cards' || policy === 'randomCare'
    ? cards[Math.floor(random() * cards.length)]
    : cards.reduce((a, c) => value(c) > value(a) ? c : a);
  return { type: 'add', id };
}
