import { describe, expect, it } from 'vitest';
import { ACTIONS, ACTION_BRANCHES, WORLD_ACTIONS, actionsNow } from '../actions';
import type { ActionId } from '../actions';
import { longGameIn, puzzleIn, wildGameIn } from '../decks';
import { campaignBoard } from '../campaign';
import { isActionId } from '../campaignWork';
import { titleOf, noteOn } from '../points';
import { play, startGame } from '../game';
import { CREW_COST } from '../numbers';
import { canDo, priceOf } from '../prices';
import { goTo, makeMove, stateAt, timelineOf } from '../timeline';
import type { Board } from '../board';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';

const data = buildIndexes([basePack]);
const { species, symbiosis, decks } = data;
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

describe('campaign work', () => {
  const tools = {
    available: ['volunteer', 'pull', 'crew', 'cull', 'hunt', 'mow_part', 'fence'] as const,
    absent: [],
  };
  const testDeck = { ...deck('meadow'), campaign_tools: { ...tools, available: [...tools.available] } };
  const testData = { ...data, decks: data.decks.map(d => d.id === testDeck.id ? testDeck : d) };
  const deal = (rules = 29) => campaignBoard(data.campaigns[0], testDeck.id, { seed: 'a', moves: [], rules }, testData)!;
  const board = { ...deal(), startWoody: 2, startCover: { 'plant_multiflora-rose': 1 } };

  it('distinguishes work from the moves a campaign must always be able to replay', () => {
    expect(all.every(isActionId)).toBe(true);
    for (const move of ['add', 'swap', 'end', 'goOn', 'wish', 'raise', 'event'] as const) expect(isActionId(move)).toBe(false);
  });

  it('limits only the campaign test deck, leaving old games and skirmish unchanged', () => {
    const state = startGame(board);
    const ids = actionsNow(board, state, all).map(a => a.id);
    expect(ids.every(id => tools.available.some(tool => tool === id))).toBe(true);
    expect(priceOf(board, state, { type: 'wall' })).toBeNull();
    expect(deal(28).campaignTools).toBeUndefined();
    expect(wildGameIn(testDeck, species, symbiosis, 'a', 29)!.campaignTools).toBeUndefined();
  });

  it('requires local volunteers and prior use before pricing and allowing work', () => {
    const before = { ...startGame(board), effort: 100 };
    const weed = { type: 'pull', id: 'plant_multiflora-rose' } as const;
    for (const move of [weed, { type: 'cull' } as const, { type: 'mow_part' } as const]) {
      expect(priceOf(board, before, move)).toBeNull();
      expect(canDo(board, before, move)).toBe(false);
    }
    expect(actionsNow(board, before, ['pull', 'cull', 'mow_part']).map(a => a.when)).toEqual([
      'Invite volunteers first', 'Invite volunteers first', 'Invite volunteers first',
    ]);

    const invited = play(board, before, { type: 'volunteer' });
    const second = { ...invited, long: { ...invited.long!, chapter: 2 } };
    expect(priceOf(board, second, weed)).toBeGreaterThan(0);
    expect(priceOf(board, second, { type: 'cull' })).toBeGreaterThan(0);
    expect(priceOf(board, second, { type: 'mow_part' })).toBeGreaterThan(0);
    expect(priceOf(board, second, { type: 'crew' })).toBeNull();
    expect(priceOf(board, second, { type: 'hunt' })).toBeNull();
    expect(actionsNow(board, second, ['crew', 'hunt']).map(a => a.when)).toEqual(['Pull a weed first', 'Reduce the herd once first']);
    const pulled = play(board, second, weed);
    const culled = play(board, second, { type: 'cull' });
    expect(priceOf(board, pulled, { type: 'crew' })).toBe(CREW_COST);
    expect(priceOf(board, culled, { type: 'hunt' })).toBeGreaterThan(0);
    expect(canDo(board, { ...pulled, effort: 0 }, { type: 'crew' })).toBe(false);
  });

  it('explains work deliberately left out without listing unrelated tools', () => {
    const limited: Board = { ...board, campaignTools: { available: ['volunteer'], absent: [{ id: 'hunt', reason: 'The land is only passing through' }] } };
    const actions = actionsNow(limited, startGame(limited), ['hunt', 'wall']);
    expect(actions).toHaveLength(1);
    expect(actions[0]).toMatchObject({ status: 'unavailable', when: 'The land is only passing through' });
  });

  it('learns on use and undo takes that learning back', () => {
    let line = timelineOf(board, [])!;
    line = makeMove(board, line, { type: 'end' })!;
    line = makeMove(board, line, { type: 'volunteer' })!;
    line = makeMove(board, line, { type: 'end' })!;
    const weed = { type: 'pull', id: 'plant_multiflora-rose' } as const;
    expect(canDo(board, stateAt(line), weed)).toBe(true);
    line = makeMove(board, line, weed)!;
    expect(stateAt(line).campaignKnown).toContain('pull');
    expect(stateAt(goTo(line, line.at - 1)).campaignKnown).not.toContain('pull');
    expect(timelineOf(board, [...line.moves])).not.toBeNull();
  });
});
