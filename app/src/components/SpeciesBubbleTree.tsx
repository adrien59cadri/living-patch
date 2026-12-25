import { useMemo } from 'react';
import type { Species, Symbiosis } from '../types';
import RelationshipBubbleTree from './RelationshipBubbleTree';

interface Props {
  focalId: string;
  data: { species: Species[]; symbiosis: Symbiosis[] };
  onNodeClick?: (speciesId: string) => void;
  width?: number;
  height?: number;
  /** 1 for the species page, 2 for the full diagram */
  maxDepth?: 1 | 2 | 3;
}

/** The relationship diagram for a plain list of species and relationships. */
export function SpeciesBubbleTree({ data: { species, symbiosis }, ...rest }: Props) {
  const speciesById = useMemo(() => new Map(species.map(s => [s.id, s])), [species]);
  const symbiosisBySpeciesId = useMemo(() => {
    const index = new Map<string, Symbiosis[]>();
    for (const entry of symbiosis) {
      for (const id of [entry.source, ...entry.targets]) {
        const list = index.get(id);
        if (list) list.push(entry);
        else index.set(id, [entry]);
      }
    }
    return index;
  }, [symbiosis]);

  return <RelationshipBubbleTree speciesById={speciesById} symbiosisBySpeciesId={symbiosisBySpeciesId} {...rest} />;
}

export default SpeciesBubbleTree;
