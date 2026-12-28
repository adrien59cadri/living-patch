import { HABITATS } from '../../../pack-tools/lib/vocabulary';
import { useDataset } from '../hooks/useDataset';
import { habitatLabel } from '../lib/labels';

const habitats = Object.keys(HABITATS);

export function SightingHabitat({ speciesId, value, onChange }: {
  speciesId: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const { speciesById } = useDataset();
  const usual = new Set<string>(speciesById.get(speciesId)?.habitat);
  return <label className="block text-xs font-semibold text-stone-600">
    Habitat (optional)
    <select value={value} onChange={e => onChange(e.target.value)}
      className="mt-1 block w-full min-w-0 rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm font-normal">
      <option value="">Unspecified</option>
      {value && !habitats.includes(value) && <option value={value}>{value}</option>}
      {[...usual, ...habitats.filter(h => !usual.has(h))].map(h =>
        <option key={h} value={h}>{habitatLabel(h)}</option>)}
    </select>
  </label>;
}
