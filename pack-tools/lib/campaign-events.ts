/**
 * What can happen in a patch between two visits of a campaign. The app has the rule for each (`lib/events.ts`).
 * Saved games name them by their place in this list, so only add at the end.
 */
export const EVENT_IDS = ['volunteers', 'hunters', 'seedlings', 'slow_water', 'crew', 'deer_came', 'weeds_came'] as const;
export type EventId = (typeof EVENT_IDS)[number];

/** What the app itself notes when a mission ends, for later ones to depend on */
export const OUTCOMES = ['dam_holds'] as const;
export type Outcome = (typeof OUTCOMES)[number];
