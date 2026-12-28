import { useDataset } from '../hooks/useDataset';
import { webIn } from '../lib/decks';
import { getCommonName, habitatLabel } from '../lib/labels';
import type { Deck } from '../types';

export default function PlaceNeed({ place, id }: { place: Deck; id: string }) {
  const { species, symbiosis } = useDataset();
  const { needs, depth, byId } = webIn(place, species, symbiosis);
  const local = byId.get(id);
  if (!local) return null;
  if (place.grazer === id) return <p>The herd needs room and plants to browse.</p>;
  const examples = (needs.get(id) ?? []).flatMap(need => {
    const provider = need.providers.find(p => depth.has(p));
    return provider ? [need.phrase + ' ' + getCommonName(byId.get(provider)!.common_name)] : [];
  });
  if (examples.length) return <p>For example, it {examples.join(' and ')}.</p>;
  const habitat = local.habitat?.[0];
  return <p>{habitat ? 'Habitat · ' + habitatLabel(habitat) : 'Needs a suitable patch.'}</p>;
}
