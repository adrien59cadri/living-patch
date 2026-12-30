// Only raise the current version. Every save from 24 onward keeps its original rules.
export const OLDEST_RULES = 24;
export const LONG_RULES = 25;
/** From here on, enough native plants smother weeds */
export const SMOTHER_RULES = 25;
export const playable = (rules: unknown): rules is number =>
  typeof rules === 'number' && Number.isInteger(rules) && rules >= OLDEST_RULES && rules <= LONG_RULES;
