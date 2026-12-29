import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { shortCodeIn, shortLogOf } from '../debugLog';
import { longGameIn, wildGameIn } from '../decks';
import { comersOf, fromWhere } from '../arrivals';
import { play, startGame } from '../game';
import { countOf, isFinished, wayOf } from '../ground';
import { MOST_SEEDS } from '../numbers';
import { canDo } from '../prices';
import type { GameState, Help, Move } from '../board';
import { restartWorld, readLong, readLongBest, saveLong, saveLongBest, startedLong } from '../gameStorage';
import { MOST_COMING, MOST_COMING_WILD, MOST_STOCK, connectedTo, crossers, helpFrom, helpFromAll, nextDoor, patchOf } from '../patches';
import { giversOf } from '../givers';
import finished from '../../../e2e/finished-game.json';

const { species, symbiosis, decks, paths, speciesById } = buildIndexes([basePack]);
const deckOf = (id: string) => decks.find(d => d.id === id)!;
const pond = deckOf('beaver_pond');
const creek = deckOf('pennypack');
const WAYS_THERE = connectedTo('beaver_pond', paths, decks).find(c => c.deck.id === 'pennypack')!.by;
const FLYER = 'butterfly_monarch-butterfly';

/** A patch in its second chapter in which everything of the deck thrives */
function richPatch(deck = pond) {
  const board = wildGameIn(deck, species, symbiosis, 'a')!;
  const start = startGame(board);
  const patch = [...new Set([...start.patch, ...board.deck, ...(board.comers ?? [])])];
  const state: GameState = { ...start, patch, row: [], deck: [], effort: 99, count: Object.fromEntries(patch.map(id => [id, 12])), long: { ...start.long!, chapter: 2, wentOn: true } };
  return { deck, board, state };
}

describe('patches that help each other', () => {
  it('are linked both ways', () => {
    expect(connectedTo('pennypack', paths, decks).map(c => c.deck.id)).toEqual(expect.arrayContaining(['beaver_pond', 'tinicum']));
    expect(connectedTo('tinicum', paths, decks).map(c => c.deck.id)).toContain('pennypack');
  });

  it('only send what thrives, lives there too and has a way to go, from the second chapter on', () => {
    const rich = richPatch();
    const help = helpFrom(rich, creek, WAYS_THERE)!;
    expect(help.species.length).toBe(MOST_COMING);
    for (const id of help.species) {
      expect(creek.species).toContain(id);
      expect(WAYS_THERE).toContain(wayOf(speciesById.get(id)!));
    }
    const early = { ...rich, state: { ...rich.state, long: { ...rich.state.long!, chapter: 1 } } };
    expect(helpFrom(early, creek, WAYS_THERE)).toBeNull();
    const poor = { ...rich, state: { ...rich.state, count: Object.fromEntries(rich.state.patch.map(id => [id, 3])) } };
    expect(helpFrom(poor, creek, WAYS_THERE)).toBeNull();
  });

  it('give seed of plants there are plenty of, a few kinds only', () => {
    const { board, state } = richPatch();
    const plants = state.patch.filter(id => !board.needs.has(id));
    let now = state;
    for (const id of plants.slice(0, MOST_SEEDS)) now = play(board, now, { type: 'seed', id });
    expect(now.long!.seeds).toEqual(plants.slice(0, MOST_SEEDS));
    expect(canDo(board, now, { type: 'seed', id: plants[MOST_SEEDS] })).toBe(false);
    expect(canDo(board, state, { type: 'seed', id: state.patch.find(id => board.needs.has(id))! })).toBe(false);
    expect(canDo(board, { ...state, long: { ...state.long!, chapter: 1 } }, { type: 'seed', id: plants[0] })).toBe(false);
  });
});

