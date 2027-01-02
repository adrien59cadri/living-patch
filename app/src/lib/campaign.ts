import type { EventId, Outcome } from '../../../pack-tools/lib/campaign-events';
import type { CampaignWork } from '../../../pack-tools/lib/vocabulary';
import type { Campaign, CampaignStep, Deck, Species, Symbiosis } from '../types';
import { withGoals } from './chapters';
import { wildGameIn } from './decks';
import { damBuilders, isOver } from './ground';
import { BEAVERS_DAM } from './numbers';
import { CAMPAIGN_WORK_RULES, LONG_RULES, STORY_BANK_MIX_RULES, STORY_CREEK_RULES } from './rules';
import type { Board, GameState, Move } from './board';
import { newSeed } from './gameStorage';
import type { CampaignSave, LongGame } from './gameStorage';
import { levelOf } from './level';
import type { Level } from './level';
import { makeMove, stateAt, timelineOf } from './timeline';

/*
 * A campaign: missions one after another, on patches that stay. Its games are ordinary ones in which animals come
 * by themselves, kept apart from those of the map, so neither can spoil the other. The missions are in the pack,
 * the reasons in docs/game-design.md.
 */

interface Data { species: Species[]; symbiosis: Symbiosis[]; decks: Deck[] }

const FIRST_CREEK_DESCRIPTIONS: Record<string, string> = {
  'bird_great-blue-heron': 'A large heron that waits motionless in shallow water, then strikes at fish, frogs and other small animals. It nests in colonies.',
  'bird_wood-duck': 'A colourful duck that perches on branches and nests in large tree cavities, including those excavated by pileated woodpeckers.',
  'insect_common-whitetail': 'A dragonfly of ponds, slow streams and open fields. Adults catch small flying insects; aquatic young hunt invertebrates and small tadpoles.',
  'mammal_mink': 'A dark-brown swimmer that hunts along streams and ponds for frogs, fish, crayfish, muskrats and other small animals.',
  'plant_black-willow': 'A fast-growing tree of streambanks and floodplains. Its spring catkins provide nectar and pollen for early bees, and its leaves feed many caterpillars.',
  'plant_common-cattail': 'A tall wetland plant with brown seed heads. Its dense stands offer nesting cover for marsh birds, while muskrats use its rhizomes and seed fluff.',
  'plant_fragrant-water-lily': 'A water plant with round floating leaves and large, sweet-smelling white flowers. Turtles and muskrats eat it.',
  'plant_river-birch': 'A birch with peeling, tan bark that grows on riverbanks and floodplains, and moves into ground that floods have opened up.',
  'reptile_painted-turtle': 'A turtle with red-orange markings on its shell. It basks on logs and rocks, eats water plants and small animals, and nests on land.',
};

export const newCampaign = (campaign: Campaign): CampaignSave => ({ id: campaign.id, done: 0, isPlaying: false, chosen: [], from: 0, games: {}, seconds: 0 });

const upstream = (id: string) => id === 'story_fishing' || id === 'story_meadow';

/** Keep the four map positions fixed. Only the order of the last two missions varies. */
export function route(campaign: Campaign, pondFirst?: boolean) {
  if (!pondFirst || campaign.id !== 'first_stream') return campaign.steps;
  return [...campaign.steps.filter(s => s.place !== 'story_meadow'), ...campaign.steps.filter(s => s.place === 'story_meadow')];
}

export function canChoose(campaign: Campaign, done: number, games: CampaignSave['games']) {
  return campaign.id === 'first_stream' && done === campaign.steps.findIndex(s => upstream(s.place))
    && !games.story_fishing && !games.story_meadow;
}

