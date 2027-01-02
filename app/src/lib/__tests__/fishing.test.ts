import { describe, expect, it } from 'vitest';
import { pondPlayer } from '../../../sim/audit/pondPlayer';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { beginStep, campaignBoard, newCampaign, restartStoryPatch, stepOf, validStoryProgress } from '../campaign';
import { debugLogOf, shortLogOf } from '../debugLog';
import { inletLife, pondEnd } from '../fishing';
import { priceOf } from '../prices';
import { replayGame } from '../replayGame';
import { LONG_RULES } from '../rules';
import { goTo, makeMove, stateAt } from '../timeline';

const data = buildIndexes([basePack]);
const story = { ...data, decks: data.storyDecks };
const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
const place = 'story_fishing';
const game = { seed: 'long-dry2~bloom', rules: LONG_RULES, moves: [], campaignKnownAtStart: ['volunteer' as const] };
const board = campaignBoard(campaign, place, game, story)!;

describe('fishing pond', () => {
  it('keeps regional food links and replays the fishing spot from either code', () => {
    expect(board.speciesById.has('mammal_beaver')).toBe(false);
    expect(board.speciesById.has('fish_american-eel')).toBe(false);
    for (const id of inletLife) {
      expect(board.needs.get(id)?.length).toBeGreaterThan(0);
      expect(board.hunters.get(id)?.length).toBeGreaterThan(0);
    }
    const line = pondPlayer(board);
    const final = stateAt(line);
    expect(final.fishing).toMatchObject({ access: true, reduced: true, streak: 5 });
    const code = { ...game, place, campaignId: campaign.id, mode: 'wild' as const, moves: [...line.moves] };
    for (const log of [shortLogOf(board, final, code), debugLogOf(board, final, code)]) {
      const result = replayGame(log, data);
      expect(result.error).toBeUndefined();
      expect(stateAt(result.line!)).toEqual(final);
    }
    const initial = line.states[0];
    expect(priceOf(board, initial, { type: 'runoff_cut' })).toBeNull();
    expect(pondEnd(board, { ...initial, patch: [], fishing: { ...initial.fishing!, algae: 1 } }).algae).toBe(2);
    expect(pondEnd(board, { ...final, patch: [] }).streak).toBe(0);
  });

  it.each(['source', 'buffer', 'skim', 'noAccess'] as const)('cannot finish with %s alone', policy => {
    expect(stateAt(pondPlayer(board, policy)).fishing!.streak).toBeLessThan(5);
  });

  it('locks upstream work until both creeks are complete and preserves a finished sibling on restart', () => {
    const fresh = newCampaign(campaign);
    expect(beginStep(campaign, fresh, story, 'usual', place)).toBeNull();
    const games = Object.fromEntries(campaign.steps.filter(s => s.start).map(s => [s.place, { ...game, seed: 'long-dry2~' + s.start }]));
    for (const pondFirst of [true, false]) {
      for (const id of [place, 'story_meadow']) {
        const save = restartStoryPatch(campaign, { ...fresh, games, done: campaign.steps.length, pondFirst }, id);
        expect(validStoryProgress(campaign, save)).toBe(true);
        expect(stepOf(campaign, save)?.place).toBe(id);
        expect(save.done).toBe(7);
      }
    }
  });
});

it('charges only for available work and undoes each job independently', () => {
  const line = pondPlayer(board);
  for (const type of ['runoff_cut', 'skim', 'landing'] as const) {
    const i = line.moves.findIndex(m => m.type === type);
    expect(i).toBeGreaterThan(0);
    const before = stateAt(goTo(line, i));
    const after = stateAt(goTo(line, i + 1));
    expect(before.effort - after.effort).toBe({ runoff_cut: 6, skim: 2, landing: 4 }[type]);
    if (type === 'skim') {
      expect(after.fishing!.algae).toBe(before.fishing!.algae - 2);
      expect(after.fishing!.reduced).toBe(before.fishing!.reduced);
    } else {
      expect(priceOf(board, after, { type })).toBeNull();
      expect(type === 'landing' ? before.fishing!.access : before.fishing!.reduced).toBe(false);
    }
    const redo = makeMove(board, goTo(line, i), { type })!;
    expect(stateAt(redo)).toEqual(after);
    expect(stateAt(goTo(redo, i))).toEqual(before);
  }
});
