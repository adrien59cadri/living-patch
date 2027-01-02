// Only raise the current version. Every save from 24 onward keeps its original rules.
export const OLDEST_RULES = 24;
export const LONG_RULES = 41;
export const HERD_EFFORT_RULES = 41;
export const SKIRMISH_TOOLS_RULES = 40;
export const HAND_WEEDING_RULES = 39;
export const FLOOD_RULES = 38;
/** From here on, enough native plants smother weeds */
export const SMOTHER_RULES = 25;
/** From here on, a plant is on offer for as long as there are any in the pile */
export const PLANT_RULES = 25;
/** From here on, changing land must still be a pond or an open field to finish */
export const LAND_GOALS_RULES = 27;
/** From here on, only invaders that stay through the turn interrupt the clear goal */
export const STAYING_INVADERS_RULES = 28;
/** From here on, story campaign decks can restrict and teach work. */
export const CAMPAIGN_WORK_RULES = 29;
/** From here on, a place can set its own interval between invaders. */
export const PATCH_PRESSURE_RULES = 30;
/** From here on, crowded meadow plants slow trees and thicket removes open-land plants gradually. */
export const THICKET_PLANT_RULES = 31;
/** From here on, story patches can have their own exact goals and quiet turns. */
export const STORY_CREEK_RULES = 32;
/** From here on, the dry story creek has its own thicket and beaver-built water. */
export const DRY_CREEK_RULES = 33;
/** From here on, the first story creek has no beavers in its deal. */
export const STORY_CREEK_NO_BEAVERS_RULES = 34;
/** From here on, the dry story creek deals its available water-dependent species. */
export const DRY_CREEK_DEAL_RULES = 35;
/** From here on, new weed arrivals do not interrupt story goal counters. */
export const STORY_WEED_ARRIVAL_RULES = 36;
/** From here on, the first story creek asks for a sourced mix of bank plants. */
export const STORY_BANK_MIX_RULES = 37;
/** From here on, a meadow left alone grows past young woods. Above LONG_RULES until task 82 is complete, so no game has it yet */
export const WOOD_RULES = LONG_RULES + 1;
export const playable = (rules: unknown): rules is number =>
  typeof rules === 'number' && Number.isInteger(rules) && rules >= OLDEST_RULES && rules <= LONG_RULES;
