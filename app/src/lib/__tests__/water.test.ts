import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn, puzzleIn } from '../decks';
import { BEAVERS_DAM, BEAVERS_RAISE_EVERY, DRAIN_COST, MIN_CHOICES, RAISE_COST, ROOM_TOO_WET, STANDS_WITH, canLive, groundNote, isAtHome, leftDry, plantsAtRisk, play, priceOf, replay, roomFor, setbackOf, standsAtNow, startGame } from '../game';
import type { GameState, Move } from '../game';
import { MARSH, MEADOW, POND, WET_MEADOW, fitAt } from '../water';

const { species, symbiosis, decks, speciesById } = buildIndexes([basePack]);
const deck = decks.find(d => d.id === 'beaver_pond')!;
const board = longGameIn(deck, species, symbiosis, 'a', 22)!;
const LILY = 'plant_fragrant-water-lily';
const MILKWEED = 'plant_common-milkweed';
const BEAVER = 'mammal_beaver';

/** No deer, plenty of effort, and these species as well */
function withThese(more: string[], beavers = 0): GameState {
  const start = startGame(board);
  const patch = [...new Set([...board.start, 'plant_black-willow', ...more, ...(beavers ? [BEAVER] : [])])];
  return {
    ...start, patch, herd: 0, effort: 60, deck: start.deck.filter(id => !patch.includes(id)), row: start.row.filter(id => !patch.includes(id)),
    count: { ...Object.fromEntries(patch.map(id => [id, 10])), ...(beavers && { [BEAVER]: beavers }) },
  };
}
const end = (state: GameState) => play(board, state, { type: 'end' });
/** Ends turns until the first setback has struck. No deer, no invaders */
function untilBreak(state: GameState): GameState {
  while (state.turn < board.setbackStrikes) state = end({ ...state, herd: 0, cover: {} });
  return state;
}

describe('the ground', () => {
  it('suits each species by its own data', () => {
    const fits = (id: string) => [MEADOW, WET_MEADOW, MARSH, POND].map(w => fitAt(speciesById.get(id)!, w));
    expect(fits(LILY)).toEqual(['none', 'none', 'less', 'full']);
    expect(fits('plant_common-cattail')).toEqual(['less', 'full', 'full', 'full']);
    expect(fits(MILKWEED)).toEqual(['full', 'less', 'less', 'less']);
    expect(fits('reptile_painted-turtle')).toEqual(['none', 'full', 'full', 'full']);
    expect(fits(BEAVER)).toEqual(['full', 'full', 'full', 'full']);
  });

  it('leaves less room for what it does not suit, and says so on the card', () => {
    const state = withThese([MILKWEED]);
    expect(roomFor(board, state, MILKWEED)).toBe(ROOM_TOO_WET);
    expect(groundNote(board, state, MILKWEED)).toBe('Grows higher up the bank');
    expect(groundNote(board, { water: MARSH }, LILY)).toBe('Likes it wetter');
    expect(groundNote(board, { water: MEADOW }, LILY)).toBe('Needs more water');
    expect(canLive(board, { ...state, water: MEADOW }, LILY)).toBe(false);
  });
});

describe('a dam break', () => {
  it('takes most of the water, and the life of the pond with it', () => {
    const state = withThese([LILY]);
    expect(state.water).toBe(POND);
    const { setback } = setbackOf(board, state);
    expect(plantsAtRisk(board, state.patch, setback)).toEqual(leftDry(board, state, WET_MEADOW));
    const after = untilBreak(state);
    expect(after.water).toBe(WET_MEADOW);
    expect(after.patch).not.toContain(LILY);
    expect(after.news.join(' ')).toContain('The dam gave way. Your pond is now a wet meadow.');
    // It can come back with the water
    expect(after.deck.concat(after.row)).toContain(LILY);
  });

  it('does no harm once the dam is mended', () => {
    const after = untilBreak(play(board, withThese([LILY]), { type: 'protect' }));
    expect(after.water).toBe(POND);
    expect(after.patch).toContain(LILY);
  });

  it('is up to the beavers where enough of them live', () => {
    const state = withThese([LILY], BEAVERS_DAM);
    expect(plantsAtRisk(board, state.patch, setbackOf(board, state).setback)).toEqual([]);
    for (const type of ['protect', 'dam', 'drain'] as const) expect(priceOf(board, state, { type })).toBeNull();
    // One is enough to mend it, and with none it is up to the player
    const one = withThese([LILY], 1);
    expect(plantsAtRisk(board, one.patch, setbackOf(board, one).setback)).toEqual([]);
    expect(priceOf(board, withThese([LILY]), { type: 'protect' })).not.toBeNull();
    // They raise the water again, a step at a time
    // Trees enough to feed them all
    const fed = withThese(['plant_silver-maple', 'plant_river-birch'], BEAVERS_DAM);
    let low: GameState = { ...fed, water: MEADOW, patch: fed.patch.filter(id => id !== LILY) };
    for (let i = 0; i < BEAVERS_RAISE_EVERY; i++) low = end({ ...low, herd: 0, cover: {} });
    expect(low.water).toBe(WET_MEADOW);
  });
});

