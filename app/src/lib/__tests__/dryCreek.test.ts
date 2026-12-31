import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { lackOf, settle } from '../arrivals';
import { beginStep, campaignBoard, newCampaign, validStoryProgress } from '../campaign';
import { goalsNow } from '../chapters';
import { closeDryCreek, DRY_BANK_TREES, dryQuiet, dryWaterLife } from '../dryCreek';
import { wildGameIn } from '../decks';
import { play, replay, startGame } from '../game';
import { countOf, mostOf } from '../ground';
import { OPEN, THICKET } from '../land';
import { removeFrom } from '../needs';
import { canDo } from '../prices';
import { LONG_RULES } from '../rules';
import { MARSH, POND, WET_MEADOW } from '../water';
import type { Board, GameState, Move } from '../board';

const data = buildIndexes([basePack]);
const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
const storyData = { ...data, decks: data.storyDecks };
const seed = 'long-dry1~dry_thicket';
const board = campaignBoard(campaign, 'story_dry_creek', { seed, moves: [], rules: LONG_RULES, campaignKnownAtStart: ['volunteer', 'pull', 'cull', 'crew'] }, storyData)!;
const end: Move = { type: 'end' };
const [willow, maple, birch] = DRY_BANK_TREES;
const beaver = 'mammal_beaver';

const calmBoard: Board = {
  ...board, animalsCome: false,
  invaders: board.invaders.map(i => ({ ...i, arrives: 1000, every: undefined })),
};
const ready = (): GameState => ({
  ...startGame(calmBoard), effort: 100, volunteers: 1, herd: 0,
  cover: {}, long: { ...startGame(calmBoard).long!, strikes: 1000 },
});