/** Restart one story patch and lock any later patches behind it again. */
export function restartStoryPatch(campaign: Campaign, save: CampaignSave, place: string): CampaignSave {
  // Restarting either completed branch keeps the other branch finished.
  const pondFirst = save.done === campaign.steps.length && upstream(place) ? place === 'story_meadow' : save.pondFirst;
  const firstStep = route(campaign, pondFirst).findIndex(step => step.place === place);
  if (firstStep < 0) return save;
  const games = Object.fromEntries(Object.entries(save.games).filter(([id]) => id !== place));
  return { ...save, ...(pondFirst !== undefined && { pondFirst }), done: Math.min(save.done, firstStep), isPlaying: false, from: 0, games };
}

/** Restart the story map without touching other campaigns or game modes. */
export const restartStoryLevel = (campaign: Campaign): CampaignSave => newCampaign(campaign);

/** The mission that is next, or being played. None when the campaign is complete */
export const stepOf = (campaign: Campaign, save: CampaignSave): CampaignStep | undefined => route(campaign, save.pondFirst)[save.done];

/** A story keeps the difficulty of its first begun patch. */
export const storyLevel = (campaign: Campaign, save: CampaignSave, chosen: Level): Level => {
  const first = campaign.steps.find(step => save.games[step.place]);
  return first ? levelOf(save.games[first.place].seed) : chosen;
};

export function validStoryProgress(campaign: Campaign, save: CampaignSave): boolean {
  const step = stepOf(campaign, save);
  const game = step && save.games[step.place];
  return save.done <= campaign.steps.length
    && route(campaign, save.pondFirst).slice(0, save.done).every(completed => !!save.games[completed.place])
    && (!save.isPlaying || !!game && save.from <= game.moves.length);
}

/** The board of a patch, with the goals of every mission there. Streams and corridors belong to the map, so there are none here */
export function campaignBoard(campaign: Campaign, place: string, game: LongGame, { species, symbiosis, decks }: Data): Board | null {
  const deck = decks.find(d => d.id === place);
  const board = deck ? wildGameIn({ ...deck, opens: undefined, roads: undefined }, species, symbiosis, game.seed, game.rules) : null;
  const withTools = board && (game.rules ?? 0) >= CAMPAIGN_WORK_RULES && deck?.campaign_tools
    ? { ...board, campaignTools: deck.campaign_tools }
    : board;
  const firstCreek = campaign.story && campaign.id === 'first_stream' && place === 'story_creek';
  const storyBoard = withTools && campaign.story
    ? { ...withTools, campaignId: campaign.id, campaignKnownAtStart: game.campaignKnownAtStart ?? [],
      ...(place === 'story_fishing' && { fishingPond: true, setting: { ...withTools.setting, name: 'Fishing pond', icon: '🎣' } }),
      ...(place === 'story_meadow' && { storyMeadow: true }),
      ...((firstCreek || place === 'story_fishing') && { firstStoryCreek: firstCreek, speciesById: new Map([...withTools.speciesById].map(([id, s]) =>
        [id, FIRST_CREEK_DESCRIPTIONS[id] ? { ...s, functional_description: FIRST_CREEK_DESCRIPTIONS[id] } : s])) }) }
    : withTools;
  return storyBoard && campaign.steps.filter(s => s.place === place).reduce((b, s) => {
    if (!campaign.story || (game.rules ?? 0) < STORY_CREEK_RULES || !s.replace_goals || !s.goals || !b.chapters) return withGoals(b, s.chapter, s.goals ?? []);
    const goals = firstCreek && (game.rules ?? 0) >= STORY_BANK_MIX_RULES
      ? s.goals.map(goal => goal.kind === 'bank_kinds' ? { kind: 'bank_mix' as const } : goal)
      : s.goals;
    return { ...b, chapters: b.chapters.map((chapter, i) => i === s.chapter - 1 ? { ...chapter, name: s.name, job: s.before, goals } : chapter) };
  }, storyBoard);
}

/** What happened at the place of a mission since the last visit */
export const eventsOf = (step: CampaignStep, chosen: string[]) =>
  (step.events ?? []).filter(e => (!e.if || chosen.includes(e.if)) && (!e.unless || !chosen.includes(e.unless)));