describe('the player and the water', () => {
  it('lets it out a step at a time, then has meadow plants at home', () => {
    let state = play(board, withThese([LILY, MILKWEED]), { type: 'drain' });
    expect(state.effort).toBe(60 - DRAIN_COST);
    expect(state.water).toBe(MARSH);
    expect(state.patch).toContain(LILY);
    state = play(board, state, { type: 'drain' });
    expect(state.patch).not.toContain(LILY);
    state = play(board, state, { type: 'drain' });
    expect(state.water).toBe(MEADOW);
    expect(isAtHome(board, state, MILKWEED)).toBe(true);
    expect(priceOf(board, state, { type: 'drain' })).toBeNull();
    const back = play(board, state, { type: 'dam' });
    expect(back.water).toBe(WET_MEADOW);
    expect(back.effort).toBe(state.effort - RAISE_COST);
  });

  it('could end the first chapter on either land, before chapters had goals', () => {
    const board = longGameIn(deck, species, symbiosis, 'water', 6)!;
    for (const water of [MEADOW, POND]) {
      const canStay = [...board.start, ...board.deck].filter(id => fitAt(speciesById.get(id)!, water) !== 'none').length;
      expect(standsAtNow(board, { water })).toBe(Math.ceil(canStay * STANDS_WITH));
      expect(canStay).toBeGreaterThan(55);
    }
  });

  it('always has something to add after a break', () => {
    const { row, patch, water, long, cover } = untilBreak(withThese([LILY]));
    const state = { ...startGame(board), row, patch, water, long, cover };
    expect(row.filter(id => canLive(board, state, id)).length).toBeGreaterThanOrEqual(MIN_CHOICES);
  });
});

describe('the game behind a dam', () => {
  it('starts as a pond, with beavers near the top of the pile', () => {
    for (const day of ['2027-03-01', '2027-03-04', '2027-03-07']) {
      const { board: daily, goal } = puzzleIn(deck, species, symbiosis, day)!;
      expect(startGame(daily).water).toBe(POND);
      expect(daily.start.every(id => fitAt(speciesById.get(id)!, POND) !== 'none')).toBe(true);
      expect(daily.deck.indexOf(BEAVER)).toBeLessThan(15);
      expect(goal.best).toBeGreaterThan(70);
    }
  }, 30000);

  it('begins a long game with the dam break', () => {
    for (const seed of ['a', 'b', 'c', 'd']) expect(longGameIn(deck, species, symbiosis, seed)!.setbacks!.map(s => s.id)).toEqual(['dam_break', 'blight', 'dry_year']);
  });

  it('can be played again from its moves', () => {
    const moves: Move[] = [{ type: 'drain' }, { type: 'end' }, { type: 'end' }, { type: 'drain' }, { type: 'end' }];
    let state = startGame(board);
    for (const move of moves) state = play(board, state, move);
    expect(state.water).toBe(WET_MEADOW);
    expect(replay(board, moves)).toEqual(state);
  });

  it('leaves the other places as they were', () => {
    for (const other of decks.filter(d => d !== deck)) {
      const state = startGame(longGameIn(other, species, symbiosis, 'a')!);
      expect(state).not.toHaveProperty('water');
    }
  });
});