describe('the dry story creek', () => {
  it('keeps beavers out of new first-creek deals without changing older ones or the dry creek', () => {
    const firstSeed = 'long-story001~empty_bank';
    const first = (rules: number) => campaignBoard(campaign, 'story_creek', { seed: firstSeed, moves: [], rules }, storyData)!;
    expect(first(33).speciesById.has(beaver)).toBe(true);
    for (let i = 0; i < 20; i++) {
      const current = campaignBoard(campaign, 'story_creek', { seed: `long-first${i}~empty_bank`, moves: [], rules: LONG_RULES }, storyData)!;
      expect(current.speciesById.has(beaver)).toBe(false);
      expect([...current.start, ...current.deck, ...(current.comers ?? [])]).not.toContain(beaver);
    }
    expect(board.speciesById.has(beaver)).toBe(true);
  });

  it('starts on the actual deck with rose, three deer and only the intended tools', () => {
    const state = startGame(board);
    expect([state.water, state.woody, state.herd, state.dryCreek?.slots]).toEqual([0, THICKET, 3, [null, null, null]]);
    expect(state.store).toBeUndefined();
    expect(state.cover).toEqual({ 'plant_multiflora-rose': 1 });
    expect(board.invaders.find(i => i.species.id === 'plant_multiflora-rose')!.targets.length).toBeGreaterThan(0);
    expect(mostOf(board, state, willow)).toBe(12);
    expect(board.deck.filter(id => DRY_BANK_TREES.includes(id))).toEqual(DRY_BANK_TREES);
    expect(canDo(board, { ...state, effort: 100, volunteers: 1 }, { type: 'hunt' })).toBe(false);
    expect(canDo(board, { ...state, effort: 100, volunteers: 1, culls: 1 }, { type: 'cull' })).toBe(false);
  });

  it('deals enough water life before the final beat without changing older dry-creek deals', () => {
    const make = (seed: string, rules: number) =>
      campaignBoard(campaign, 'story_dry_creek', { seed, moves: [], rules }, storyData)!;
    const possibleWaterLife = (b: Board) => {
      const patch = [...new Set([
        ...b.start, ...b.deck, ...(b.comers ?? []), ...(b.wetLife ?? []), ...(b.pondLife ?? []),
        ...(b.chapters ?? []).slice(0, 3).flatMap(chapter => chapter.brings),
      ])];
      return dryWaterLife(b, { ...startGame(b), patch });
    };
    expect(possibleWaterLife(make(seed, 34))).toBe(3);
    for (let i = 1; i <= 48; i++) {
      expect(possibleWaterLife(make(`long-dry${i}~dry_thicket`, LONG_RULES))).toBeGreaterThanOrEqual(4);
    }
  });

  it('opens one third per mow, plants only in an opening, and closes an empty opening after four turns', () => {
    let state = ready();
    state.row = [willow, ...state.row.filter(id => id !== willow)];
    expect(canDo(calmBoard, state, { type: 'add', id: willow })).toBe(false);
    state = play(calmBoard, state, { type: 'mow_part' });
    expect(state.dryCreek!.slots).toEqual([{ until: 4 }, null, null]);
    state = play(calmBoard, state, { type: 'add', id: willow });
    expect(state.dryCreek!.slots[0]).toEqual({ until: 4, tree: willow });
    state = play(calmBoard, state, { type: 'mow_part' });
    state = play(calmBoard, state, { type: 'mow_part' });
    expect(state.woody).toBe(OPEN);
    expect(goalsNow(calmBoard, state)[0].met).toBe(true);
    state = play(calmBoard, { ...state, turn: 3 }, end);
    expect(state.dryCreek!.slots).toEqual([{ until: 4, tree: willow }, null, null]);
    expect(state.woody).toBe(THICKET);
    expect(goalsNow(calmBoard, state)[0].met).toBe(false);
    state = play(calmBoard, state, { type: 'mow_part' });
    expect(state.dryCreek!.slots[0]).toEqual({ until: 4, tree: willow });
  });

  it('waits for all three thriving bank trees before beavers can arrive', () => {
    const initial = ready();
    const state = { ...initial, patch: [willow, maple, birch], count: { [willow]: 7, [maple]: 7, [birch]: 6 } };
    expect(lackOf(calmBoard, state, beaver)).toEqual({ kind: 'bank_trees', have: 2 });
    expect(lackOf(calmBoard, { ...state, count: { ...state.count, [birch]: 7 } }, beaver)).not.toMatchObject({ kind: 'bank_trees' });
  });

  it('lets a lost bank tree be replanted before its opening closes', () => {
    const state = {
      ...ready(), turn: 8, patch: [],
      dryCreek: { slots: [{ until: 4, tree: willow }, null, null], quiet: 0 },
    };
    const lost = closeDryCreek(state);
    expect(lost.dryCreek!.slots[0]).toEqual({ until: 12 });
    expect(closeDryCreek({ ...lost, turn: 11 }).dryCreek!.slots[0]).toEqual({ until: 12 });
    expect(closeDryCreek({ ...lost, turn: 12 }).dryCreek!.slots[0]).toBeNull();
    const replanted = play(calmBoard, { ...lost, row: [willow], effort: 100 }, { type: 'add', id: willow });
    expect(replanted.dryCreek!.slots[0]).toEqual({ until: 12, tree: willow });
    expect(closeDryCreek({ ...replanted, turn: 12 }).dryCreek!.slots[0]).toEqual({ until: 12, tree: willow });
  });

  it('resets quiet turns for losses or weeds spreading even when a crew pulls them', () => {
    const wetLife = [...board.speciesById.keys()].filter(id => id !== beaver && dryWaterLife(board, { ...ready(), patch: [id] }) > 0).slice(0, 4);
    expect(wetLife).toHaveLength(4);
    const before: GameState = {
      ...ready(), water: MARSH, patch: [beaver, ...wetLife],
      count: { [beaver]: 12 }, dryCreek: { slots: [null, null, null], quiet: 2 },
    };
    expect(dryQuiet(board, before, before)).toBe(3);
    expect(dryQuiet(board, before, { ...before, lost: [{ id: willow, reason: 'lost' }] })).toBe(0);
    const weed = 'plant_multiflora-rose';
    const withWeed = { ...before, cover: { [weed]: 1 } };
    expect(dryQuiet(board, withWeed, { ...withWeed, cover: {} })).toBe(0);
    expect(dryQuiet(board, before, { ...before, cover: { [weed]: 1 } })).toBe(3);
    expect(dryQuiet({ ...board, rules: 35 }, before, { ...before, cover: { [weed]: 1 } })).toBe(0);
  });

  it('keeps quiet progress when a weed arrives at the end of a dry-creek turn', () => {
    const wetLife = [...board.speciesById.keys()].filter(id => id !== beaver && dryWaterLife(board, { ...ready(), patch: [id] }) > 0).slice(0, 4);
    const patch = [beaver, ...wetLife];
    const invader = board.invaders.find(i => !i.pest)!;
    const controlled: Board = {
      ...calmBoard, invaders: [{ ...invader, arrives: 8, every: undefined }],
      needs: new Map([...board.needs].map(([id, needs]) => [id, patch.includes(id) ? [] : needs])),
    };
    const before: GameState = {
      ...ready(), turn: 7, water: MARSH, patch, count: Object.fromEntries(patch.map(id => [id, 12])),
      dryCreek: { slots: [null, null, null], quiet: 2 },
    };
    const arrived = play(controlled, before, end);
    expect(arrived.cover[invader.species.id]).toBe(1);
    expect(arrived.dryCreek!.quiet).toBe(3);
    expect(play({ ...controlled, rules: 35 }, before, end).dryCreek!.quiet).toBe(0);
  });

  it('raises water with beavers, kills a bank tree at pond, and falls without beavers', () => {
    const initial = ready();
    const trees = [willow, maple, birch];
    const wet: GameState = {
      ...initial, turn: 8, water: MARSH, patch: [...trees, beaver],
      count: Object.fromEntries([...trees, beaver].map(id => [id, 12])),
      dryCreek: { slots: trees.map(tree => ({ until: 0, tree })), quiet: 0 },
      long: { ...initial.long!, chapter: 3 },
    };
    const pond = play(calmBoard, wet, end);
    expect(pond.water).toBe(POND);
    expect(pond.patch).not.toContain(willow);
    expect(pond.dryCreek!.slots[0]).toEqual({ until: pond.turn + 4 });
    expect(pond.lost.some(loss => loss.id === willow && loss.reason.includes('died standing'))).toBe(true);
    expect(pond.long!.boxes).toEqual(expect.arrayContaining(calmBoard.takesBox ?? []));
    const without = { ...wet, patch: trees, count: Object.fromEntries(trees.map(id => [id, 12])) };
    expect(play(calmBoard, without, end).water).toBe(WET_MEADOW);
  });

  it('lets beavers leave when their food is lost and return after replanting', () => {
    const trees = [willow, maple, birch];
    const state: GameState = {
      ...ready(), water: MARSH, patch: [...trees, beaver],
      count: Object.fromEntries([...trees, beaver].map(id => [id, 12])),
    };
    const lost = removeFrom(board, state, trees.map(id => ({ id, reason: 'lost' })));
    expect(lost.patch).not.toContain(beaver);
    expect(lackOf(board, lost, beaver)).toMatchObject({ kind: 'bank_trees' });
    const restored = {
      ...lost, patch: trees, count: Object.fromEntries(trees.map(id => [id, 12])), deck: [beaver],
    };
    expect(lackOf(board, restored, beaver)).toBeNull();
    expect(settle(board, restored).patch).toContain(beaver);
  });

  it('replays real moves and leaves the old rules without this feature', () => {
    let state = startGame(board);
    const moves: Move[] = [];
    const doMove = (move: Move) => {
      while (!canDo(board, state, move)) {
        expect(state.turn).toBeLessThan(30);
        state = play(board, state, end);
        moves.push(end);
      }
      state = play(board, state, move);
      moves.push(move);
    };
    doMove({ type: 'volunteer' });
    doMove({ type: 'mow_part' });
    expect(replay(board, moves)).toEqual(state);
    const old = wildGameIn(data.storyDecks.find(d => d.id === 'story_dry_creek')!, data.species, data.symbiosis, seed, 32)!;
    expect(old.dryCreek).toBeUndefined();
    expect(startGame(old).dryCreek).toBeUndefined();
    const other = wildGameIn({ ...data.storyDecks.find(d => d.id === 'story_dry_creek')!, id: 'another_place' }, data.species, data.symbiosis, seed, LONG_RULES)!;
    expect(other.dryCreek).toBeUndefined();
    expect(countOf(board, state, state.patch[0])).toBeGreaterThan(0);
  });

  it('keeps an older completed creek save valid when the new patch opens', () => {
    const previous = { seed: 'long-old~empty_bank', rules: 32, moves: [], campaignKnownAtStart: [] };
    const saved = { ...newCampaign(campaign), done: 2, games: { story_creek: previous } };
    expect(validStoryProgress(campaign, saved)).toBe(true);
    const begun = beginStep(campaign, saved, storyData)!;
    expect(begun.games.story_creek).toEqual(previous);
    expect(begun.games.story_dry_creek.rules).toBe(LONG_RULES);
    expect(begun.isPlaying).toBe(true);
  });
});