export interface Effect { place: string; event: EventId; /** Without this choice it happens, with it not */ spares: boolean }
/** What a choice changes in later missions. Taken from their events, so that it can't promise anything else */
export const effectsOf = (campaign: Campaign, option: string): Effect[] =>
  campaign.steps.flatMap(({ place, events = [] }) => events.filter(e => e.if === option || e.unless === option).map(e => ({ place, event: e.event, spares: e.unless === option })));

// Replaying the saved line respects undo and patch restarts. A new game copies
// the result, so later changes to the campaign cannot affect its replay.
export function storyTools(campaign: Campaign, save: CampaignSave, data: Data): CampaignWork[] | null {
  const known = new Set<CampaignWork>();
  for (const [place, previous] of Object.entries(save.games)) {
    const board = campaignBoard(campaign, place, previous, data);
    const line = board && timelineOf(board, previous.moves);
    if (!line) return null;
    for (const work of stateAt(line).campaignKnown ?? []) known.add(work);
  }
  return [...known];
}

/** Opens the patch of the next mission: a new one, or the one that was left, with what happened there since */
export function beginStep(campaign: Campaign, save: CampaignSave, data: Data, level: Level = 'usual', selected?: string): CampaignSave | null {
  if (selected && canChoose(campaign, save.done, save.games)) save = { ...save, pondFirst: selected === 'story_fishing' };
  if (selected && stepOf(campaign, save)?.place !== selected) return null;
  if (campaign.story && !validStoryProgress(campaign, save)) return null;
  const step = stepOf(campaign, save);
  if (!step) return null;
  const known = campaign.story && !save.games[step.place] ? storyTools(campaign, save, data) : [];
  if (!known) return null;
  const game = save.games[step.place] ?? {
    seed: newSeed(step.start, false, campaign.story ? storyLevel(campaign, save, level) : 'usual'), moves: [], rules: LONG_RULES,
    ...(campaign.story && { campaignKnownAtStart: [...known] }),
  };
  const board = campaignBoard(campaign, step.place, game, data);
  let line = board && timelineOf(board, game.moves);
  if (!board || !line) return null;
  if (isOver(stateAt(line))) line = makeMove(board, line, { type: 'goOn' })!;
  for (const { event } of eventsOf(step, save.chosen)) line = makeMove(board, line, { type: 'event', id: event }) ?? line;
  return { ...save, isPlaying: true, from: line.moves.length, games: { ...save.games, [step.place]: { ...game, moves: [...line.moves] } } };
}

export const isStepDone = (step: CampaignStep, state: GameState) => isOver(state) && (state.long!.chapter ?? 0) >= step.chapter;

/** What an ending means for later missions, besides what the player chooses */
const outcomesOf = (board: Board, state: GameState): Outcome[] =>
  (state.water !== undefined && state.water > 0 && damBuilders(board, state) >= BEAVERS_DAM ? ['dam_holds'] : []);

/** Closes a mission. A dam can be lost again later, so its outcome is that of the last visit */
export function finishStep(step: CampaignStep, save: CampaignSave, board: Board, state: GameState, choice?: string): CampaignSave {
  const kept = state.water === undefined ? save.chosen : save.chosen.filter(id => id !== 'dam_holds');
  return { ...save, done: save.done + 1, isPlaying: false, chosen: [...kept, ...outcomesOf(board, state), ...(step.choice && choice ? [choice] : [])] };
}

/** Back to how the mission began, with the same news */
export const retryStep = (step: CampaignStep, save: CampaignSave): CampaignSave => {
  const game = save.games[step.place];
  return { ...save, games: { ...save.games, [step.place]: { ...game, moves: game.moves.slice(0, save.from) } } };
};

export const turnsIn = (moves: readonly Move[]) => moves.filter(m => m.type === 'end').length;
