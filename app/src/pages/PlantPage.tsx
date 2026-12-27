import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDataset } from '../hooks/useDataset';
import { rankPlants } from '../lib/planting';
import type { PlantRanking } from '../lib/planting';
import { regionsOf, occurrencesOf } from '../lib/occurrences';
import { PLANT_FORMS } from '../lib/designTokens';
import { LIGHTS } from '../../../pack-tools/lib/vocabulary';
import type { Light } from '../../../pack-tools/lib/vocabulary';
import { areaLabel, formLabel, getCommonName, habitatLabel, lightWords } from '../lib/labels';

const PAGE_SIZE = 10;

function Select({ label, value, options, labelOf, onChange }: {
  label: string; value: string; options: string[]; labelOf: (v: string) => string; onChange: (v: string) => void;
}) {
  return (
    <label className="text-xs text-stone-600">
      <span className="block mb-1 font-medium">{label}</span>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm text-stone-800"
      >
        <option value="">Any</option>
        {options.map(o => <option key={o} value={o}>{labelOf(o)}</option>)}
      </select>
    </label>
  );
}

function PlantCard({ ranking, rank }: { ranking: PlantRanking; rank: number }) {
  const [open, setOpen] = useState(false);
  const { plant, supports } = ranking;
  const critical = supports.filter(s => s.strength === 'critical');
  const name = getCommonName(plant.common_name);

  return (
    <li className="rounded-lg border border-stone-200 bg-white p-4">
      <div className="flex gap-3">
        <span className="text-lg font-semibold text-stone-400 w-6 text-right shrink-0">{rank}</span>
        <div className="flex-1 min-w-0">
          <Link to={`/species/${plant.id}`} className="font-medium text-emerald-700 hover:underline">{name}</Link>
          <span className="ml-2 text-xs text-stone-500">{formLabel(plant.form)}</span>
          <p className="text-sm text-stone-700 mt-0.5">
            Supports {supports.length} animal{supports.length === 1 ? '' : 's'}
          </p>
          {plant.light && <p className="text-xs text-stone-600 mt-0.5"><span aria-hidden="true">☀️</span> Grows in {lightWords(plant.light)}</p>}
          {critical.length > 0 && (
            <p className="text-xs text-stone-500 mt-0.5">
              Critical for {critical.map(s => getCommonName(s.species.common_name)).join(', ')}
            </p>
          )}
          <button
            onClick={() => setOpen(o => !o)}
            aria-expanded={open}
            aria-label={`${open ? 'Hide' : 'Show'} animals supported by ${name}`}
            className="mt-1 text-xs text-emerald-700 hover:underline"
          >
            {open ? 'Hide animals' : 'Show animals'}
          </button>
          {open && (
            <ul className="mt-2 space-y-1 text-sm text-stone-600">
              {supports.map(({ species, phrase }) => (
                <li key={species.id}>
                  {phrase}{' '}
                  <Link to={`/species/${species.id}`} className="text-emerald-700 hover:underline">
                    {getCommonName(species.common_name)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </li>
  );
}

export default function PlantPage() {
  const { species, symbiosis } = useDataset();
  const [chosenRegion, setRegion] = useState('');
  const [habitat, setHabitat] = useState('');
  const [form, setForm] = useState('');
  const [light, setLight] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);

  const regions = useMemo(() => [...new Set(species.flatMap(regionsOf))].sort(), [species]);
  // "Native" only means something in one place, so a region is always selected.
  const region = regions.includes(chosenRegion) ? chosenRegion : regions.includes('northeast_pa') ? 'northeast_pa' : regions[0] ?? '';

  const everyPlant = useMemo(() => rankPlants(species, symbiosis, { region }), [species, symbiosis, region]);
  const forms = [...new Set(everyPlant.map(r => r.plant.form))].filter(f => PLANT_FORMS.has(f)).sort();
  const habitats = [...new Set(everyPlant.flatMap(r =>
    occurrencesOf(r.plant).filter(o => o.region === region).flatMap(o => o.habitat ?? []),
  ))].sort();
  const ranked = rankPlants(species, symbiosis, { region, habitat: habitat || undefined, form: form || undefined })
    .filter(({ plant }) => !light || (plant.light as string[] | undefined)?.includes(light));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-stone-800">What should I plant?</h1>
        <p className="text-sm text-stone-600 mt-1">
          Native plants of {areaLabel(region)}, ranked by how many animals in this app rely on them.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {regions.length > 1 && (
          <label className="text-xs text-stone-600">
            <span className="block mb-1 font-medium">Region</span>
            <select
              value={region}
              onChange={e => { setRegion(e.target.value); setHabitat(''); setForm(''); }}
              className="rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm text-stone-800"
            >
              {regions.map(r => <option key={r} value={r}>{areaLabel(r)}</option>)}
            </select>
          </label>
        )}
        <Select label="Where it will grow" value={habitat} options={habitats} labelOf={habitatLabel} onChange={setHabitat} />
        <Select label="Light" value={light} options={Object.keys(LIGHTS)} labelOf={l => LIGHTS[l as Light].label} onChange={setLight} />
        <Select label="Kind of plant" value={form} options={forms} labelOf={formLabel} onChange={setForm} />
      </div>

      {ranked.length === 0 ? (
        <p className="py-8 text-center text-sm text-stone-500">No plants match. Try a different place, light or kind of plant.</p>
      ) : (
        <ol className="space-y-2">
          {ranked.slice(0, limit).map((ranking, i) => (
            <PlantCard key={ranking.plant.id} ranking={ranking} rank={i + 1} />
          ))}
        </ol>
      )}
      {ranked.length > limit && (
        <button onClick={() => setLimit(l => l + PAGE_SIZE)} className="text-sm text-emerald-700 hover:underline">
          Show more plants
        </button>
      )}

      <p className="text-xs text-stone-500">
        Counts only the relationships recorded here, so a low rank can simply mean a plant is less documented.
        Light is what NC State University says for gardens. Check mature size and soil before you plant.
      </p>
    </div>
  );
}
