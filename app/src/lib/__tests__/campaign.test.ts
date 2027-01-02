import { beforeEach, describe, expect, it } from 'vitest';
import { EVENT_IDS } from '../../../../pack-tools/lib/campaign-events';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { beginStep, campaignBoard, effectsOf, eventsOf, finishStep, isStepDone, newCampaign, restartStoryLevel, restartStoryPatch, retryStep, stepOf, storyLevel } from '../campaign';
import { campaignBlock } from '../campaignWork';
import { goalsNow, helpsGoal } from '../chapters';
import { bankMixPlants } from '../bankMix';
import { debugLogOf, shortCodeIn, shortLogOf } from '../debugLog';
import { replayGame } from '../replayGame';
import { wildGameIn } from '../decks';
import { play, startGame } from '../game';
import { countOf, isPlant } from '../ground';
import { canDo, costOf } from '../prices';
import type { Board, GameState, Move } from '../board';
import { blockedStoryCampaign, openedStreams, readCampaign, readLong, readStoryCampaign, saveCampaign, saveLong, saveMoves, saveOpen, saveStoryCampaign, startedLong } from '../gameStorage';
import type { CampaignSave } from '../gameStorage';
import { makeMove, stateAt, timelineOf } from '../timeline';
import type { Timeline } from '../timeline';
import { LONG_RULES } from '../rules';
import { seededRandom } from '../random';
import { choose } from '../../../sim/audit/bot';

const data = buildIndexes([basePack]);
const [campaign] = data.campaigns;
const boardOf = (save: CampaignSave) => campaignBoard(campaign, stepOf(campaign, save)!.place, save.games[stepOf(campaign, save)!.place], data)!;
const lineOf = (save: CampaignSave) => timelineOf(boardOf(save), save.games[stepOf(campaign, save)!.place].moves)!;

/** Someone who sees to weeds and deer first, saves up for the pond, and then plants */
function careful(board: Board, state: GameState, needsPond: boolean): Move | undefined {
  const pond: Move = { type: 'pond' };
  const land: Move[] = [...Object.keys(state.cover).map(id => ({ type: 'pull', id }) as Move), ...(state.herd > 2 && !state.isHunted && state.herd < 5 ? [{ type: 'cull' } as Move] : []),
    ...(needsPond && !state.long!.hasPond ? [pond] : [{ type: 'hunt' } as Move, ...(state.long!.chapter! > 1 ? [{ type: 'crew' } as Move] : [])])];
  const care = land.find(m => canDo(board, state, m));
  if (care || (state.herd >= 5 && !state.isHunted)) return care;
  const bank = (id: string) => Number(board.speciesById.get(id)!.holds_banks ?? 0);
  const [card] = state.row.filter(id => canDo(board, state, { type: 'add', id })).sort((a, b) => bank(b) - bank(a) || costOf(board, state, a).total - costOf(board, state, b).total);
  return card ? { type: 'add', id: card } : undefined;
}

/** Plays a whole year. Returns the turns of each mission, up to one that takes too long */
function playYear(option: number, name: string): { turns: number[]; save: CampaignSave } {
  let save = newCampaign(campaign);
  const turns: number[] = [];
  for (const step of campaign.steps) {
    // The same deals each time the tests run
    if (!save.games[step.place]) save = { ...save, games: { ...save.games, [step.place]: { seed: `${name}~${step.start}`, moves: [], rules: wildGameIn(data.decks[0], data.species, data.symbiosis, 'a')!.rules } } };
    save = beginStep(campaign, save, data)!;
    const board = boardOf(save);
    let line: Timeline = lineOf(save);
    const from = stateAt(line).turn;
    while (!isStepDone(step, stateAt(line)) && stateAt(line).turn - from < 60) {
      for (let n = 0; n < 4; n++) {
        const move = careful(board, stateAt(line), step.goals?.some(g => g.kind === 'bank') ?? false);
        if (!move) break;
        line = makeMove(board, line, move)!;
      }
      line = makeMove(board, line, { type: 'end' })!;
    }
    save = { ...save, games: { ...save.games, [step.place]: { ...save.games[step.place], moves: [...line.moves] } } };
    if (!isStepDone(step, stateAt(line))) break;
    turns.push(stateAt(line).turn - from);
    save = finishStep(step, save, board, stateAt(line), step.choice?.options[option].id);
  }
  return { turns, save };
}

