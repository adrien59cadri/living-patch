import { play, startGame } from './game';
import { countOf, nameOf } from './ground';
import { biteOf, eatenNext } from './herd';
import { attackedNext } from './invaders';
import { unlockedBy } from './needs';
import { RUNAWAY_AT, RUNAWAY_BITE } from './numbers';
import { HELPERS_DID } from './nursery';
import { isUnhunted, strippedNext } from './population';
import { linkWords, linksOf } from './score';
import { forecastWater, setbackOf } from './trouble';
import { ACTIONS } from './actions';
import type { ActionId } from './actions';
import { youngSince } from './settling';
import { noteOn, titleOf } from './points';
import type { Board, GameState, Move } from './board';

/** How the patch stood at the end of each turn, and stands now. For the Land, Graphs and Story views */
export interface Snapshot { settlement?: GameState['settlement']; turn: number; count: Record<string, number>; water?: WaterReading }
export interface WaterReading { level: number; events: string[]; limit?: number; sky?: string }

/** One thing that happened, and why: to a species, or something the player or their helpers did */
export interface Beat {
  turn: number;
  /** The species it is about. Work on the land has an icon instead */
  id?: string;
  icon?: string;
  helper?: { amount: string; plant?: string };
  title: string;
  why: string;
  /** True when it follows from the beat above it */
  follows?: boolean;
  tone: 'good' | 'bad' | 'plain';
}

export interface History { snapshots: Snapshot[]; beats: Beat[] }

/** Who did the work, in the story */
const HELPERS: Record<keyof typeof HELPERS_DID, string> = { nursery: 'Your nursery at work', crew: 'Your volunteers at work', mow_plan: 'The yearly mowing' };

function snapshotOf(board: Board, state: GameState, events: string[]): Snapshot {
  const flow = forecastWater(board, state);
  return {
    turn: state.turn,
    ...(state.settlement && { settlement: state.settlement }),
    water: flow && state.store ? { level: state.store.stored, limit: flow.limit, sky: flow.sky, events }
      : state.water === undefined ? undefined : { level: state.water, events },
    count: Object.fromEntries(state.patch.map(id => [id, countOf(board, state, id)])),
  };
}

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function arrival(board: Board, before: GameState, id: string): Pick<Beat, 'title' | 'why'> {
  const lets = unlockedBy(board, before, id).map(other => nameOf(board, other));
  const [link, ...more] = linksOf(board, before.patch, id);
  const joined = link ? `${linkWords(board, link, id)}${more.length > 0 ? `, and ${more.length} more link${more.length === 1 ? '' : 's'}` : ''}` : null;
  return {
    title: `${nameOf(board, id)} ${board.needs.has(id) ? 'moves in' : 'is planted'}`,
    why: joined ?? (lets.length > 0 ? `Now ${lets.slice(0, 2).join(' and ')} could live here` : 'Nothing here uses it yet'),
  };
}

