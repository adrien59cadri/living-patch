import { lacksBox, nameOf } from '../../lib/ground';
import { canLive, risksOf, settlersOf } from '../../lib/needs';
import { AT_RISK_ROOM } from '../../lib/numbers';
import type { Board, GameState } from '../../lib/board';

const listed = (names: string[]) => (names.length > 2 ? `${names.slice(0, 2).join(', ')} or ${names.length - 2} more` : names.join(' or '));

/** Why an animal is or would be at risk here, and what would settle it. Null when it is not, or can't come at all */
export function riskWords(board: Board, state: GameState, id: string): string | null {
  if (!state.patch.includes(id) && !canLive(board, state, id)) return null;
  const words = risksOf(board, state, id).map(need => {
    const names = settlersOf(board, state, id, need).map(p => nameOf(board, p));
    if (need.kind === 'home' && lacksBox(board, state, id)) names.unshift('a nest box');
    return `${need.kind === 'food' ? 'only one kind of food' : 'no usual home'}${names.length > 0 ? `, add ${listed(names)}` : ''}`;
  });
  return words.length > 0 ? `At risk: ${words.join('; ')}` : null;
}

export const RISK_MEANS = `There is room for ${AT_RISK_ROOM} at most, and it leaves first when a setback comes that nothing holds off.`;
