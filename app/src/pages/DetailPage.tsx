import { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { useDataset } from '../hooks/useDataset';
import { getRelatedEntries, getSymbiotes, getHabitatNeighbors } from '../lib/relationships';
import { regionsOf, viewInRegion } from '../lib/occurrences';
import { areaLabel } from '../lib/labels';
import { RealLinks } from '../components/RealLinks';
import { SpeciesCard } from '../components/SpeciesCard';

export default function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const { species, speciesById, symbiosisBySpeciesId, relationsBySpeciesId, taxonomicGroupIds, symbiosis, connections, currentIdByAlias, decks } = useDataset();
  const [region, setRegion] = useState<string | null>(null);

  const currentSpecies = id ? speciesById.get(id) : undefined;
  const currentId = id ? currentIdByAlias.get(id) : undefined;

  if (!currentSpecies && currentId) return <Navigate to={`/species/${currentId}`} replace />;

  if (!currentSpecies) {
    return (
      <div className="text-center py-12 space-y-3">
        <p className="text-stone-400">Species not found.</p>
        <Link to="/species" className="text-emerald-600 hover:underline text-sm">
          ← Back to list
        </Link>
      </div>
    );
  }

  const symbiotes = getSymbiotes(
    currentSpecies.id,
    symbiosisBySpeciesId,
    speciesById,
    taxonomicGroupIds
  );

  const habitatNeighbors = getHabitatNeighbors(
    currentSpecies.id,
    species,
    speciesById,
    symbiosisBySpeciesId
  );

  const related = getRelatedEntries(
    currentSpecies.id,
    symbiosisBySpeciesId,
    relationsBySpeciesId,
    speciesById,
    taxonomicGroupIds
  );

  const regions = regionsOf(currentSpecies);
  const shownRegion = region && regions.includes(region) ? region : regions[0];

  return (
    <div className="space-y-4">
      <Link
        to="/species"
        className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-stone-700 no-underline"
      >
        ← All species
      </Link>
      {regions.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Region">
          {regions.map(r => (
            <button
              key={r}
              onClick={() => setRegion(r)}
              aria-pressed={r === shownRegion}
              className={`text-xs px-2 py-0.5 rounded-full transition-colors ${
                r === shownRegion ? 'bg-sky-600 text-white' : 'bg-sky-100 text-sky-800 hover:bg-sky-200'
              }`}
            >
              {areaLabel(r)}
            </button>
          ))}
        </div>
      )}
      <SpeciesCard
        links={connections.get(currentSpecies.id)}
        species={viewInRegion(currentSpecies, shownRegion)}
        symbiosis={symbiosis}
        symbiotes={symbiotes}
        habitatNeighbors={habitatNeighbors}
        related={related}
        speciesById={speciesById}
        taxonomicGroupIds={taxonomicGroupIds}
      />
      <RealLinks species={currentSpecies} decks={decks} />
    </div>
  );
}
