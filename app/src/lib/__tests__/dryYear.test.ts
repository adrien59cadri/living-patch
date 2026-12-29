import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn } from '../decks';
import { DRY_LASTS, countOf, isDry, play, setbackOf, startGame } from '../game';
import type { Board, GameState } from '../game';
import { POND } from '../water';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const pond = decks.find(d => d.id === 'beaver_pond')!;
const BEAVER = 'mammal_beaver';
const board = longGameIn(pond, species, symbiosis, 'a', 22)!;

/** A pond the turn before a dry year begins, with this many beavers */
function before(beavers: number, b: Board = board): GameState {
  const start = startGame(b);
  const land = b.deck.filter(id => !b.needs.has(id) && b.speciesById.get(id)!.wetland_rating === 'FACW').slice(0, 3);
  // With two kinds of food they are not at risk
  const foods = b.needs.get(BEAVER)![0].providers.slice(0, 2);
  const patch = [...new Set([...start.patch, ...land, ...(beavers > 0 ? [BEAVER, ...foods] : [])])];
  const strikes = b.setbackStrikes + 2 * 12;
  return {
    ...start, patch, turn: strikes - 1, herd: 0,
    count: Object.fromEntries(patch.map(id => [id, id === BEAVER ? beavers : 5])),
    long: { ...start.long!, strikes },
  };
}
const end = (s: GameState) => play(board, s, { type: 'end' });
const turns = (s: GameState, n: number) => Array.from({ length: n }).reduce<GameState>(now => end(now), s);

describe('the dry year', () => {
  it('is a third setback of the beaver pond, in long games from rules 13', () => {
    expect(board.setbacks!.map(s => s.id)).toEqual(['dam_break', 'blight', 'dry_year']);
    expect(longGameIn(pond, species, symbiosis, 'a', 12)!.setbacks!.map(s => s.id)).toEqual(['dam_break', 'blight']);
    expect(setbackOf(board, before(0)).setback.id).toBe('dry_year');
  });

  it('lets the water fall two steps, and the rain fills the pond again before the next setback', () => {
    let now = end(before(0));
    expect(isDry(now)).toBe(true);
    expect(now.water).toBe(POND);
    now = turns(now, DRY_LASTS);
    expect(now.water).toBe(POND - 2);
    now = turns(now, 4);
    expect(now.water).toBe(POND);
    expect(now.long!.dry).toBeUndefined();
  });

  it('leaves the water where enough beavers live, but plants out of the water do not grow', () => {
    const start = before(8);
    const now = end(start);
    const stays = end(now);
    const dryPlants = stays.patch.filter(id => !board.needs.has(id) && now.patch.includes(id) && board.speciesById.get(id)!.wetland_rating !== 'OBL' && board.speciesById.get(id)!.form !== 'algae');
    expect(dryPlants.length).toBeGreaterThan(0);
    for (const id of dryPlants) expect(countOf(board, stays, id), id).toBeLessThanOrEqual(countOf(board, now, id));
    expect(turns(now, DRY_LASTS).water).toBe(POND);
  });
});
