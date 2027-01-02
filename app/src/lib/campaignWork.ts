import type { CampaignWork } from '../../../pack-tools/lib/vocabulary';
import type { ActionId } from './actions';
import type { Board, GameState, Move } from './board';
import { HAND_WEEDING_RULES, HERD_EFFORT_RULES } from './rules';

export const CAMPAIGN_NEEDS = {
  runoff_cut: ['volunteer'],
  skim: ['volunteer'],
  landing: ['volunteer'],
  mow_part: ['volunteer'],
  mow_plan: ['volunteer', 'mow_part'],
  crew: ['volunteer', 'pull'],
  hunt: ['volunteer', 'cull'],
} as const satisfies Partial<Record<CampaignWork, readonly CampaignWork[]>>;

const needs: Partial<Record<CampaignWork, readonly CampaignWork[]>> = CAMPAIGN_NEEDS;

export const isActionId = (id: Move['type']): id is ActionId =>
  !['add', 'swap', 'end', 'goOn', 'wish', 'raise', 'event'].some(other => other === id);

const taughtAt = {
  volunteer: 'the creek', pull: 'the creek', crew: 'the creek', cull: 'the creek', hunt: 'the creek',
  mow_part: 'the dry creek', fence: 'the dry creek', mow_plan: 'the meadow',
  runoff_cut: 'the fishing pond', skim: 'the fishing pond', landing: 'the fishing pond',
} satisfies Record<CampaignWork, string>;

export function skirmishBlock(board: Board, id: ActionId): string | undefined {
  const known = board.skirmishTools;
  if (!known || !Object.hasOwn(taughtAt, id)) return;
  const work = id as CampaignWork;
  if (!known.includes(work)) return 'Learn it at ' + taughtAt[work] + ' in the story campaign';
}

/** Why campaign work cannot be done, independent of price or the state of the land. */
export function campaignBlock(board: Board, state: GameState, id: ActionId): string | undefined {
  const tools = board.campaignTools;
  if (!tools) return skirmishBlock(board, id);
  const offered = tools.available.find(tool => tool === id);
  if (!offered) return tools.absent.find(tool => tool.id === id)?.reason ?? 'Not offered in this patch';
  if (board.dryCreek && offered === 'cull' && state.culls > 0) return 'Only one hunt is permitted here';
  if (offered === 'mow_plan' && (state.meadow?.cuts ?? 0) < 3) return 'Finish one rotation here first';
  if (offered === 'cull' && (board.rules ?? 0) < HERD_EFFORT_RULES && !state.volunteers) return 'Invite volunteers first';
  if (offered === 'pull' && (board.rules ?? 0) < HAND_WEEDING_RULES && !state.volunteers) return 'Invite volunteers first';
  const missing = needs[offered]?.find(need => need === 'volunteer' ? state.volunteers === 0 : !state.campaignKnown?.includes(need));
  if (missing === 'volunteer') return 'Invite volunteers first';
  if (missing === 'pull') return 'Pull a weed first';
  if (missing === 'cull') return 'Reduce the herd once first';
  return undefined;
}