beforeEach(() => localStorage.clear());

describe('the first story creek', () => {
  const story = data.storyCampaigns.find(c => c.id === 'first_stream')!;
  const storyData = { ...data, decks: data.storyDecks };
  const game = { seed: 'long-story001~empty_bank', moves: [] as Move[], rules: LONG_RULES, campaignKnownAtStart: [] };
  const board = campaignBoard(story, 'story_creek', game, storyData)!;

  it('restarts one patch while keeping the other and resetting dependent progress', () => {
    const dryCreek = { ...game, seed: 'long-dry1~dry_thicket', moves: [{ type: 'end' } as Move] };
    const completed: CampaignSave = {
      ...newCampaign(story), done: story.steps.length, games: { story_creek: game, story_dry_creek: dryCreek },
    };
    const restarted = restartStoryPatch(story, completed, 'story_creek');
    expect(restarted).toMatchObject({ done: 0, isPlaying: false, from: 0, games: { story_dry_creek: dryCreek } });
    expect(restartStoryPatch(story, completed, 'unknown')).toBe(completed);
  });

  it('restarts the level with a fresh story-only save', () => {
    expect(restartStoryLevel(story)).toEqual(newCampaign(story));
  });

  it('keeps first-creek species descriptions free of beavers without changing other places', () => {
    const descriptions = [...board.speciesById.values()].map(species => species.functional_description);
    expect(descriptions.join(' ')).not.toMatch(/beavers?/i);
    expect(board.speciesById.get('plant_black-willow')?.functional_description).toContain('catkins');
    const dry = campaignBoard(story, 'story_dry_creek', {
      ...game, seed: 'long-dry1~dry_thicket',
    }, storyData)!;
    expect(dry.speciesById.get('plant_black-willow')?.functional_description).toMatch(/beaver/i);
    expect(data.species.find(s => s.id === 'plant_black-willow')?.functional_description).toMatch(/beaver/i);
  });

  it('starts on its own creek with the specified pressures, tools and exact beat goals', () => {
    const state = startGame(board);
    expect([board.setting.id, board.animalsCome, state.herd]).toEqual(['creek', true, 6]);
    expect(state.patch.sort()).toEqual(['plant_silver-maple', 'plant_white-oak']);
    expect(Object.keys(state.cover).sort()).toEqual(['plant_japanese-knotweed', 'plant_multiflora-rose']);
    expect(board.invaders.every((i, n) => i.arrives === board.invaders[0].arrives + n * 5 && i.every === board.invaders.length * 5)).toBe(true);
    expect(campaignBlock(board, state, 'pull')).toBeUndefined();
    const move = { type: 'pull', id: 'plant_multiflora-rose' } as const;
    const pulled = play(board, state, move);
    expect([state.effort, pulled.effort, pulled.volunteers]).toEqual([5, 5 - (1 + state.cover[move.id]), 0]);
    expect(pulled.cover[move.id] ?? 0).toBe(0);
    expect(campaignBlock(board, pulled, 'crew')).toBe('Invite volunteers first');
    const tired = { ...state, effort: 0 };
    expect(play(board, tired, move)).toBe(tired);
    expect(campaignBlock(board, state, 'hunt')).toBe('Invite volunteers first');
    expect(campaignBlock(board, state, 'mow_part')).toBe('Mowing opens at the next patch.');
    expect(board.chapters![0].goals).toEqual([
      { kind: 'few_deer', most: 2 }, { kind: 'weed_free', turns: 3 }, { kind: 'bank_mix' },
    ]);
    expect(board.chapters![1].goals).toEqual(story.steps[1].goals);
    expect(data.decks.some(d => d.id === 'story_creek')).toBe(false);
  });

  it.each([
    ['story_creek', 'long-story001~empty_bank'],
    ['story_dry_creek', 'long-dry1~dry_thicket'],
    ['story_meadow', 'long-w1~lawn'],
    ['story_fishing', 'long-pond1~bloom'],
  ])('allows an opening herd reduction without help in %s from rules 41', (place, seed) => {
    const current = campaignBoard(story, place, { ...game, seed }, storyData)!;
    const before = startGame(current);
    const move = { type: 'cull' } as const;
    expect(before.volunteers).toBe(0);
    expect(canDo(current, before, move)).toBe(true);
    expect(canDo(current, { ...before, effort: 2 }, move)).toBe(false);
    expect(canDo(current, { ...before, herd: 0 }, move)).toBe(false);
    const after = play(current, before, move);
    expect(after.effort).toBe(before.effort - 3);
    expect(after.herd).toBe(Math.max(0, before.herd - 2));
    expect(after.campaignKnown).toContain('cull');
    expect(canDo(current, { ...after, effort: 100 }, { type: 'hunt' })).toBe(false);
    expect(canDo(current, { ...after, effort: 100, herd: 3 }, move)).toBe(place !== 'story_dry_creek');
    const old = campaignBoard(story, place, { ...game, seed, rules: 40 }, storyData)!;
    expect(canDo(old, startGame(old), move)).toBe(false);
    expect(canDo(old, { ...startGame(old), volunteers: 1 }, move)).toBe(true);
  });

  it('keeps the first creek deal unchanged when only weed counters change', () => {
    for (let i = 1; i <= 48; i++) {
      const seed = `long-story${String(i).padStart(3, '0')}~empty_bank`;
      const old = campaignBoard(story, 'story_creek', { ...game, seed, rules: 35 }, storyData)!;
      const current = campaignBoard(story, 'story_creek', { ...game, seed, rules: 36 }, storyData)!;
      expect([current.start, current.deck, current.comers, current.invaders])
        .toEqual([old.start, old.deck, old.comers, old.invaders]);
    }
  });

  it('deals every bank-mix candidate in the first chapter and retains the old goal in rules 36', () => {
    for (let i = 1; i <= 48; i++) {
      const seed = `long-story${String(i).padStart(3, '0')}~empty_bank`;
      const current = campaignBoard(story, 'story_creek', { ...game, seed }, storyData)!;
      const available = [...current.start, ...current.deck];
      for (const id of bankMixPlants) {
        expect(available).toContain(id);
        expect(current.pondLife).not.toContain(id);
        expect(current.wetLife).not.toContain(id);
      }
      const old = campaignBoard(story, 'story_creek', { ...game, seed, rules: 36 }, storyData)!;
      expect(old.chapters![0].goals).toEqual(story.steps[0].goals);
    }
  });

  it('counts the mix after planting without marking candidates as goal cards', () => {
    const rush = 'plant_soft-rush';
    const shrub = 'plant_buttonbush';
    const tree = 'plant_river-birch';
    const initial = { ...startGame(board), row: [rush], effort: 100 };
    expect(goalsNow(board, initial)[2].progress).toContain('deep-rooted rush');
    expect(helpsGoal(board, initial, rush)).toBe(false);
    expect(canDo(board, initial, { type: 'add', id: rush })).toBe(true);
    const planted = play(board, initial, { type: 'add', id: rush });
    expect(goalsNow(board, planted)[2]).toMatchObject({ met: false });
    expect(goalsNow(board, planted)[2].progress).not.toContain('deep-rooted rush');
    const complete = { ...planted, patch: [...planted.patch, shrub, tree] };
    expect(goalsNow(board, complete)[2]).toMatchObject({ met: true });
    expect(goalsNow(board, { ...complete, patch: complete.patch.filter(id => id !== rush) })[2].met).toBe(false);
  });

  it('counts newly arriving weeds only if they stay through the next turn', () => {
    const initial = startGame(board);
    const invader = board.invaders.find(i => !i.pest)!;
    const controlled: Board = { ...board, animalsCome: false, invaders: [{ ...invader, arrives: 8, every: undefined }] };
    const ready = { ...initial, turn: 7, cover: {}, herd: 0, long: { ...initial.long!, began: 0, lastWeed: 5, strikes: 1000 } };
    const arrived = play(controlled, ready, { type: 'end' });
    expect(arrived.cover[invader.species.id]).toBe(1);
    expect(goalsNow(controlled, arrived)[1]).toMatchObject({ met: true, progress: '3 of 3' });
    const stayed = play(controlled, arrived, { type: 'end' });
    expect(goalsNow(controlled, stayed)[1]).toMatchObject({ met: false, progress: '0 of 3' });

    const previous = { ...controlled, rules: 35 };
    const oldArrival = play(previous, ready, { type: 'end' });
    expect(goalsNow(previous, oldArrival)[1]).toMatchObject({ met: false, progress: '0 of 3' });

    const regrew = play(controlled, { ...ready, cover: { [invader.species.id]: 1 }, long: { ...ready.long, hasCrew: true } }, { type: 'end' });
    expect(regrew.cover[invader.species.id]).toBe(1);
    expect(goalsNow(controlled, regrew)[1]).toMatchObject({ met: true, progress: '3 of 3' });
  });

  it('restarts quiet turns when a weed spreads even if the crew removes it', () => {
    const initial = startGame(board);
    const animalIds = [...board.needs.keys()].slice(0, 8);
    const patch = [...initial.patch, ...animalIds];
    const controlled: Board = {
      ...board, animalsCome: false,
      needs: new Map([...board.needs].map(([id, needs]) => [id, animalIds.includes(id) ? [] : needs])),
      invaders: board.invaders.map(i => ({ ...i, arrives: 1000, every: undefined })),
    };
    const ready: GameState = {
      ...initial, turn: 14, patch, count: Object.fromEntries(patch.map(id => [id, 100])),
      cover: {}, herd: 0, isHunted: true,
      long: { ...initial.long!, chapter: 2, began: 10, strikes: 1000, hasCrew: true },
    };
    const quiet = play(controlled, ready, { type: 'end' });
    expect(goalsNow(controlled, quiet)[1]).toMatchObject({ met: true, progress: '5 of 5' });
    const weed = controlled.invaders.find(i => !i.pest)!.species.id;
    const arriving = { ...controlled, invaders: controlled.invaders.map(i => ({ ...i, arrives: 15 })) };
    const newWeed = play(arriving, ready, { type: 'end' });
    expect(newWeed.cover[weed]).toBe(1);
    expect(goalsNow(arriving, newWeed)[1]).toMatchObject({ met: true, progress: '5 of 5' });
    expect(goalsNow({ ...arriving, rules: 35 }, play({ ...arriving, rules: 35 }, ready, { type: 'end' }))[1])
      .toMatchObject({ met: false, progress: '0 of 5' });
    const disturbed = play(controlled, { ...ready, cover: { [weed]: 1 } }, { type: 'end' });
    expect(disturbed.cover[weed]).toBeUndefined();
    expect(goalsNow(controlled, disturbed)[1]).toMatchObject({ met: false, progress: '0 of 5' });
    const deer = play(controlled, { ...ready, herd: 4, isHunted: false }, { type: 'end' });
    expect(goalsNow(controlled, deer)[1]).toMatchObject({ met: false, progress: '0 of 5' });
    const plant = initial.patch[0];
    const grazed = { ...controlled, grazing: { thresholds: [1] }, browsed: new Map([[plant, true]]) };
    const loss = play(grazed, { ...ready, herd: 2, count: { ...ready.count, [plant]: 1 } }, { type: 'end' });
    expect(loss.lost.some(l => l.id === plant)).toBe(true);
    expect(goalsNow(grazed, loss)[1]).toMatchObject({ met: false, progress: '0 of 5' });
    const seven = { ...ready, patch: ready.patch.filter(id => id !== animalIds[0]) };
    const short = play(controlled, seven, { type: 'end' });
    expect(goalsNow(controlled, short)[1]).toMatchObject({ met: false, progress: '0 of 5' });
  });

  it('keeps older story rule versions on their original chapter goal behavior', () => {
    const old = campaignBoard(story, 'story_creek', { ...game, rules: 31 }, storyData)!;
    expect(old.chapters![0].goals).not.toEqual(board.chapters![0].goals);
  });

  it('continues the same saved creek into the second beat and replays its moves', () => {
    let save = beginStep(story, { ...newCampaign(story), games: { story_creek: game } }, storyData)!;
    let line = timelineOf(board, [])!;
    const random = seededRandom(game.seed);
    while (!isStepDone(story.steps[0], stateAt(line)) && stateAt(line).turn < 40) {
      for (let n = 0; n < 100; n++) {
        const move = choose(board, stateAt(line), 'care', random);
        if (move.type === 'end') break;
        line = makeMove(board, line, move)!;
      }
      line = makeMove(board, line, { type: 'end' })!;
    }
    expect(isStepDone(story.steps[0], stateAt(line))).toBe(true);
    save = { ...save, games: { story_creek: { ...game, moves: [...line.moves] } } };
    save = finishStep(story.steps[0], save, board, stateAt(line));
    save = beginStep(story, save, storyData)!;
    const second = save.games.story_creek;
    expect(second.seed).toBe(game.seed);
    expect(second.moves.at(-1)).toEqual({ type: 'goOn' });
    const continued = timelineOf(board, second.moves)!;
    expect(stateAt(continued).long?.chapter).toBe(2);
    const code = { place: 'story_creek', mode: 'wild' as const, seed: game.seed, rules: game.rules, campaignId: story.id, campaignKnownAtStart: [], moves: second.moves };
    for (const log of [shortLogOf(board, stateAt(continued), code), debugLogOf(board, stateAt(continued), code)]) {
      const replayed = replayGame(log, { ...storyData, storyDecks: data.storyDecks, storyCampaigns: [story] });
      expect(replayed.error).toBeUndefined();
      expect(stateAt(replayed.line!)).toEqual(stateAt(continued));
    }
  });
});

