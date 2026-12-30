import { describe, expect, it } from 'vitest';
import { ACTIONS, ACTION_BRANCHES, WORLD_ACTIONS, actionsNow } from '../actions';
import type { ActionId } from '../actions';
import { longGameIn, puzzleIn, wildGameIn } from '../decks';
import { titleOf, noteOn } from '../points';
import { play, startGame } from '../game';
import { CREW_COST } from '../numbers';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const deck = (id: string) => decks.find(d => d.id === id)!;
const long = longGameIn(deck('pennypack'), species, symbiosis, 'a')!;
const start = startGame(long);
const wild = wildGameIn(deck('pennypack'), species, symbiosis, 'a', 25)!;
const all = Object.keys(ACTIONS) as ActionId[];

describe('what the info says a player can do', () => {
  it('places every action in exactly one known branch', () => {
    for (const action of Object.values(ACTIONS)) {
      expect(typeof action.branch).toBe('string');
      expect(Object.keys(ACTION_BRANCHES)).toContain(action.branch);
    }
  });

  it('says when an action opens, before it does', () => {
    const [invite, train, nursery] = actionsNow(long, start, ['volunteer', 'crew', 'nursery'], [{ type: 'volunteer' }]);
    expect(invite).toMatchObject({ status: 'open', when: undefined });
    expect(train).toMatchObject({ status: 'locked', when: 'From chapter 2 on', cost: CREW_COST });
    expect(nursery).toMatchObject({ status: 'locked', when: 'From chapter 3 on' });
    const later = { ...start, long: { ...start.long!, chapter: 3, hasCrew: true } };
    expect(actionsNow(long, later, ['crew'])[0].status).toBe('done');
  });

  it('shows what is learned first for the whole map', () => {
    const begun = startGame(wild);
    const chapter2 = { ...begun, long: { ...begun.long!, chapter: 2 } };
    expect(actionsNow(wild, chapter2, WORLD_ACTIONS).every(a => a.status === 'locked' && a.first!.length > 0)).toBe(true);
    expect(actionsNow(wild, chapter2, ['open'], [], ['fish'])[0]).toMatchObject({ status: 'open', first: [{ id: 'fish', isLearned: true }] });
  });

  it('offers a stream only where one is blocked, and says where it leads', () => {
    expect(actionsNow(wild, startGame(wild), ['open'])[0].does).toMatch(/in Tinicum Marsh\.$/);
    const marsh = wildGameIn(deck('tinicum'), species, symbiosis, 'a', 25)!;
    expect(actionsNow(marsh, startGame(marsh), WORLD_ACTIONS).map(a => a.id)).toEqual(['share']);
  });

  it('describes the local Darby opening without offering a ladder in new games', () => {
    const marsh = wildGameIn(deck('tinicum'), species, symbiosis, 'a', 26)!;
    const actions = actionsNow(marsh, startGame(marsh), WORLD_ACTIONS);
    expect(actions.find(a => a.id === 'open')?.does).toMatch(/upper creek/);
    expect(actions.map(a => a.id)).not.toContain('ladder');
  });

  it('leaves out work for the map in a long game with cards, which stands alone', () => {
    expect(actionsNow(long, { ...start, long: { ...start.long!, chapter: 3, hasNursery: true } }, WORLD_ACTIONS)).toEqual([]);
  });

  it('leaves out what a daily patch never offers', () => {
    const { board } = puzzleIn(deck('pennypack'), species, symbiosis, '2027-05-01')!;
    const ids = actionsNow(board, startGame(board), all).map(a => a.id);
    for (const id of ['crew', 'nursery', 'deer_fence', ...WORLD_ACTIONS]) expect(ids).not.toContain(id);
    expect(ids).toContain('volunteer');
  });

  it('offers outlet work instead of direct raising', () => {
    const pond = longGameIn(deck('beaver_pond'), species, symbiosis, 'a')!;
    expect(actionsNow(pond, startGame(pond), ['dam', 'outlet']).map(a => a.id)).toEqual(['outlet']);
    expect(actionsNow(long, start, ['dam'])).toEqual([]);
  });

});

it('names the same drought job on the tile, info page and in the Story', () => {
  for (const deal of [longGameIn, wildGameIn]) {
    for (const [seed, material] of [['long-p3101', 'leaves'], ['long-p3105', 'straw'], ['long-p3100', 'Mulch']]) {
      const board = deal(deck('pennypack'), species, symbiosis, seed)!;
      const before = { ...startGame(board), effort: 8 };
      const move = { type: 'protect' } as const;
      const [job] = actionsNow(board, before, ['protect'], [move]);
      expect(job.name).toContain(material);
      expect(job.name).toBe(titleOf(board, move, before));
      expect(job.does).toContain('every drought');
      const after = play(board, before, move);
      expect(after.effort).toBe(0);
      expect(job.does).toContain(noteOn(board, before, after, move));
    }
  }
});