describe('a game next to another patch', () => {
  const help: Help = { place: 'beaver_pond', name: 'Beaver pond', species: [FLYER, 'bird_american-goldfinch', 'bird_red-tailed-hawk'].filter(id => speciesById.has(id)), seeds: ['plant_common-milkweed'] };
  const seeds = ['a', 'b', 'c', 'd', 'e', 'f'];

  it('starts with its seed, and has what comes over outside the cards', () => {
    let grown = 0;
    let coming = 0;
    for (const seed of seeds) {
      const board = longGameIn(creek, species, symbiosis, seed, undefined, help)!;
      const cards = [...board.deck, ...board.chapters!.flatMap(c => c.brings)];
      const start = startGame(board);
      for (const id of board.seeds!) {
        grown++;
        expect(start.patch).toContain(id);
      }
      for (const id of board.comers ?? []) {
        coming++;
        expect(cards).not.toContain(id);
      }
      expect(new Set(start.patch).size).toBe(start.patch.length);
    }
    expect(grown).toBeGreaterThan(0);
    expect(coming).toBeGreaterThan(0);
  });

  it('says where they came from', () => {
    const board = longGameIn(creek, species, symbiosis, seeds.find(s => longGameIn(creek, species, symbiosis, s, undefined, help)!.comers)!, undefined, help)!;
    const start = startGame(board);
    const [id] = board.comers!;
    const foods = [...new Set(board.needs.get(id)!.flatMap(n => n.providers))];
    const patch = [...new Set([...start.patch, ...foods])].filter(p => p !== id);
    const state = { ...start, patch, herd: 0, count: Object.fromEntries(patch.map(p => [p, 12])) };
    expect(comersOf(board, state).ready).toContain(id);
    const after = play({ ...board, invaders: [] }, state, { type: 'end' });
    expect(after.news.join()).toMatch(/came by itself, .* from your Beaver pond/);
    expect(countOf(board, after, comersOf(board, state).ready[0])).toBeGreaterThan(0);
  });

  it('is dealt as ever without help', () => {
    const plain = longGameIn(creek, species, symbiosis, 'a')!;
    expect(plain.help).toBeUndefined();
    expect(plain.comers).toBeUndefined();
  });

  it('can be played again from what is saved, and from its short code', () => {
    const board = longGameIn(creek, species, symbiosis, 'b', undefined, help)!;
    const moves: Move[] = [{ type: 'end' }, { type: 'swap' }, { type: 'end' }];
    const state = moves.reduce((s, m) => play(board, s, m), startGame(board));
    expect(patchOf(creek, { species, symbiosis }, { seed: 'b', moves, rules: board.rules, help })!.state).toEqual(state);
    const log = shortLogOf(board, state, { place: 'pennypack', mode: 'long', seed: 'b', rules: board.rules, help, moves });
    const code = shortCodeIn(log, c => longGameIn(creek, species, symbiosis, c.seed, c.rules, c.help))!;
    expect(code.help).toEqual(help);
    expect(code.moves).toEqual(moves);
  });
});