it.each([
  { games: [] },
  { isPlaying: undefined },
  { from: undefined },
  { seconds: undefined },
  { chosen: [null] },
  { done: -1 },
  { games: { patch: null } },
  { games: { patch: { seed: 'long-a', rules: 29, moves: [{ type: 'add' }], campaignKnownAtStart: [] } } },
  { games: { patch: { seed: 'long-a', rules: 29, moves: [], campaignKnownAtStart: ['not-work'] } } },
])('keeps an invalid story save blocked: %o', change => {
  const key = 'living-patch-game-story-campaign-v2';
  const raw = JSON.stringify({ ...newCampaign(campaign), ...change });
  localStorage.setItem(key, raw);
  expect(readStoryCampaign(campaign.id)).toBeNull();
  expect(blockedStoryCampaign(campaign.id)).toBe(true);
  expect(localStorage.getItem(key)).toBe(raw);
});

describe('the first year of the campaign', () => {
  // One test for each choice: together they can take longer than the time limit on a slow machine
  it.each([0, 1])('can be played to its end with choice %i', option => {
    const years = ['a', 'b', 'c', 'd', 'e'].map(name => playYear(option, name));
    const done = years.filter(y => y.turns.length === campaign.steps.length);
    expect(done.length, `choices ${option}: ${JSON.stringify(years.map(y => y.turns))}`).toBeGreaterThanOrEqual(3);
    for (const { turns, save } of done) {
      expect(stepOf(campaign, save)).toBeUndefined();
      expect(turns.reduce((a, b) => a + b)).toBeGreaterThan(60);
    }
  });

  it('asks for nothing that can never be met', () => {
    for (const { place, start, chapter, goals = [] } of campaign.steps) {
      const board = campaignBoard(campaign, place, { seed: `a~${start}`, moves: [] , rules: 24 }, data)!;
      const kinds = board.chapters![chapter - 1].goals.map(g => g.kind);
      for (const { kind } of goals) expect(kinds.filter(k => k === kind)).toHaveLength(1);
      const all = [...board.start, ...board.deck, ...(board.comers ?? []), ...board.chapters!.flatMap(c => c.brings)];
      const state = { ...startGame(board), patch: all, long: { ...startGame(board).long!, chapter } };
      for (const goal of board.chapters![chapter - 1].goals) if (goal.kind === 'animals') expect(all.filter(id => board.needs.has(id)).length).toBeGreaterThan(goal.count);
      expect(goalsNow(board, state)).toHaveLength(kinds.length);
    }
  });

  it('deals the same game as without its goals', () => {
    const deck = { ...data.decks.find(d => d.id === 'beaver_pond')!, opens: undefined, roads: undefined };
    const plain = wildGameIn(deck, data.species, data.symbiosis, 'a~broken_dam')!;
    const board = campaignBoard(campaign, 'beaver_pond', { seed: 'a~broken_dam', moves: [], rules: plain.rules }, data)!;
    expect([board.start, board.deck, board.invaders.map(i => i.species.id)]).toEqual([plain.start, plain.deck, plain.invaders.map(i => i.species.id)]);
  });

  it('makes every choice matter later, in a way that can be shown', () => {
    for (const { choice } of campaign.steps) for (const { id } of choice?.options ?? []) expect([id, effectsOf(campaign, id).length > 0]).toEqual([id, true]);
    const pond = campaign.steps[2];
    expect(eventsOf(pond, ['weekend_pond', 'hunt_pond']).map(e => e.event)).toEqual(['hunters']);
    expect(eventsOf(pond, []).map(e => e.event)).toEqual(['weeds_came', 'deer_came']);
  });

  it('goes back to the same patch, with what happened there since', () => {
    const { save } = playYear(0, 'a');
    const pond = save.games.beaver_pond.moves;
    const visits = pond.flatMap((m, i) => (m.type === 'goOn' ? [pond.slice(i + 1, i + 3)] : []));
    expect(visits[0]).toEqual([{ type: 'event', id: 'weeds_came' }, { type: 'event', id: 'hunters' }]);
  });

  it('can try a mission again, but not the news it began with', () => {
    let save = beginStep(campaign, { ...newCampaign(campaign), done: 1, chosen: ['dam_holds', 'weekend_creek'] }, data)!;
    expect(save.from).toBe(2);
    const { moves } = save.games.pennypack;
    save = { ...save, games: { pennypack: { ...save.games.pennypack, moves: [...moves, { type: 'end' }] } } };
    expect(retryStep(campaign.steps[1], save).games.pennypack.moves).toEqual(moves);
  });

  it('remembers a dam as it was on the last visit', () => {
    const save = beginStep(campaign, newCampaign(campaign), data)!;
    const [board, state] = [boardOf(save), stateAt(lineOf(save))];
    const kept = { ...state, water: 3, patch: [...state.patch, 'mammal_beaver'], count: { ...state.count, mammal_beaver: 6 } };
    const next = finishStep(campaign.steps[0], save, board, kept, 'weekend_pond');
    expect(next.chosen).toEqual(['dam_holds', 'weekend_pond']);
    expect(finishStep(campaign.steps[2], next, board, state, 'plants_pond').chosen).toEqual(['weekend_pond', 'plants_pond']);
  });

  it('is kept apart from the games of the map', () => {
    const save = beginStep(campaign, newCampaign(campaign), data)!;
    saveCampaign(save);
    expect(readCampaign(campaign.id)).toEqual(save);
    expect(readCampaign('another')).toBeNull();
    expect([readLong('beaver_pond/wild'), startedLong(), openedStreams()]).toEqual([null, [], []]);
    saveCampaign(null);
    expect(readCampaign(campaign.id)).toBeNull();
  });

  it('keeps a two-patch story separate from the trial and opens its second patch after the first', () => {
    const borrowed = ['pennypack', 'beaver_pond'].map((id, i) => ({
      ...data.decks.find(d => d.id === id)!, id: `test_story_${i}`, campaign_only: true as const,
    }));
    const story = {
      ...campaign, id: 'test_story', story: true as const,
      steps: borrowed.map((deck, i) => ({
        ...campaign.steps[0], id: i ? 'second' : 'first', place: deck.id, chapter: 1,
        start: undefined, events: undefined, choice: undefined,
      })),
    };
    const storyData = { ...data, decks: borrowed };
    const trial = beginStep(campaign, newCampaign(campaign), data)!;
    saveCampaign(trial);
    saveLong('pennypack/wild', { seed: 'a', moves: [], rules: 29 });
    saveMoves('2026-12-30', 'a', [{ type: 'end' }]);
    saveOpen({ region: 'northeast_pa', places: ['pennypack'] }, ['pennypack']);
    const otherSaves = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)!)
      .map(key => [key, localStorage.getItem(key)] as const);
    const opening = { seed: 'a', moves: [], rules: wildGameIn(borrowed[0], data.species, data.symbiosis, 'a')!.rules };
    let save = beginStep(story, { ...newCampaign(story), games: { [borrowed[0].id]: opening } }, storyData)!;
    expect(stepOf(story, save)?.place).toBe(borrowed[0].id);
    const board = campaignBoard(story, borrowed[0].id, save.games[borrowed[0].id], storyData)!;
    let line = timelineOf(board, save.games[borrowed[0].id].moves)!;
    expect(isStepDone(story.steps[0], stateAt(line))).toBe(false);
    while (!isStepDone(story.steps[0], stateAt(line)) && stateAt(line).turn < 60) {
      for (let n = 0; n < 4; n++) {
        const move = careful(board, stateAt(line), false);
        if (!move) break;
        line = makeMove(board, line, move)!;
      }
      line = makeMove(board, line, { type: 'end' })!;
    }
    expect(isStepDone(story.steps[0], stateAt(line))).toBe(true);
    save = { ...save, games: { ...save.games, [borrowed[0].id]: { ...save.games[borrowed[0].id], moves: [...line.moves] } } };
    save = finishStep(story.steps[0], save, board, stateAt(line));
    saveStoryCampaign(save);
    expect(readStoryCampaign(story.id)).toEqual(save);
    const code = { place: borrowed[0].id, mode: 'wild' as const, seed: opening.seed, rules: opening.rules, campaignId: story.id, campaignKnownAtStart: [], moves: opening.moves };
    const log = shortLogOf(board, stateAt(timelineOf(board, opening.moves)!), code);
    expect(replayGame(log, { ...storyData, decks: [], storyDecks: borrowed, storyCampaigns: [story] }).line).toBeDefined();
    expect(readCampaign(campaign.id)).toEqual(trial);
    expect(otherSaves.every(([key, value]) => localStorage.getItem(key) === value)).toBe(true);
    expect(stepOf(story, save)?.place).toBe(borrowed[1].id);
    expect(beginStep(story, save, storyData)?.games[borrowed[1].id]).toBeDefined();
  });

  it('uses the chosen difficulty for a new story and keeps it for later patches', () => {
    const story = { ...campaign, story: true as const, steps: [
      { ...campaign.steps[0], place: data.decks[0].id, start: undefined, events: undefined },
      { ...campaign.steps[0], place: data.decks[1].id, start: undefined, events: undefined },
    ] };
    const first = beginStep(story, newCampaign(story), data, 'hard')!;
    expect(first.games[story.steps[0].place].seed).toMatch(/^long-hard-/);
    expect(storyLevel(story, first, 'gentle')).toBe('hard');
    const second = beginStep(story, { ...first, done: 1, isPlaying: false }, data, 'gentle')!;
    expect(second.games[story.steps[1].place].seed).toMatch(/^long-hard-/);
    expect(second.games[story.steps[0].place].seed).toBe(first.games[story.steps[0].place].seed);
  });

  it('snapshots learned work in a new story patch and preserves the snapshot on replay', () => {
    const tools = { available: ['volunteer', 'pull', 'crew', 'cull', 'hunt'] as const, absent: [] };
    const borrowed = ['first', 'second'].map(id => ({
      ...data.decks.find(d => d.id === 'meadow')!, id: `test_${id}`, campaign_only: true as const,
      campaign_tools: { ...tools, available: [...tools.available] },
    }));
    const story = { ...campaign, id: 'test_story', story: true as const, steps: borrowed.map((deck, i) => ({
      ...campaign.steps[0], id: `step_${i}`, place: deck.id, chapter: 1, start: 'overgrown', events: undefined, choice: undefined,
    })) };
    const storyData = { ...data, decks: borrowed };
    const missingCompleted = { ...newCampaign(story), done: 1 };
    expect(beginStep(story, missingCompleted, storyData)).toBeNull();
    const first = { seed: 'long-a~overgrown', moves: [], rules: 29, campaignKnownAtStart: [] };
    let save = beginStep(story, { ...newCampaign(story), games: { [borrowed[0].id]: first } }, storyData)!;
    const board = campaignBoard(story, borrowed[0].id, save.games[borrowed[0].id], storyData)!;
    let line = timelineOf(board, [])!;
    for (const move of [{ type: 'end' }, { type: 'volunteer' }, { type: 'end' }] as Move[]) line = makeMove(board, line, move)!;
    const beforePull = line;
    line = makeMove(board, line, { type: 'pull', id: 'plant_multiflora-rose' })!;
    const firstSave = save;
    const completed = (moves: readonly Move[]) => ({
      ...firstSave, done: 1, isPlaying: false, games: { ...firstSave.games, [borrowed[0].id]: { ...first, moves: [...moves] } },
    });
    const undone = beginStep(story, completed(beforePull.moves), storyData)!;
    expect(undone.games[borrowed[1].id].campaignKnownAtStart).not.toContain('pull');
    save = beginStep(story, completed(line.moves), storyData)!;
    const second = save.games[borrowed[1].id];
    expect(second.campaignKnownAtStart).toEqual(['volunteer', 'pull']);
    const secondBoard = campaignBoard(story, borrowed[1].id, second, storyData)!;
    const initial = stateAt(timelineOf(secondBoard, second.moves)!);
    expect(initial.campaignKnown).toEqual(['volunteer', 'pull']);
    expect(campaignBlock(secondBoard, initial, 'crew')).toBe('Invite volunteers first');
    expect(campaignBlock(secondBoard, { ...initial, volunteers: 1 }, 'crew')).toBeUndefined();
    const changed = { ...save, games: { ...save.games, [borrowed[0].id]: { ...first, moves: [] } } };
    expect(campaignBoard(story, borrowed[1].id, changed.games[borrowed[1].id], storyData)!.campaignKnownAtStart).toEqual(['volunteer', 'pull']);
    saveStoryCampaign(save);
    expect(readStoryCampaign(story.id)?.games[borrowed[1].id].campaignKnownAtStart).toEqual(['volunteer', 'pull']);
    let replayLine = timelineOf(secondBoard, [])!;
    for (const move of [{ type: 'end' }, { type: 'volunteer' }, { type: 'end' }, { type: 'pull', id: 'plant_multiflora-rose' }] as Move[]) replayLine = makeMove(secondBoard, replayLine, move)!;
    const code = { place: borrowed[1].id, mode: 'wild' as const, seed: second.seed, rules: second.rules, campaignId: story.id, campaignKnownAtStart: second.campaignKnownAtStart, moves: [...replayLine.moves] };
    for (const log of [shortLogOf(secondBoard, stateAt(replayLine), code), debugLogOf(secondBoard, stateAt(replayLine), code)]) {
      const replay = replayGame(log, { ...storyData, decks: [], storyDecks: borrowed, storyCampaigns: [story] });
      expect(replay.error).toBeUndefined();
      expect(replay.board!.chapters).toEqual(secondBoard.chapters);
      expect(stateAt(replay.line!)).toEqual(stateAt(replayLine));
    }
    expect(replayGame(`test_second/wild/${second.seed}/29///ktest_story+unknown`, { ...storyData, decks: [], storyDecks: borrowed, storyCampaigns: [story] }).error).toBeTruthy();
    const invalid = completed([{ type: 'pull', id: 'plant_multiflora-rose' }]);
    expect(beginStep(story, invalid, storyData)).toBeNull();
  });
});

