import { useState, Suspense, lazy } from 'react';
import type { Species, Symbiosis } from '../types';
import type { RelatedEntry } from '../lib/relationships';
import { getHabitatNeighborsByCategory } from '../lib/relationships';
import { getCommonName, getAltNames, lightWords } from '../lib/labels';
import { LANGUAGES } from '../../../pack-tools/lib/vocabulary';
import { getFormIcon } from '../lib/designTokens';
import { LifeStageRow } from './LifeStageRow';
import { KeyRelationshipsSection } from './KeyRelationshipsSection';
import { ImpactSection } from './ImpactSection';
import { TaxonomyRelatedGrid } from './TaxonomyRelatedGrid';
import { HabitatNeighborsSection } from './HabitatNeighborsSection';
import { LogSightingButton } from './LogSightingButton';
import { TagRow } from './TagRow';
import { FamiliarityBadgesRow } from './FamiliarityBadgesRow';
import { RecentSightings } from './RecentSightings';
import { SightingModal } from './SightingModal';

// Lazy load DiagramCard to avoid loading ForceGraph2D and THREE.js until needed
const DiagramCard = lazy(async () => {
  const module = await import('./DiagramCard');
  return { default: module.DiagramCard };
});

interface Props {
  species: Species;
  symbiotes: RelatedEntry[];
  habitatNeighbors: Species[];
  related: RelatedEntry[];
  speciesById?: Map<string, Species>;
  taxonomicGroupIds?: Set<string>;
  /** All interactions, for the "what if it disappeared" section */
  symbiosis?: Symbiosis[];
  /** How many other species it is linked to */
  links?: number;
}

export function SpeciesCard({ species, symbiotes, habitatNeighbors, related, speciesById, taxonomicGroupIds, symbiosis, links }: Props) {
  const [showScientificName, setShowScientificName] = useState(false);
  const [sightingModalOpen, setSightingModalOpen] = useState(false);
  // Remember which photo failed, so another species' photo is still tried
  const [failedPhoto, setFailedPhoto] = useState<string>();
  const photo = species.image?.url;
  const stages = species.life_stages ?? [];

  const habitatNeighborCategories = getHabitatNeighborsByCategory(habitatNeighbors);

  return (
    <div className="space-y-6">
      {/* 1. Hero photo area */}
      <div className="w-full h-48 bg-stone-100 rounded-xl flex items-center justify-center text-stone-300 overflow-hidden">
        {photo && photo !== failedPhoto ? (
          <img
            src={photo}
            alt={getCommonName(species.common_name)}
            loading="lazy"
            onError={() => setFailedPhoto(photo)}
            className="max-w-full max-h-full object-contain"
          />
        ) : (
          <span className="text-5xl" aria-hidden="true">{photo ? getFormIcon(species.form) : '📷'}</span>
        )}
      </div>

      {/* Image credit */}
      {species.image?.author && (
        <div className="text-xs text-stone-400 -mt-4 text-right">
          <p>Photo: {species.image.author}</p>
          {species.image.source_url && (
            <p>
              <a href={species.image.source_url} target="_blank" rel="noopener noreferrer" className="underline hover:text-stone-600">{new URL(species.image.source_url).hostname === 'commons.wikimedia.org' ? 'Wikimedia Commons' : 'Wikipedia'} ↗</a>
            </p>
          )}
        </div>
      )}

      {/* 2. Name block */}
      <div>
        <div>
          <h1 className="text-2xl font-bold text-stone-800 leading-tight">
            {getCommonName(species.common_name)}
          </h1>
          {showScientificName && species.latin_name && (
            <p className="text-sm text-stone-600 mt-1 italic">
              {species.latin_name}
            </p>
          )}
        </div>
        {species.latin_name && (
          <button
            onClick={() => setShowScientificName(!showScientificName)}
            className="text-sm text-emerald-600 hover:text-emerald-700 mt-2 font-medium"
          >
            {showScientificName ? '− Scientific name' : '+ Scientific name'}
          </button>
        )}
        {getAltNames(species.common_name).map(({ lang, name }) => (
          <p key={lang} lang={lang} className="text-sm text-stone-500 italic mt-1">
            {LANGUAGES[lang].label}: {name}
          </p>
        ))}
      </div>

      {/* 3. Tags row */}
      <TagRow species={species} linkable links={links} />

      {/* 4. Functional description */}
      <p className="text-stone-600 text-sm leading-relaxed">
        {species.functional_description}
      </p>
      {species.light && (
        <p className="text-stone-600 text-sm">
          <span aria-hidden="true">☀️</span> Grows in {lightWords(species.light)}. <a href="https://plants.ces.ncsu.edu/" target="_blank" rel="noopener noreferrer" className="text-xs underline">NC State, for gardens ↗</a>
        </p>
      )}

      {/* 5. Life stages */}
      {stages.length > 0 && (
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-stone-400 mb-3">
            Life Stages
          </div>
          <LifeStageRow stages={stages} />
        </div>
      )}

      {/* 6. Symbiotes */}
      <KeyRelationshipsSection key={`relationships-${species.id}`} related={symbiotes} speciesById={speciesById} taxonomicGroupIds={taxonomicGroupIds} />

      {/* 6.2. What if it disappeared? */}
      {symbiosis && speciesById && (
        <ImpactSection key={`impact-${species.id}`} species={species} symbiosis={symbiosis} speciesById={speciesById} />
      )}

      {/* 6.5. Relationship Diagram */}
      <Suspense fallback={<div className="text-center text-stone-500 py-4">Loading diagram...</div>}>
        <DiagramCard speciesId={species.id} />
      </Suspense>

      {/* 7. Habitat neighbors (organized by category) */}
      <HabitatNeighborsSection categories={habitatNeighborCategories} speciesId={species.id} />

      {/* 8. Related by taxonomy */}
      <TaxonomyRelatedGrid related={related} speciesId={species.id} />

      {/* 9. Life list: familiarity badges + recent sightings */}
      <div className="space-y-4 pt-2 border-t border-stone-100">
        <FamiliarityBadgesRow speciesId={species.id} />
        <RecentSightings speciesId={species.id} />
        <LogSightingButton onClick={() => setSightingModalOpen(true)} />
      </div>

      {/* 10. Sighting modal */}
      {sightingModalOpen && (
        <SightingModal
          speciesId={species.id}
          speciesName={getCommonName(species.common_name)}
          onClose={() => setSightingModalOpen(false)}
        />
      )}
    </div>
  );
}

