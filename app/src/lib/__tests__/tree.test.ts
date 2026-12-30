import { beforeEach, describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { shortCodeIn, shortLogOf } from '../debugLog';
import { longGameIn, wildGameIn } from '../decks';
import { comersOf } from '../arrivals';
import { play, startGame } from '../game';
import { wayOf } from '../ground';
import { CORRIDOR_COST } from '../numbers';
import { canDo, priceOf } from '../prices';
import type { GameState, Move } from '../board';
import { restartWorld, corridorOf, madeCorridors, openedStreams, readLearned, readLong, restartLong, saveLearned, saveLong } from '../gameStorage';
import { MOST_COMING, MOST_WALKING, connectedTo, crossers, helpFrom, pathsNow } from '../patches';
import { TREE, learnedIn, stillToLearn } from '../tree';

const { species, symbiosis, decks, paths, speciesById } = buildIndexes([basePack]);
const deckOf = (id: string) => decks.find(d => d.id === id)!;
const [pennypack, meadow, wood, tinicum] = ['pennypack', 'meadow', 'backyard_wood', 'tinicum'].map(deckOf);
const board = wildGameIn(pennypack, species, symbiosis, 'a', 25)!;
const walks = (id: string) => wayOf(speciesById.get(id)!) === 'land';
/** The Pennypack patch in chapter 2, in which everything of the deck that is dealt thrives */
const rich = (): GameState => {
  const start = startGame(board);
  const all = pennypack.species.filter(id => board.speciesById.has(id) && !board.speciesById.get(id)!.status);
  return { ...start, effort: 200, patch: all, count: Object.fromEntries(all.map(id => [id, 8])), long: { ...start.long!, chapter: 2, wentOn: true, lastHelp: 0 } };
};
const waysTo = (id: string, corridors: string[]) => connectedTo('pennypack', pathsNow(paths, [], corridors), decks).find(c => c.deck.id === id)!.by;

describe('a wildlife corridor', () => {
  beforeEach(() => localStorage.clear());

  it('can be made from either side, once, from chapter 2 on, and is not help for this patch', () => {
    const move: Move = { type: 'corridor', id: 'meadow' };
    expect(board.roads!.map(r => r.to)).not.toContain('tinicum');
    expect(wildGameIn(tinicum, species, symbiosis, 'a')!.roads).toBeUndefined();
    expect(wildGameIn(meadow, species, symbiosis, 'a')!.roads!.map(r => r.to)).toContain('pennypack');
    expect(priceOf(board, startGame(board), move)).toBeNull();
    const joined = play(board, rich(), move);
    expect(joined.effort).toBe(200 - CORRIDOR_COST);
    expect(joined.long!.lastHelp).toBe(0);
    expect(canDo(board, joined, move)).toBe(false);
  });

  it('lets animals on foot come to new games, on top of those that fly', () => {
    const patch = { deck: pennypack, board, state: rich() };
    const before = helpFrom(patch, wood, waysTo('backyard_wood', []))!;
    const after = helpFrom(patch, wood, waysTo('backyard_wood', [corridorOf('backyard_wood', 'pennypack')]))!;
    expect(before.species.filter(walks)).toEqual([]);
    expect(after.species.filter(walks)).toHaveLength(MOST_WALKING);
    expect(after.species.filter(id => !walks(id))).toEqual(before.species);
    expect(before.species.length).toBeLessThanOrEqual(MOST_COMING);
    for (const seed of ['a', 'b', 'c']) {
      for (const next of [longGameIn(wood, species, symbiosis, seed, undefined, after)!, wildGameIn(wood, species, symbiosis, seed, undefined, after)!]) {
        const { ready, waiting } = comersOf(next, startGame(next));
        // Those that live there from the start need not come
        for (const id of after.species.filter(walks)) if (next.speciesById.has(id) && !next.start.includes(id) && next.comers!.includes(id)) expect([...ready, ...waiting]).toContain(id);
        expect(next.comers!.some(walks)).toBe(true);
      }
    }
  });

  it('joins only the two places it was made between, and each animal has a source', () => {
    const now = pathsNow(paths, [], [corridorOf('pennypack', 'meadow')]);
    expect(now.filter(p => p.by.includes('land')).map(p => corridorOf(...p.between))).toEqual([corridorOf('meadow', 'pennypack')]);
    for (const { between: [a, b], road } of paths) {
      const walkers = crossers(deckOf(a), deckOf(b), ['land'], species);
      if (road) expect(walkers.length).toBeGreaterThan(3);
      for (const s of walkers) expect(s.arrives!.url).toMatch(/^https/);
    }
  });

  it('stays when the game is replaced, goes when undone, and is gone on a fresh map', () => {
    const moves: Move[] = [{ type: 'corridor', id: 'pennypack' }];
    saveLong('meadow/wild', { rules: 24, seed: 'a', moves });
    expect(madeCorridors()).toEqual(['meadow|pennypack']);
    saveLong('meadow/wild', { rules: 24, seed: 'a', moves: [] });
    expect(madeCorridors()).toEqual([]);
    saveLong('meadow/wild', { rules: 24, seed: 'a', moves: [...moves, { type: 'open', id: 'tinicum' }] });
    saveLong('meadow/wild', { rules: 24, seed: 'b', moves: [] });
    expect(madeCorridors()).toEqual(['meadow|pennypack']);
    expect(openedStreams()).toEqual(['tinicum']);
    restartWorld();
    expect(madeCorridors()).toEqual([]);
  });

  it('stays when the game is restarted, which keeps the deal, the rules and the help', () => {
    const game = { seed: 'a', rules: 24, help: { place: 'meadow', name: 'Meadow', species: [], seeds: ['plant_white-oak'] } };
    saveLong('pennypack/wild', { ...game, moves: [{ type: 'corridor', id: 'meadow' }, { type: 'end' }] });
    restartLong('pennypack/wild');
    expect(readLong('pennypack/wild')).toEqual({ ...game, moves: [] });
    expect(madeCorridors()).toEqual(['meadow|pennypack']);
  });

  it('is kept in the short code', () => {
    const code = { place: 'pennypack', mode: 'wild' as const, seed: 'a', rules: board.rules!, moves: [{ type: 'corridor', id: 'backyard_wood' }] as Move[] };
    expect(shortCodeIn(shortLogOf(board, startGame(board), code), () => board)).toEqual(code);
  });
});

describe('the tree', () => {
  beforeEach(() => localStorage.clear());

  it('asks to do something in a patch first, and nothing is learned at the start of any game', () => {
    for (const deck of decks) for (const seed of ['a', 'b', 'c']) for (const b of [longGameIn(deck, species, symbiosis, seed)!, wildGameIn(deck, species, symbiosis, seed)!]) expect(learnedIn(b, startGame(b)), deck.id).toEqual([]);
    for (const { move } of TREE) expect(stillToLearn(move, []).length).toBeGreaterThan(0);
    const state = rich();
    expect(learnedIn(board, state)).toContain('walkers');
    expect(stillToLearn('corridor', learnedIn(board, state))).toEqual([]);
    expect(stillToLearn('share', ['nursery'])).toEqual(['seed']);
  });

  it('leaves the rules alone, so a stream that was opened before there was a tree still plays back', () => {
    const state = { ...rich(), patch: ['plant_white-oak'], count: { 'plant_white-oak': 8 } };
    expect(stillToLearn('open', learnedIn(board, state))).toEqual(['fish']);
    expect(canDo(board, state, { type: 'open', id: 'tinicum' })).toBe(true);
  });

  it('keeps what was learned, also next to an opened stream, until the map is started over', () => {
    saveLearned('northeast_pa', ['seed']);
    saveLong('pennypack/wild', { rules: 24, seed: 'a', moves: [{ type: 'open', id: 'tinicum' }] });
    saveLong('pennypack/wild', { rules: 24, seed: 'b', moves: [] });
    saveLearned('northeast_pa', ['fish', 'seed']);
    expect(readLearned('northeast_pa')).toEqual(['seed', 'fish']);
    expect(openedStreams()).toEqual(['tinicum']);
    restartWorld();
    expect(readLearned('northeast_pa')).toEqual([]);
  });
});
