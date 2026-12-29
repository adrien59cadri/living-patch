import type { Research } from '../types';

export const RESEARCH_STEPS = { idea: '💡 Idea', started: '🔎 In research', done: '📋 Researched' };
export const stepOf = (research?: Research) => research?.step ?? 'idea';

/** How far a place is that can't be played yet, for its spot on the map */
export const researchLabel = (research?: Research) => RESEARCH_STEPS[stepOf(research)];