describe('several patches that help together', () => {
  const helpers = ['beaver_pond', 'meadow', 'upper_pennypack'].map(id => {
    const patch = richPatch(deckOf(id));
    const plants = patch.state.patch.filter(p => !patch.board.needs.has(p) && creek.species.includes(p));
    return { patch: { ...patch, state: { ...patch.state, long: { ...patch.state.long!, seeds: plants.slice(0, MOST_SEEDS), isShared: true } } }, by: ['air'] as const };
  });
  const help = helpFromAll(helpers, creek)!;

  it('share each limit, take turns and give nothing twice', () => {
    expect(help.species).toHaveLength(MOST_COMING_WILD);
    expect(help.seeds).toHaveLength(MOST_SEEDS);
    expect(help.stock).toHaveLength(MOST_STOCK);
    const given = giversOf(help).flatMap(g => g.gives);
    expect(new Set(given).size).toBe(given.length);
    expect([...given].sort()).toEqual([...help.species, ...help.seeds, ...help.stock!].sort());
    const each = giversOf(help).map(g => g.gives.length);
    expect(each).toHaveLength(3);
    expect(Math.max(...each) - Math.min(...each)).toBeLessThanOrEqual(3);
  });

  it('are as strong as one when only one can help', () => {
    const [first, second] = helpers;
    const early = { ...second, patch: { ...second.patch, state: { ...second.patch.state, long: { ...second.patch.state.long!, chapter: 1 } } } };
    const alone = helpFromAll([first, early], creek)!;
    expect(alone).toEqual(helpFrom(first.patch, creek, first.by, true));
    expect(alone.from).toBeUndefined();
    expect(helpFromAll([early], creek)).toBeNull();
  });

  it('are each named by what comes from there, also after a short code', () => {
    const board = wildGameIn(creek, species, symbiosis, 'b', undefined, help)!;
    const names = new Set(board.comers!.filter(id => help.species.includes(id)).map(id => fromWhere(board, id)));
    expect(names.size).toBeGreaterThan(1);
    expect([...names].every(name => /^your (Beaver pond|Meadow|Upper Pennypack)$/i.test(name)), [...names].join()).toBe(true);
    const log = shortLogOf(board, startGame(board), { place: 'pennypack', mode: 'wild', seed: 'b', rules: board.rules, help, moves: [] });
    expect(shortCodeIn(log, c => wildGameIn(creek, species, symbiosis, c.seed, c.rules, c.help))!.help).toEqual(help);
  });
});

describe('what could cross between two places', () => {
  it('is the same both ways, lives in both, and has a way to get there', () => {
    for (const { between, by } of paths) {
      const [a, b] = between.map(id => decks.find(d => d.id === id)!);
      const there = crossers(a, b, by, species).map(s => s.id);
      expect(there).toEqual(crossers(b, a, by, species).map(s => s.id));
      expect(there.length).toBeGreaterThan(5);
      for (const id of there) expect(a.species.includes(id) && b.species.includes(id) && by.includes(wayOf(speciesById.get(id)!)!), id).toBe(true);
    }
  });
});

describe('starting the map over', () => {
  it('drops world games and keeps standalone games and records', () => {
    localStorage.clear();
    saveLong('meadow', { rules: 24, seed: 'a', moves: [{ type: 'end' }] });
    saveLong('pennypack/wild', { rules: 24, seed: 'b', moves: [{ type: 'end' }] });
    saveLong('tinicum', { rules: 24, seed: 'c', moves: [] });
    saveLongBest('meadow', 7);
    expect(startedLong()).toEqual(['meadow', 'pennypack/wild']);
    restartWorld();
    expect(startedLong()).toEqual(['meadow']);
    expect(readLong('meadow')?.seed).toBe('a');
    expect(readLongBest('meadow')).toBe(7);
  });
});

describe('a finished place', () => {
  const meadow = decks.find(d => d.id === 'meadow')!;
  const { game } = finished['meadow/wild'];
  const patchAfter = (moves: number) => patchOf(meadow, { species, symbiosis }, { ...game, moves: game.moves.slice(0, moves) as Move[] }, true)!;
  const all = patchAfter(game.moves.length);

  it('is one where chapter 4 was completed, not one move before', () => {
    expect(isFinished(all.state)).toBe(true);
    expect(isFinished(patchAfter(game.moves.length - 1).state)).toBe(false);
    expect(isFinished(startGame(all.board))).toBe(false);
  });

  it('stays finished when life is lost later', () => {
    const later = play(all.board, all.state, { type: 'goOn' });
    expect(isFinished({ ...later, patch: [], long: { ...later.long!, lastLoss: later.turn } })).toBe(true);
  });

  it('names the places next door it could help, those not begun first', () => {
    const near = nextDoor(all, paths, decks, id => id === 'beaver_pond');
    expect(near.length).toBeGreaterThan(1);
    expect(near.at(-1)).toMatchObject({ isBegun: true });
    expect(near[0].isBegun).toBe(false);
    expect(near.every(d => d.kinds > 0)).toBe(true);
  });
});
