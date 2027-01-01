import { describe, expect, it } from 'vitest';
import { meadowPlayer } from '../../../sim/audit/meadowPlayer';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { campaignBoard } from '../campaign';
import { debugLogOf, shortLogOf } from '../debugLog';
import { priceOf } from '../prices';
import { replayGame } from '../replayGame';
import { LONG_RULES } from '../rules';
import { refugeHeld } from '../storyMeadow';
import { stateAt } from '../timeline';

const data = buildIndexes([basePack]);
const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
const place = 'story_meadow';
const game = { seed: 'long-dry2~lawn', rules: LONG_RULES, moves: [], campaignKnownAtStart: ['mow_part' as const] };
const board = campaignBoard(campaign, place, game, { ...data, decks: data.storyDecks })!;

describe('story meadow', () => {
  it.each([false, true])('replays two beats with automatic mowing %s', auto => {
    const line = meadowPlayer(board, game.seed, auto);
    const final = stateAt(line);
    expect(final.meadow?.streak).toBe(6);
    expect(!!final.long?.hasMowing).toBe(auto);
    const code = { ...game, place, campaignId: campaign.id, mode: 'wild' as const, moves: [...line.moves] };
    for (const log of [shortLogOf(board, final, code), debugLogOf(board, final, code)]) {
      const result = replayGame(log, data);
      expect(result.error).toBeUndefined();
      expect(stateAt(result.line!)).toEqual(final);
    }
    const held = (ages: number[]) => refugeHeld(board, { ...final, meadow: { ...final.meadow!, ages } });
    expect(held([0, 1, 2])).toBe(false);
    expect(held([0, 3, 7])).toBe(true);
    expect(held([0, 3, 8])).toBe(false);
    expect(priceOf(board, line.states[0], { type: 'mow_part' })).toBeNull();
    const first = line.states[line.moves.findIndex(m => m.type === 'mow_part') + 1];
    expect(priceOf(board, first, { type: 'mow_part' })).toBeNull();
    expect(priceOf(board, first, { type: 'mow_plan' })).toBeNull();
    const trained = line.states[line.moves.findIndex(m => m.type === 'goOn') + 1];
    expect(priceOf(board, trained, { type: 'mow_plan' })).toBe(9);
  });
});
