import { forecastWater, isOver, isPlant, nameOf, play, priceOf, setbackOf, type Board, type GameState, type Move } from './game';
import { SETBACKS } from './setbacks';
import { WATER, POND } from './water';
import { profiles } from './waterBudget';

export type Flow = NonNullable<ReturnType<typeof forecastWater>>;
export const skies: Record<string, [string, string, string]> = {
  wet: ['Rain', '#0369a1', '🌧️'], steady: ['Steady', '#57534e', '🌤️'], dry: ['Dry', '#92400e', '☀️'],
};
export const stores = {
  woods: 'Root zone', shady_woods: 'Deep soil', meadow: 'Shallow soil', old_field: 'Shallow soil',
  creek: 'Banks', hedgerows: 'Banks and roots', marsh: 'Tidal marsh', beaver_pond: 'Basin',
} satisfies Record<Board['setting']['id'], string>;

export function waterName(board: Board, level: number) {
  return profiles[board.setting.id].basin ? WATER[Math.min(level, POND)].name : stores[board.setting.id];
}

// Run the ordinary End move on copies. This includes chapter boundaries, dam wear,
// the setback clock and natural protection, without advancing the player's log.
export function outlook(board: Board, state: GameState) {
  const flows: Flow[] = [];
  const losses: { turn: number; name: string }[] = [];
  let cursor = state;
  for (let i = 0; i < 3; i++) {
    if (isOver(cursor)) cursor = play(board, cursor, { type: 'goOn' });
    const flow = forecastWater(board, cursor)!;
    flows.push(flow);
    const after = play(board, cursor, { type: 'end' });
    for (const { id, reason } of after.lost.slice(cursor.lost.length)) {
      if ([SETBACKS.drought.took, SETBACKS.flood.took, 'the hollow dried out', 'could not stay when the water went'].includes(reason)
        && isPlant(board.speciesById.get(id)!)) losses.push({ turn: after.turn, name: nameOf(board, id) });
    }
    cursor = after;
  }
  return { flows, losses };
}

export function waterPreview(board: Board, state: GameState, move: Move) {
  if (!state.store || !['pond', 'dam', 'protect', 'mend', 'build', 'outlet', 'drain', 'close'].includes(move.type)) return;
  if (move.type === 'protect' && setbackOf(board, state).setback.id !== 'drought') return;
  const price = priceOf(board, state, move);
  if (price === null) return;
  // Even a job that still needs effort can be compared.
  const after = play(board, { ...state, effort: Math.max(state.effort, price) }, move);
  const f = forecastWater(board, after)!;
  const effect = move.type === 'protect' ? 'Store for drought'
    : move.type === 'pond' ? 'Hollow ' + f.next.hollow + '/2'
    : move.type === 'dam' ? 'Bank storage'
    : move.type === 'mend' ? 'Leak sealed'
    : move.type === 'build' ? 'Higher crest'
    : move.type === 'close' ? 'Outlet shut' : 'Outlet at ' + f.next.target;
  return `${effect} · ends at ${f.next.stored}/${f.limit} · ${f.out} out`;
}
