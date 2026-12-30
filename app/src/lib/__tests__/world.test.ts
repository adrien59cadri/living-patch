import { beforeEach, describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { shortCodeIn, shortLogOf } from '../debugLog';
import { longGameIn, wildGameIn } from '../decks';
import { comersOf } from '../arrivals';
import { play, startGame } from '../game';
import { countOf } from '../ground';
import { nearbyOf } from '../needs';
import { LADDER_COST, OPEN_COST, SHARE_COST, STOCK_PLANTS } from '../numbers';
import { canDo, costOf, priceOf } from '../prices';
import type { GameState, Move } from '../board';
import { builtLadders, madeCorridors, openedStreams, playedPlaces, readLearned, readLong, restartWorld, saveLearned, saveLong } from '../gameStorage';
import { MOST_STOCK, crossers, helpFrom, pathsNow, withRiver } from '../patches';

const { species, symbiosis, decks, paths, speciesById } = buildIndexes([basePack]);
const deckOf = (id: string) => decks.find(d => d.id === id)!;
const [pennypack, wood, tinicum] = ['pennypack', 'backyard_wood', 'tinicum'].map(deckOf);
const board = wildGameIn(pennypack, species, symbiosis, 'a', 25)!;
/** The Pennypack patch in chapter 3, with a nursery and much of every plant */
const grown = (): GameState => {
  const start = startGame(board);
  const plants = [...board.speciesById.keys()].filter(id => id.startsWith('plant_') && !board.speciesById.get(id)!.status).slice(0, 40);
  return { ...start, effort: 200, patch: plants, count: Object.fromEntries(plants.map(id => [id, 8])), long: { ...start.long!, chapter: 3, wentOn: true, hasNursery: true, lastHelp: 0 } };
};
/** What games saved before December 2026 kept, from when a stream to the wood could be opened */
const river = { place: '', name: '', species: [], seeds: [], brought: ['fish_american-eel', 'fish_creek-chub'] };

describe('a shared nursery', () => {
  it('needs a nursery, costs effort once, and does not count as help for this patch', () => {
    expect(priceOf(board, { ...grown(), long: { ...grown().long!, hasNursery: false } }, { type: 'share' })).toBeNull();
    const shared = play(board, grown(), { type: 'share' });
    expect(shared.effort).toBe(200 - SHARE_COST);
    expect(shared.long!.lastHelp).toBe(0);
    expect(priceOf(board, shared, { type: 'share' })).toBeNull();
  });

  it('raises plants that thrive there and can live in the next place, for free and many at once', () => {
    const patch = (state: GameState) => ({ deck: pennypack, board, state });
    expect(helpFrom(patch(grown()), wood, ['air'])?.stock).toBeUndefined();
    const help = helpFrom(patch(play(board, grown(), { type: 'share' })), wood, ['air'])!;
    expect(help.stock).toHaveLength(MOST_STOCK);
    for (const build of [longGameIn(wood, species, symbiosis, 'c', undefined, help)!, wildGameIn(wood, species, symbiosis, 'c', undefined, help)!]) {
      expect(build.stock!.length).toBeGreaterThan(0);
      const start = startGame(build);
      const id = start.row.find(i => build.stock!.includes(i))!;
      expect(id, 'one is on offer from the start').toBeDefined();
      expect(costOf(build, start, id).total).toBe(0);
      expect(countOf(build, play(build, start, { type: 'add', id }), id)).toBe(STOCK_PLANTS);
    }
  });
});

describe('opening a blocked stream', () => {
  beforeEach(() => localStorage.clear());

  it('can be done from the place at its other end, once for each place', () => {
    expect(board.opens!.map(o => o.to).sort()).toEqual(['backyard_wood', 'tinicum']);
    expect(wildGameIn(tinicum, species, symbiosis, 'a', 25)!.opens).toBeUndefined();
    expect(priceOf(board, startGame(board), { type: 'open', id: 'tinicum' })).toBeNull();
    const open = play(board, grown(), { type: 'open', id: 'tinicum' });
    expect(open.effort).toBe(200 - OPEN_COST);
    expect(canDo(board, open, { type: 'open', id: 'tinicum' })).toBe(false);
    expect(canDo(board, open, { type: 'open', id: 'backyard_wood' })).toBe(true);
  });

  it('brings no fish to the wood in new games, and still replays old ones that opened its stream', () => {
    expect(board.opens!.filter(o => !o.isRetired).map(o => o.to)).toEqual(['tinicum']);
    expect(withRiver(undefined, 'backyard_wood', paths, ['backyard_wood'], ['backyard_wood'])).toBeUndefined();
  });

  it('brings fish that no card would, in both kinds of long game', () => {
    for (const id of river.brought!) expect(wood.species).not.toContain(id);
    for (const seed of ['a', 'b', 'c', 'd']) {
      for (const next of [longGameIn(wood, species, symbiosis, seed, undefined, river)!, wildGameIn(wood, species, symbiosis, seed, undefined, river)!]) {
        expect([...next.comers!].sort()).toEqual([...river.brought!].sort());
        expect(next.deck.filter(id => river.brought!.includes(id))).toEqual([]);
        // Something each of them eats was dealt, so they can come one day
        for (const id of next.comers!) for (const need of next.needs.get(id)!) expect(need.providers.length, id).toBeGreaterThan(0);
        const start = startGame(next);
        expect(comersOf(next, start).ready.length + comersOf(next, start).waiting.length).toBe(river.brought!.length);
        expect(nearbyOf(next, start).some(id => river.brought!.includes(id))).toBe(false);
      }
    }
  });

  it('brings eels to the marsh, where nobody has recorded one', () => {
    const help = withRiver(undefined, 'tinicum', paths, ['tinicum']);
    for (const seed of ['a', 'b', 'c', 'd']) expect(wildGameIn(tinicum, species, symbiosis, seed, undefined, help)!.comers).toEqual(['fish_american-eel']);
  });

  it('lets life of the stream cross that could not before', () => {
    const between = (opened: string[]) => crossers(pennypack, tinicum, pathsNow(paths, opened).find(p => p.opens?.to === 'tinicum')!.by, species).map(s => s.id);
    expect(between([])).not.toContain('fish_pumpkinseed');
    expect(between(['tinicum'])).toContain('fish_pumpkinseed');
    for (const { opens } of paths) for (const id of opens?.brings ?? []) expect(speciesById.get(id)!.arrives?.by).toBe('stream');
  });

  it('stays open when the game is replaced, closes when undone, and is blocked again on a fresh map', () => {
    const moves: Move[] = [{ type: 'open', id: 'tinicum' }];
    saveLong('pennypack/wild', { rules: 24, seed: 'a', moves });
    expect(openedStreams()).toEqual(['tinicum']);
    saveLong('pennypack/wild', { rules: 24, seed: 'a', moves: [] });
    expect(openedStreams()).toEqual([]);
    saveLong('pennypack/wild', { rules: 24, seed: 'a', moves });
    saveLong('pennypack/wild', { rules: 24, seed: 'b', moves: [] });
    expect(openedStreams()).toEqual(['tinicum']);
    restartWorld();
    expect(openedStreams()).toEqual([]);
  });

  it('can have a ladder first: cheaper, for a few kinds, and the way stays blocked for the rest', () => {
    const ladder: Move = { type: 'ladder', id: 'tinicum' };
    expect(priceOf(board, startGame(board), ladder)).toBeNull();
    const built = play(board, grown(), ladder);
    expect(built.effort).toBe(200 - LADDER_COST);
    expect(canDo(board, built, ladder)).toBe(false);
    // Taking the dams out later costs what it always did, and leaves nothing to build a ladder for
    const open = play(board, built, { type: 'open', id: 'tinicum' });
    expect(open.effort).toBe(200 - LADDER_COST - OPEN_COST);
    expect(canDo(board, play(board, grown(), { type: 'open', id: 'tinicum' }), ladder)).toBe(false);
    const broughtWith = (opened: string[], ladders: string[]) => withRiver(undefined, 'tinicum', paths, opened, ladders)?.brought;
    expect(broughtWith([], [])).toBeUndefined();
    expect(broughtWith([], ['tinicum'])).toEqual(['fish_american-eel']);
    expect(broughtWith(['tinicum'], ['tinicum'])).toEqual(['fish_american-eel']);
    saveLong('pennypack/wild', { rules: 24, seed: 'a', moves: [ladder] });
    expect([openedStreams(), builtLadders()]).toEqual([[], ['tinicum']]);
    saveLong('pennypack/wild', { rules: 24, seed: 'b', moves: [] });
    expect(builtLadders()).toEqual(['tinicum']);
    restartWorld();
    expect(builtLadders()).toEqual([]);
  });

  it('is kept in the short code', () => {
    const help = { ...river!, stock: ['plant_white-oak'] };
    const next = longGameIn(wood, species, symbiosis, 'a', undefined, help)!;
    const code = { place: 'backyard_wood', mode: 'long' as const, seed: 'a', rules: next.rules!, help, moves: [{ type: 'end' }] as Move[] };
    const end = play(next, startGame(next), { type: 'end' });
    expect(shortCodeIn(shortLogOf(next, end, code), () => next)).toEqual(code);
  });
});

describe('Darby Creek in new games', () => {
  beforeEach(() => localStorage.clear());

  it('keeps the bird route but offers only the local barrier, without a ladder or fish crossing', () => {
    const creek = wildGameIn(pennypack, species, symbiosis, 'a', 26)!;
    const marsh = wildGameIn(tinicum, species, symbiosis, 'a', 26)!;
    const id = 'tinicum|darby_mill_dams';
    const state = { ...startGame(marsh), effort: 200, long: { ...startGame(marsh).long!, chapter: 2 } };
    expect(creek.opens?.find(o => o.to === 'tinicum')?.isRetired).toBe(true);
    expect(priceOf(creek, grown(), { type: 'open', id: 'tinicum' })).toBeNull();
    expect(priceOf(creek, grown(), { type: 'ladder', id: 'tinicum' })).toBeNull();
    expect(marsh.opens?.filter(o => !o.isRetired).map(o => o.to)).toEqual([id]);
    expect(priceOf(marsh, state, { type: 'open', id })).toBe(OPEN_COST);
    expect(priceOf(marsh, state, { type: 'ladder', id })).toBeNull();
    expect(play(marsh, state, { type: 'open', id }).long?.opened).toContain(id);
    expect(longGameIn(tinicum, species, symbiosis, 'a', 26)?.opens).toBeUndefined();
    const path = pathsNow(paths, [id]).find(p => p.between.includes('tinicum') && p.between.includes('pennypack'))!;
    expect(path.by).toEqual(['air', 'birds']);
    expect(withRiver(undefined, 'tinicum', paths, [id])).toBeUndefined();
  });
});

describe('regional resets', () => {
  beforeEach(() => localStorage.clear());

  it('resets local lessons without clearing another region or its connections', () => {
    localStorage.setItem('living-patch-game-world-v1', JSON.stringify({
      'learned:northeast_pa': ['fish'], 'learned:france': ['fish'], opened: ['tinicum', 'elorn'], ladders: ['backyard_wood', 'elorn'],
      played: ['meadow', 'elorn'], corridors: ['meadow|pennypack', 'elorn|other'],
    }));
    const game = { rules: 24, seed: 'long-keep', moves: [{ type: 'end' } as Move] };
    saveLong('elorn/wild', game);
    saveLong('meadow/wild', game);
    expect(readLearned('northeast_pa')).toEqual(['fish']);
    saveLearned('northeast_pa', ['seed']);
    expect(readLearned('france')).toEqual(['fish']);
    restartWorld({ region: 'northeast_pa', places: decks.map(d => d.id) });
    expect(readLong('elorn/wild')).toEqual(game);
    expect(readLong('meadow/wild')).toBeNull();
    expect(readLearned('northeast_pa')).toEqual([]);
    expect(readLearned('france')).toEqual(['fish']);
    expect(openedStreams()).toEqual(['elorn']);
    expect(builtLadders()).toEqual(['elorn']);
    expect(playedPlaces()).toEqual(['elorn']);
    expect(madeCorridors()).toEqual(['elorn|other']);
    restartWorld();
    expect(readLearned('france')).toEqual([]);
    expect(readLong('elorn/wild')).toBeNull();
    expect(madeCorridors()).toEqual([]);
  });

  it('leaves a standalone game playable without restoring old connections on replacement', () => {
    const game = { rules: 24, seed: 'long-map', moves: [{ type: 'open', id: 'tinicum' } as Move] };
    saveLong('pennypack', game);
    restartWorld({ region: 'northeast_pa', places: decks.map(d => d.id) });
    expect(readLong('pennypack')).toEqual(game);
    expect(openedStreams()).toEqual([]);
    saveLong('pennypack', { ...game, moves: [...game.moves, { type: 'ladder', id: 'backyard_wood' }] });
    saveLong('pennypack', { rules: 24, seed: 'long-another', moves: [] });
    expect(openedStreams()).toEqual([]);
    expect(builtLadders()).toEqual([]);
  });
});
