import type { Board, GameState, Move } from './board';
import { play } from './game';
import { damBuilders, isOver, isPlant, nameOf } from './ground';
import { BEAVERS_DAM } from './numbers';
import { priceOf } from './prices';
import { forecastWater, setbackOf } from './trouble';
import { SETBACKS } from './setbacks';
import { MARSH, POND, WATER } from './water';
import { profiles } from './waterBudget';

export type Flow = NonNullable<ReturnType<typeof forecastWater>>;
export const skies: Record<string, [string, string, string]> = {
  wet: ['Rain', '#0369a1', '🌧️'], steady: ['Steady', '#57534e', '🌤️'], dry: ['Dry', '#92400e', '☀️'],
};
export const stores = {
  intertidal: 'Oyster reef', woods: 'Wood soil', shady_woods: 'Wood soil', meadow: 'Meadow soil', old_field: 'Meadow soil',
  creek: 'Creek', hedgerows: 'Stream', marsh: 'Tidal marsh', beaver_pond: 'Beaver pond',
} satisfies Record<Board['setting']['id'], string>;

export function waterName(board: Board, level: number) {
  if (board.fishingPond) return 'Inlet';
  return profiles[board.setting.id].basin ? WATER[Math.min(level, POND)].name : stores[board.setting.id];
}

/** What the water picture draws. A beaver pond changes with its level, the others stay what they are */
export function waterShape(board: Board, level: number): 'soil' | 'creek' | 'marsh' | 'pond' | 'reef' {
  const { basin, tide, stream } = profiles[board.setting.id];
  if (basin) return level >= POND ? 'pond' : level === MARSH ? 'marsh' : 'soil';
  return tide ? (board.setting.id === 'marsh' ? 'marsh' : 'reef') : stream ? 'creek' : 'soil';
}

function waterLosses(before: GameState, after: GameState) {
  const lost = new Set<string>();
  for (const { id, reason, after: providers } of after.lost.slice(before.lost.length)) {
    if ([SETBACKS.dam_break.took, SETBACKS.drought.took, SETBACKS.flood.took, 'the hollow dried out'].includes(reason)
      || providers?.some(provider => lost.has(provider))) lost.add(id);
  }
  return [...lost];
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
    for (const id of waterLosses(cursor, after)) {
      if (isPlant(board.speciesById.get(id)!)) losses.push({ turn: after.turn, name: nameOf(board, id) });
    }
    cursor = after;
  }
  const { stored, leak } = state.store!;
  const [flow] = flows;
  const empty = flows.findIndex(f => f.next.empty > 0);
  const warn = empty === 0 || losses.length > 0 || !!leak || (!!profiles[board.setting.id].stream && flow.spill >= 2);
  const level = stored + (stored > flow.limit ? ' · max ' : '/') + flow.limit;
  return { flows, losses, empty, warn, level, delta: flow.next.stored - stored, label: waterName(board, stored) };
}

export function repairNews(board: Board, state: GameState) {
  const count = damBuilders(board, state);
  if (count < BEAVERS_DAM) return count + ' of ' + BEAVERS_DAM + ' beavers needed for repairs.';
  const next = (Math.floor((state.turn + 1) / 3) + 1) * 3;
  return count + ' beavers will mend it on turn ' + next + ' if they stay and it leaks.';
}

function consequence(board: Board, state: GameState, move: Move, f: Flow) {
  if (move.type === 'protect') return 'Water at the end of this turn';
  if (move.type === 'pond') return f.next.hollow ? 'The hollow starts filling' : 'The hollow waits for water';
  if (move.type === 'dam') return 'The banks can hold more water';
  if (move.type === 'close' && f.limit > state.store!.stored) return 'Fills again when it rains';
  const from = waterName(board, state.store!.stored);
  const to = waterName(board, f.next.stored).toLowerCase();
  if (from.toLowerCase() !== to) return from + ' becomes a ' + to;
  if (move.type === 'mend') return 'Stops the leak';
  if (move.type === 'build') return 'Raises the dam to catch more rain';
  const change = f.next.stored - state.store!.stored;
  return 'Stays a ' + to + (change < 0 ? ', one step lower' : change > 0 ? ', one step higher' : '');
}

export function waterPreview(board: Board, state: GameState, move: Move) {
  if (!state.store || !['pond', 'dam', 'protect', 'mend', 'build', 'outlet', 'drain', 'close'].includes(move.type)) return;
  if (move.type === 'protect' && setbackOf(board, state).setback.id !== 'drought') return;
  const price = priceOf(board, state, move);
  if (price === null) return;
  // Even a job that still needs effort can be compared.
  const after = play(board, { ...state, effort: Math.max(state.effort, price) }, move);
  const f = forecastWater(board, after)!;
  const end = play(board, after, { type: 'end' });
  const risk = waterLosses(after, end).map(id => nameOf(board, id));
  const result = consequence(board, state, move, f);
  const warning = risk.length ? '. At risk · ' + risk.join(', ') : '';
  return { result: result + warning, numbers: `Ends at ${f.next.stored}/${f.limit} · ${f.out} out` };
}
