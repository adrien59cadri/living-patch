import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import { campaignBoard } from '../../src/lib/campaign';
import { isOver } from '../../src/lib/ground';
import { LONG_RULES } from '../../src/lib/rules';
import { stateAt, timelineOf } from '../../src/lib/timeline';
import { meadowPlayer } from './meadowPlayer';

const data = buildIndexes([basePack]);
const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
const manual: number[] = [];
for (const auto of [false, true]) {
  const games = Array.from({ length: 24 }, (_, n) => {
    const seed = 'long-' + (n ? 'w' + n : 'dry2') + '~lawn';
    const board = campaignBoard(campaign, 'story_meadow', { seed, rules: LONG_RULES, moves: [] }, { ...data, decks: data.storyDecks })!;
    const line = meadowPlayer(board, seed, auto);
    const state = stateAt(line);
    assert.deepEqual(stateAt(timelineOf(board, line.moves)!), state);
    if (!auto) manual.push(state.lost.length);
    return { losses: state.lost.length, won: isOver(state) && state.long!.chapter === 2, hired: state.long!.hasMowing, turn: state.turn };
  });
  console.log({ auto, losses: games.reduce((sum, g) => sum + g.losses, 0),
    fewer: games.filter((g, i) => g.losses < manual[i]).length, more: games.filter((g, i) => g.losses > manual[i]).length,
    won: games.filter(g => g.won).length, hired: games.filter(g => g.hired).length, turns: games.map(g => g.turn) });
}
