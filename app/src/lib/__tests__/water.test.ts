import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn, puzzleIn } from '../decks';
import { play, replay, startGame } from '../game';
import { groundNote } from '../ground';
import { canLive, unmetNeeds } from '../needs';
import { ROOM_TOO_WET } from '../numbers';
import { roomFor } from '../population';
import { priceOf } from '../prices';
import type { GameState, Move } from '../board';
import { MARSH, MEADOW, POND, WET_MEADOW, fitAt } from '../water';

const { species, symbiosis, decks, speciesById } = buildIndexes([basePack]);
const deck = decks.find(d => d.id === 'beaver_pond')!;
const board = longGameIn(deck, species, symbiosis, 'a')!;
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
    expect(state.store).toBeDefined();
    expect(replay(board, moves)).toEqual(state);
  });

  it('leaves the other places as they were', () => {
    for (const other of decks.filter(d => d !== deck)) {
      const state = startGame(longGameIn(other, species, symbiosis, 'a')!);
      expect(state).not.toHaveProperty('water');
    }
  });
});

it('pond life is never a fish, was never a card before, and can find food', () => {
  for (const d of decks) {
    const board = longGameIn(d, species, symbiosis, 'pond')!;
    const dealt = [...board.start, ...board.deck, ...board.chapters!.flatMap(c => c.brings)];
    for (const id of board.pondLife!) {
      expect(board.speciesById.get(id)!.form).not.toBe('fish');
      expect(dealt).not.toContain(id);
      expect(unmetNeeds(board, [...dealt, ...board.pondLife!], id)).toEqual([]);
    }
    // A button that does nothing would cost the player dearly
    if (board.pondLife!.length === 0) {
      const state = startGame(board);
      expect(priceOf(board, { ...state, long: { ...state.long!, stood: 1, wentOn: true } }, { type: 'pond' })).toBeNull();
    }
  }
});
