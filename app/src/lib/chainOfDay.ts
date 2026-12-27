import type { Species, Symbiosis } from '../types';
import { seededRandom } from './random';

const EATS = new Set(['eats', 'eats_plant', 'eats_seeds', 'eats_fruit', 'raises_young_on']);
const LENGTH = 4;

/**
 * Four species that feed each other, from a plant up, for one day. Taken from the links in the data, so each step
 * has a source. Only native species with a photo that most people may know.
 */
export function chainOfDay(species: Species[], symbiosis: Symbiosis[], region: string, seed: string): Species[] | null {
  const shown = new Map(species.filter(s => s.region === region && !s.status && s.image?.url && s.familiarity !== 'discovery').map(s => [s.id, s]));
  const eaters = new Map<string, Set<string>>();
  for (const { source, verb, targets, regions } of symbiosis) {
    if (!EATS.has(verb) || !shown.has(source) || (regions && !regions.includes(region))) continue;
    for (const target of targets) if (shown.has(target)) eaters.set(target, (eaters.get(target) ?? new Set()).add(source));
  }
  const random = seededRandom(`${seed}/chain`);
  const shuffled = (ids: string[]) => ids.map(id => ({ id, at: random() })).sort((a, b) => a.at - b.at).map(({ id }) => id);
  const climb = (chain: string[]): string[] | null => {
    if (chain.length === LENGTH) return chain;
    for (const next of shuffled([...(eaters.get(chain[chain.length - 1]) ?? [])].filter(id => !chain.includes(id)).sort())) {
      const found = climb([...chain, next]);
      if (found) return found;
    }
    return null;
  };
  for (const plant of shuffled([...eaters.keys()].filter(id => shown.get(id)!.ecological_role === 'producer').sort())) {
    const chain = climb([plant]);
    if (chain) return chain.map(id => shown.get(id)!);
  }
  return null;
}
