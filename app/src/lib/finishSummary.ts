import { LAND_GOALS_RULES } from './rules';
import type { SettingId } from './settings';

/** Describe only goals required at the end of chapter four under these rules. */
export function finishSummary(land: SettingId | null, rules: number, reef: boolean): string {
  if (reef) return 'Finish with older oysters and wild young, after surveys and turns without deliveries. If all oysters die or more are brought in, the run starts again.';
  if (rules >= LAND_GOALS_RULES && land === 'old_field') return 'Finish with the field open. If it becomes a thicket, mow it back.';
  if (rules >= LAND_GOALS_RULES && land === 'beaver_pond') return 'Finish with the pond and its beavers. If the water falls below marsh, mend the dam and feed the beavers.';
  return 'Finish with the land looked after and most species still here after five turns without your help. If too many leave, bring more back.';
}
