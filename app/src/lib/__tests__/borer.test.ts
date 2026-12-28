import { describe, expect, it } from 'vitest';
import { longGameIn } from '../decks';
import { play, startGame, type Board, type GameState } from '../game';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const pennypack = decks.find(d => d.id === 'pennypack')!;
const BORER = 'insect_emerald-ash-borer';
const ASH = 'plant_white-ash';

/** The turns at whose end the borer spread, with this many kinds of its eaters here */
function spreads(board: Board, birds: number, turns: number) {
  const eaters = board.invaders.find(i => i.species.id === BORER)!.pest!.eatenBy.slice(0, birds);
  expect(eaters).toHaveLength(birds);
  const patch = [ASH, ...eaters];
  let state: GameState = { ...startGame(board), patch, count: Object.fromEntries(patch.map(id => [id, 500])), cover: { [BORER]: 1 } };
  return Array.from({ length: turns }, (_, turn) => {
    state = play(board, { ...state, turn, patch, count: { ...state.count, [ASH]: 500 }, lost: [] }, { type: 'end' });
    return state.cover[BORER] ?? 0;
  });
}
/** The first long game by the creek that has the borer */
const boardWith = (rules?: number, birds = 2) => Array.from({ length: 40 }, (_, i) => longGameIn(pennypack, species, symbiosis, `borer${i}`, rules)!)
  .find(b => (b.invaders.find(i => i.species.id === BORER)?.pest!.eatenBy.length ?? 0) >= birds)!;

describe('the emerald ash borer', () => {
  it('is slowed by birds, and never driven out', () => {
    expect(spreads(boardWith(), 1, 4)).toEqual([1, 2, 2, 3]);
    expect(spreads(boardWith(), 2, 6)).toEqual([1, 1, 2, 2, 2, 3]);
  });

  it('is still driven out by birds in games begun before', () => {
    const board = boardWith(17, 1);
    const { pest } = board.invaders.find(i => i.species.id === BORER)!;
    expect(pest).toEqual({ eatenBy: ['bird_red-bellied-woodpecker'] });
    // One kind holds it where it is
    expect(spreads(board, 1, 3)).toEqual([1, 1, 1]);
  });
});
