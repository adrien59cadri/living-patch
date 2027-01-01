import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { choose } from '../../../sim/audit/bot';
import { campaignBoard } from '../campaign';
import { isOver } from '../ground';
import { missionSpecies, missionWork } from '../missionSummary';
import { seededRandom } from '../random';
import { LONG_RULES } from '../rules';
import { makeMove, stateAt, timelineOf } from '../timeline';

const data = buildIndexes([basePack]);
const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
const seed = 'long-story001~empty_bank';
const board = campaignBoard(campaign, 'story_creek', { seed, moves: [], rules: LONG_RULES }, { ...data, decks: data.storyDecks })!;

function completedCreek() {
  let line = timelineOf(board, [])!;
  const random = seededRandom(seed);
  while (stateAt(line).turn < 120) {
    for (let n = 0; n < 100; n++) {
      const move = choose(board, stateAt(line), 'care', random);
      if (move.type === 'end') break;
      line = makeMove(board, line, move)!;
    }
    line = makeMove(board, line, { type: 'end' })!;
    if (!isOver(stateAt(line))) continue;
    if (stateAt(line).long!.chapter === 2) return line;
    line = makeMove(board, line, { type: 'goOn' })!;
  }
  throw new Error('The test creek did not finish.');
}

describe('the story mission summary', () => {
  const line = completedCreek();

  it('counts work across both beats from replayed moves', () => {
    expect(timelineOf(board, line.moves)?.states).toEqual(line.states);
    expect(Object.fromEntries(missionWork(board, line).map(({ id, amount }) => [id, amount]))).toEqual({
      volunteer: 47, add: 37, hunt: 19, pull: 3, crew: 1, cull: 2,
    });
    for (const id of ['volunteer', 'pull', 'crew', 'cull', 'hunt'] as const) {
      const beforeUse = line.moves.findIndex(move => move.type === id);
      expect(beforeUse).toBeGreaterThanOrEqual(0);
      expect(missionWork(board, { ...line, at: beforeUse }).some(work => work.id === id)).toBe(false);
      expect(missionWork(board, line).some(work => work.id === id)).toBe(true);
    }
  });

  it('puts actual keystones first and uses the same in-patch links as pillars', () => {
    const species = missionSpecies(board, line);
    expect(species.length).toBe(3);
    expect(species.every(item => stateAt(line).patch.includes(item.id))).toBe(true);
    expect(species.every(item => item.keystone === (board.speciesById.get(item.id)?.is_keystone === true))).toBe(true);
    expect(species.every((item, index) => index === 0 || !item.keystone || species[index - 1].keystone)).toBe(true);
    for (const item of species) expect(item.links.every(link => stateAt(line).patch.includes(link.from) && stateAt(line).patch.includes(link.to))).toBe(true);
  });

  it.each(['volunteer', 'pull', 'crew', 'cull', 'hunt'] as const)('does not credit %s in a game without it', id => {
    const restricted = { ...board, campaignTools: {
      ...board.campaignTools!, available: board.campaignTools!.available.filter(tool => tool !== id),
    } };
    const random = seededRandom(seed);
    let without = timelineOf(restricted, [])!;
    while (stateAt(without).turn < 60) {
      for (let n = 0; n < 100; n++) {
        const move = choose(restricted, stateAt(without), 'care', random);
        if (move.type === 'end') break;
        without = makeMove(restricted, without, move)!;
      }
      without = makeMove(restricted, without, { type: 'end' })!;
      if (isOver(stateAt(without))) {
        if (stateAt(without).long!.chapter === 2) break;
        without = makeMove(restricted, without, { type: 'goOn' })!;
      }
    }
    const replay = timelineOf(board, without.moves);
    expect(replay).not.toBeNull();
    expect(stateAt(replay!)).toEqual(stateAt(without));
    expect(missionWork(board, replay!).some(work => work.id === id)).toBe(false);
  });
});
