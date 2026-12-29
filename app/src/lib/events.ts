import { EVENT_IDS } from '../../../pack-tools/lib/campaign-events';
import type { EventId } from '../../../pack-tools/lib/campaign-events';
import { countOf, isPlant, mostOf, nameOf } from './ground';
import { capacityOf } from './herd';
import { setbackOf } from './trouble';
import type { Board, GameState } from './board';

/*
 * What happened in a patch while the player was elsewhere, in a campaign. The patch stays as it was left, and
 * the event is what is new. Only a campaign makes these moves: no button offers them.
 */

const HUNT_DAY_TAKES = 3;
const SEEDLINGS = 4;
const VOLUNTEERS_LEAVE = 8;
const WATER_WAITS = 6;
const DEER_COME = 2;

export const isEvent = (id: string): id is EventId => (EVENT_IDS as readonly string[]).includes(id);

/** What it does, for the player to choose by */
export function eventEffect(id: EventId): string {
  switch (id) {
    case 'volunteers': return `The invasive plants there are pulled out and won’t grow back, and you get ${VOLUNTEERS_LEAVE} effort.`;
    case 'hunters': return `${HUNT_DAY_TAKES} fewer deer.`;
    case 'seedlings': return `${SEEDLINGS} more of every kind of plant, where there is room.`;
    case 'slow_water': return `The next setback comes ${WATER_WAITS} turns later.`;
    case 'crew': return 'Trained volunteers pull out one invasive plant every turn, for good.';
    case 'deer_came': return `${DEER_COME} more deer.`;
    case 'weeds_came': return 'An invasive plant has moved in.';
  }
}

export function playEvent(board: Board, state: GameState, id: EventId): GameState {
  const long = state.long!;
  const weeds = board.invaders.filter(i => !i.pest);
  switch (id) {
    case 'volunteers': {
      const cover = Object.fromEntries(Object.entries(state.cover).filter(([w]) => !weeds.some(i => i.species.id === w)));
      return { ...state, cover, regrowing: {}, effort: state.effort + VOLUNTEERS_LEAVE, news: ['Volunteers pulled out every invasive plant.'] };
    }
    case 'hunters': return { ...state, herd: Math.max(0, state.herd - HUNT_DAY_TAKES), news: ['Hunters took deer here.'] };
    case 'seedlings': {
      const grown = state.patch.filter(p => isPlant(board.speciesById.get(p)!)).map(p => [p, Math.max(countOf(board, state, p), Math.min(mostOf(board, state, p), countOf(board, state, p) + SEEDLINGS))]);
      return { ...state, count: { ...state.count, ...Object.fromEntries(grown) }, news: ['Seedlings were planted among your plants.'] };
    }
    case 'slow_water': return { ...state, long: { ...long, strikes: long.strikes + WATER_WAITS }, news: [`${setbackOf(board, state).setback.name} will come later.`] };
    case 'crew': return { ...state, long: { ...long, hasCrew: true }, news: ['Trained volunteers look after the weeds here now.'] };
    case 'deer_came': return { ...state, herd: Math.min(capacityOf(board), state.herd + DEER_COME), news: ['Deer moved in from next door.'] };
    case 'weeds_came': {
      const weed = weeds.find(i => !state.cover[i.species.id]);
      return weed ? { ...state, cover: { ...state.cover, [weed.species.id]: 1 }, news: [`${nameOf(board, weed.species.id)} moved in.`] } : state;
    }
  }
}