describe('what happens while the player is away', () => {
  const save = beginStep(campaign, { ...newCampaign(campaign), done: 1 }, data)!;
  const [board, state] = [boardOf(save), { ...stateAt(lineOf(save)), herd: 4 }];
  const after = (id: string) => play(board, state, { type: 'event', id });

  it('does what the choices say', () => {
    expect(Object.keys(state.cover)).toHaveLength(1);
    expect(after('volunteers').cover).toEqual({});
    expect(after('hunters').herd).toBe(1);
    expect(after('deer_came').herd).toBe(6);
    expect(after('slow_water').long!.strikes).toBe(state.long!.strikes + 6);
    expect(after('crew').long!.hasCrew).toBe(true);
    expect(Object.keys(after('weeds_came').cover)).toHaveLength(2);
    const plants = state.patch.filter(id => isPlant(board.speciesById.get(id)!));
    expect(plants.every(id => countOf(board, after('seedlings'), id) >= countOf(board, state, id))).toBe(true);
    expect(after('meteor')).toBe(state);
  });

  it('is part of a short code, so that a reported game can be played again', () => {
    const moves: Move[] = [...EVENT_IDS.map(id => ({ type: 'event', id }) as Move), { type: 'end' }];
    const start = startGame(board);
    const code = { place: 'pennypack', mode: 'wild' as const, seed: board.seed, rules: board.rules, moves };
    expect(shortCodeIn(shortLogOf(board, moves.reduce((s, m) => play(board, s, m), start), code), () => board)?.moves).toEqual(moves);
  });
});

describe('saved turn moves', () => {
  it('replays saved sequences of consecutive end moves', () => {
    const board = boardOf(beginStep(campaign, newCampaign(campaign), data)!);
    const moves: Move[] = Array.from({ length: 3 }, () => ({ type: 'end' }));
    const replayed = timelineOf(board, moves);
    expect(replayed).not.toBeNull();
    expect(stateAt(replayed!).turn).toBe(3);
    expect(timelineOf(board, replayed!.moves)?.states).toEqual(replayed!.states);
  });
});
