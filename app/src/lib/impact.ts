import { INTERACTION_VERBS, wordsOf } from '../../../pack-tools/lib/interactions';
import type { Species, Symbiosis } from '../types';

/**
 * severe    loses something critical and has no recorded alternative — may disappear too
 * strained  loses something it relies on
 * minor     loses one of several options
 */
export type ImpactLevel = 'severe' | 'strained' | 'minor';

export interface Impact {
  species: Species;
  level: ImpactLevel;
  /** 1 = hit directly by the loss, 2 = hit because a severe case disappeared, … */
  wave: number;
  /** The lost species that causes this impact */
  lost: Species;
  /** Reads as "<species> <phrase> <lost>" */
  phrase: string;
  notes: string;
  /** How many recorded alternatives are left for the same need */
  alternatives: number;
}

export interface LossResult {
  impacts: Impact[];
  /** Species the lost one ate, suppressed or competed with */
  released: Species[];
}

interface Need {
  phrase: string;
  options: { providers: string[]; symbiosis: Symbiosis }[];
}

const LEVEL_ORDER: Record<ImpactLevel, number> = { severe: 0, strained: 1, minor: 2 };
const RELEASING = new Set(['predation', 'parasitism', 'herbivory', 'competition', 'amensalism']);

/**
 * What each species needs, grouped so that interchangeable providers sit together:
 * every plant a caterpillar can grow on is one need with several options.
 */
function collectNeeds(symbiosis: Symbiosis[]): Map<string, Need[]> {
  const needs = new Map<string, Map<string, Need>>();
  const add = (dependent: string, key: string, phrase: string, providers: string[], sym: Symbiosis) => {
    const own = needs.get(dependent) ?? new Map<string, Need>();
    const need = own.get(key) ?? { phrase, options: [] };
    need.options.push({ providers, symbiosis: sym });
    own.set(key, need);
    needs.set(dependent, own);
  };

  for (const sym of symbiosis) {
    const { dependency, label, inverse } = INTERACTION_VERBS[sym.verb];
    if (dependency === 'none') continue;
    add(sym.source, `${sym.verb}:source`, label, sym.targets, sym);
    if (dependency === 'both') {
      for (const target of sym.targets) add(target, `${sym.verb}:target`, inverse, [sym.source], sym);
    }
  }
  return new Map([...needs].map(([id, own]) => [id, [...own.values()]]));
}

function assessNeed(need: Need, gone: Set<string>) {
  const remaining = new Set(need.options.flatMap(o => o.providers).filter(id => !gone.has(id))).size;
  let worst: { level: ImpactLevel; lostId: string; symbiosis: Symbiosis } | null = null;

  for (const { providers, symbiosis } of need.options) {
    const lostId = providers.find(id => gone.has(id));
    if (!lostId) continue;

    const needsEvery = symbiosis.fulfillment === 'all';
    const optionSurvives = !needsEvery && providers.some(id => !gone.has(id));
    let level: ImpactLevel;
    if (optionSurvives) level = 'minor';
    else if (remaining > 0 && !needsEvery) level = symbiosis.strength === 'critical' ? 'strained' : 'minor';
    else level = ({ critical: 'severe', important: 'strained', incidental: 'minor' } as const)[symbiosis.strength];

    if (!worst || LEVEL_ORDER[level] < LEVEL_ORDER[worst.level]) worst = { level, lostId, symbiosis };
  }
  // "Eats eggs of", when that is all this link is about
  const phrase = worst?.symbiosis.takes ? wordsOf(worst.symbiosis).label : need.phrase;
  return worst && { ...worst, phrase, alternatives: remaining };
}

/**
 * Follow the recorded relationships outward from one species disappearing.
 * Only severe impacts carry on to the next wave.
 */
export function simulateLoss(
  focalId: string,
  symbiosis: Symbiosis[],
  speciesById: Map<string, Species>,
): LossResult {
  const needs = collectNeeds(symbiosis);
  const gone = new Set([focalId]);
  // Losing a whole group means losing its members.
  for (const species of speciesById.values()) {
    if (species.taxonomic_group === focalId) gone.add(species.id);
  }
  const initiallyGone = new Set(gone);
  const impacts = new Map<string, Impact>();

  for (let wave = 1; ; wave++) {
    const newlyGone: string[] = [];
    for (const [id, own] of needs) {
      const species = speciesById.get(id);
      if (!species || gone.has(id)) continue;

      const worst = own
        .map(need => assessNeed(need, gone))
        .filter(result => result !== null)
        .sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level])[0];
      if (!worst) continue;

      const previous = impacts.get(id);
      if (previous && LEVEL_ORDER[previous.level] <= LEVEL_ORDER[worst.level]) continue;
      impacts.set(id, {
        species,
        level: worst.level,
        wave,
        lost: speciesById.get(worst.lostId) ?? species,
        phrase: worst.phrase,
        notes: worst.symbiosis.notes,
        alternatives: worst.alternatives,
      });
      if (worst.level === 'severe') newlyGone.push(id);
    }
    if (newlyGone.length === 0) break;
    for (const id of newlyGone) gone.add(id);
  }

  const released = new Map<string, Species>();
  for (const sym of symbiosis) {
    if (!RELEASING.has(sym.type)) continue;
    const freed = initiallyGone.has(sym.source)
      ? sym.targets
      : sym.type === 'competition' && sym.targets.some(id => initiallyGone.has(id)) ? [sym.source] : [];
    for (const id of freed) {
      const species = speciesById.get(id);
      if (species && !initiallyGone.has(id) && !impacts.has(id)) released.set(id, species);
    }
  }

  return {
    impacts: [...impacts.values()].sort(
      (a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level] || a.wave - b.wave,
    ),
    released: [...released.values()],
  };
}
