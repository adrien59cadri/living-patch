import { Link } from 'react-router-dom';
import type { Species } from '../types';
import type { RelatedEntry } from '../lib/relationships';
import { EvidenceNote } from './EvidenceNote';
import { KeystoneBadge } from './KeystoneBadge';
import { ConservationBadge } from './ConservationBadge';
import { formLabel, getCommonName } from '../lib/labels';
import { useUserPreferences } from '../hooks/useUserPreferences';
import { SpeciesTierBadge } from './SpeciesTierBadge';
import { useSpeciesTier, useSpeciesSightingCount } from '../hooks/useLifeList';

interface Props {
  species: Species;
  related?: RelatedEntry;
  isGroup?: boolean;
  /** How many species it is linked to, when the list is about that */
  links?: number;
}

export function SpeciesTile({ species, related, isGroup, links }: Props) {
  // Determine if this is a group: explicit prop > related.isGroup > false
  const actualIsGroup = isGroup ?? related?.isGroup ?? false;

  // Choose description text based on whether we have relationship data
  const description = related?.notes ?? species.functional_description;

  const { preferences } = useUserPreferences();
  const tier = useSpeciesTier(species.id);
  const sightingCount = useSpeciesSightingCount(species.id);

  const inner = (
    <div
      className={[
        'rounded-lg border flex items-center gap-2 transition-all',
        actualIsGroup
          ? 'border-stone-100 bg-stone-50 opacity-70 p-4'
          : 'border-stone-200 bg-white hover:border-emerald-300 hover:shadow-sm pl-2 pt-2 pb-2 pr-4',
      ].join(' ')}
    >
      {!actualIsGroup && preferences.showThumbnailsInList && (
        <div className="shrink-0 w-14 h-14 bg-stone-100 rounded-md flex items-center justify-center overflow-hidden border border-stone-200">
          {species.image?.url ? (
            <img
              src={species.image.url}
              alt={getCommonName(species.common_name)}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-lg">📷</span>
          )}
        </div>
      )}
      <div className="flex-1 min-w-0">
        {related?.phrase && (
          <p className="text-xs text-stone-500">
            {related.ownStage && `As ${related.ownStage.toLowerCase()}: `}
            {related.phrase}
          </p>
        )}
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={[
              'font-medium leading-tight',
              actualIsGroup ? 'text-stone-500' : 'text-stone-800',
            ].join(' ')}
          >
            {getCommonName(species.common_name)}
          </span>
          {!actualIsGroup && species.form && (
            <span className="text-xs bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full">
              {formLabel(species.form)}
            </span>
          )}
          {links !== undefined && (
            <span className="text-xs bg-emerald-700 text-white px-2 py-0.5 rounded-full font-medium">
              {links} link{links === 1 ? '' : 's'}
            </span>
          )}
          {species.is_keystone && <KeystoneBadge type={species.keystone_type} />}
          {!actualIsGroup && ['EX', 'EW', 'CR', 'EN', 'VU', 'DD'].includes(species.conservation_status ?? '') && (
            <ConservationBadge status={species.conservation_status} />
          )}
          {related?.partnerStage && (
            <span className="text-xs bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full">
              {related.partnerStage}
            </span>
          )}
          {related?.strength === 'critical' && (
            <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-medium">
              Critical
            </span>
          )}
          {related?.strength === 'important' && (
            <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-medium">
              Important
            </span>
          )}
          {related?.isImpacted && (
            <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded font-medium">
              Impacted
            </span>
          )}
          {!actualIsGroup && tier && <SpeciesTierBadge tier={tier} />}
          {!actualIsGroup && sightingCount > 0 && (
            <span className="text-xs bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full">
              {sightingCount}×
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-stone-500">
          {description}
        </p>
      </div>
      {!actualIsGroup && <span className="text-stone-300 shrink-0 mt-0.5">›</span>}
    </div>
  );

  const tile = actualIsGroup ? (
    <div>{inner}</div>
  ) : (
    <Link to={`/species/${species.id}`} className="block no-underline">
      {inner}
    </Link>
  );
  if (!related?.symbiosis) return tile;

  return (
    <div>
      {tile}
      <EvidenceNote symbiosis={related.symbiosis} />
    </div>
  );
}
