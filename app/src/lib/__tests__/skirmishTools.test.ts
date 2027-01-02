import { expect, it } from 'vitest';
import { CAMPAIGN_WORK, type CampaignWork } from '../../../../pack-tools/lib/vocabulary';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { newCampaign, storyTools } from '../campaign';
import { skirmishBlock } from '../campaignWork';
import { debugLogOf, shortLogOf } from '../debugLog';
import { longGameIn, puzzleIn } from '../decks';
import { startGame, play } from '../game';
import { priceOf } from '../prices';
import { replayGame } from '../replayGame';
import { LONG_RULES } from '../rules';

const data = buildIndexes([basePack]);
const deck = data.decks.find(d => d.id === 'pennypack')!;
const seed = 'long-invite';
const boardFor = (known?: CampaignWork[], rules = LONG_RULES) =>
  longGameIn(deck, data.species, data.symbiosis, seed, rules, undefined, known)!;

it('uses only work actually learned in the current campaign line', () => {
  const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
  const save = newCampaign(campaign);
  const story = { ...data, decks: data.storyDecks };
  const game = { seed: 'long-story001~empty_bank', rules: LONG_RULES, moves: [{ type: 'pull' as const, id: 'plant_multiflora-rose' }] };
  save.games.story_creek = game;
  const learned = storyTools(campaign, save, story)!;
  expect(learned).toEqual(['pull']);
  game.moves.pop();
  expect(storyTools(campaign, save, story)).toEqual([]);
  expect(learned).toEqual(['pull']);
});

it('locks only taught tools, preserving old games and local conditions', () => {
  const empty = boardFor([]);
  const partial = boardFor(['volunteer']);
  const all = boardFor([...CAMPAIGN_WORK]);
  const old = boardFor(undefined, 39);
  for (const id of CAMPAIGN_WORK) {
    expect(skirmishBlock(empty, id)).toMatch(/story campaign/);
    expect(skirmishBlock(all, id)).toBeUndefined();
    expect(skirmishBlock(old, id)).toBeUndefined();
  }
  for (const id of ['pond', 'nursery', 'wall', 'mow'] as const) expect(skirmishBlock(empty, id)).toBeUndefined();
  const state = { ...startGame(empty), effort: 30 };
  const invite = { type: 'volunteer' } as const;
  expect(priceOf(empty, state, invite)).toBeNull();
  expect(play(empty, state, invite)).toBe(state);
  expect(priceOf(partial, state, invite)).toBe(6);
  expect(priceOf(old, state, invite)).toBe(6);
  expect(skirmishBlock(partial, 'fence')).toMatch(/dry creek/);
  expect(priceOf(all, state, { type: 'crew' })).toBeNull();
});

it.each([[], ['pull'], [...CAMPAIGN_WORK]].map(tools => ({ tools: tools as CampaignWork[] })))('replays both formats with $tools', ({ tools }) => {
  const board = boardFor(tools);
  const code = { place: deck.id, mode: 'long' as const, seed, rules: LONG_RULES, skirmishTools: tools, moves: [{ type: 'end' as const }] };
  const end = play(board, startGame(board), code.moves[0]);
  for (const log of [debugLogOf(board, end, code), shortLogOf(board, end, code)]) {
    expect(replayGame(log, data).board?.skirmishTools).toEqual(tools);
  }
});

it('keeps a Practice snapshot in its code without changing the daily puzzle', () => {
  const practice = puzzleIn(deck, data.species, data.symbiosis, 'practice-abcde')!.board;
  const code = { place: deck.id, mode: 'day' as const, seed: practice.seed, skirmishTools: [], moves: [] };
  const log = shortLogOf(practice, startGame(practice), code);
  expect(replayGame(log, data).board?.skirmishTools).toEqual([]);
  expect(replayGame(log.replace(practice.seed, '2027-01-02').replace(practice.seed, '2027-01-02'), data).error).toBeTruthy();
});