/** Replays a game and keeps what each turn looked like, and what happened between species. */
export function historyOf(board: Board, moves: Move[]): History {
  let state = startGame(board);
  let events: string[] = [];
  const snapshots: Snapshot[] = [];
  const beats: Beat[] = [];
  for (const move of moves) {
    const before = state;
    state = play(board, before, move);
    const { turn } = before;
    if (move.type === 'add' && state.patch.includes(move.id)) beats.push({ turn, id: move.id, tone: 'good', ...arrival(board, before, move.id) });
    if (move.type in ACTIONS) {
      const id = 'id' in move && board.speciesById.has(move.id) ? move.id : undefined;
      beats.push({ turn, id, icon: ACTIONS[move.type as ActionId].icon, tone: 'plain', title: titleOf(board, move, before), why: noteOn(board, before, state, move) ?? '' });
    }
    if (move.type === 'event') beats.push({ turn, icon: '📣', tone: 'plain', title: titleOf(board, move, before), why: state.news.join(' ') });
    if (move.type !== 'end') {
      if (before.store && (before.store !== state.store || move.type === 'dam' || move.type === 'pond'
        || (move.type === 'protect' && setbackOf(board, before).setback.id === 'drought'))) events.push(titleOf(board, move, before));
      continue;
    }

    snapshots.push(snapshotOf(board, before, events));
    // End-of-turn effects first appear alongside the next species counts.
    events = [];
    if (before.store || before.water !== undefined) {
      const { strikes, setback } = setbackOf(board, before);
      if (state.store?.empty === 1) events.push('Soil empty');
      if (state.store?.leak && !before.store?.leak) events.push('Dam leaking');
      if (state.turn === strikes && setback.id === 'dry_year') events.push('Dry year began');
      if (state.turn === strikes && setback.id === 'dam_break' && setback.protect && !before.isProtected) events.push('Dam broke');
    }
    // Several things can take from one plant in a turn, so each says how much it took
    const bites = [
      ...eatenNext(board, before).map(id => ({ id, why: `Deer ate ${biteOf(board)}` })),
      ...strippedNext(board, before).map(({ id, by }) => ({ id, why: `${nameOf(board, by)} stripped ${RUNAWAY_BITE}, as nothing here hunts it` })),
      ...attackedNext(board, before).map(({ id, by, takes }) => ({ id, why: `${nameOf(board, by.species.id)} ${by.pest ? 'killed' : 'smothered'} ${takes}` })),
    ];
    for (const { id, why } of bites) {
      if (!state.patch.includes(id)) continue;
      const [was, is] = [countOf(board, before, id), countOf(board, state, id)];
      if (is < was) beats.push({ turn, id, title: `${nameOf(board, id)} ${was} → ${is}`, why, tone: 'bad' });
    }
    for (const { id, reason } of state.lost.slice(before.lost.length)) {
      const left = reason.startsWith('left: ');
      beats.push({
        turn, id, tone: 'bad', follows: left,
        title: `${nameOf(board, id)} ${left ? 'leaves' : 'is lost'}`,
        why: left ? sentence(reason.slice('left: '.length)) : `It ${reason}`,
      });
    }
    for (const [id, begins] of Object.entries(HELPERS_DID) as [keyof typeof HELPERS_DID, string][]) {
      const line = state.news.find(n => n.startsWith(begins));
      if (!line) continue;
      const text = line.slice(begins.length + 1);
      const raised = id === 'nursery' && /^(\d+) (.+)\.$/.exec(text);
      const plant = raised && before.patch.find(key => nameOf(board, key) === raised[2]);
      const helper = raised && plant ? { amount: '+' + raised[1], plant }
        : id === 'crew' ? { amount: '−1 ' + text.replace(/\.$/, '') }
        : id === 'mow_plan' ? { amount: '⅓ mown' } : undefined;
      beats.push({ turn, icon: ACTIONS[id].icon, tone: 'good', title: HELPERS[id], why: line, helper });
    }
    // Where animals come by themselves, they do so last
    for (const id of state.patch.filter(id => !before.patch.includes(id))) {
      beats.push({ turn, id, tone: 'good', ...arrival(board, { ...state, patch: state.patch.filter(p => p !== id) }, id) });
    }
    if (board.animalsCome) for (const id of youngSince(board, before, state)) {
      beats.push({ turn, id, tone: 'good', title: `${nameOf(board, id)} has young`, why: `There is enough here to raise them. Now ${countOf(board, state, id)}` });
    }
    for (const id of state.patch) {
      if (!isUnhunted(board, state.patch, id) || countOf(board, state, id) < RUNAWAY_AT) continue;
      if (before.patch.includes(id) && isUnhunted(board, before.patch, id) && countOf(board, before, id) >= RUNAWAY_AT) continue;
      beats.push({ turn, id, tone: 'bad', title: `${nameOf(board, id)} runs wild`, why: `${countOf(board, state, id)} of them, and nothing here hunts them` });
    }
  }
  snapshots.push(snapshotOf(board, state, events));
  return { snapshots, beats };
}
