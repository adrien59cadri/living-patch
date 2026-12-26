import type { Species, Symbiosis } from '../types';

/** How many other loaded species each species is linked to, whatever the kind of link. Groups don't count. */
export function countConnections(species: Species[], symbiosis: Symbiosis[]): Map<string, number> {
  const partners = new Map(species.map(s => [s.id, new Set<string>()]));
  for (const { source, targets } of symbiosis) {
    for (const target of targets) {
      if (source === target || !partners.has(source) || !partners.has(target)) continue;
      partners.get(source)!.add(target);
      partners.get(target)!.add(source);
    }
  }
  return new Map([...partners].map(([id, others]) => [id, others.size]));
}
