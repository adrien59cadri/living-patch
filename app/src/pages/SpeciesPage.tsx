import { useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useDataset } from '../hooks/useDataset';
import { filterSpecies, getFilterOptions, upToDate, ecologicalStatusModeToStatuses } from '../lib/filters';
import type { FilterState } from '../lib/filters';
import { useUserPreferences } from '../hooks/useUserPreferences';
import { SearchBar } from '../components/SearchBar';
import { FilterPanel } from '../components/FilterPanel';
import { QuickFilterBar } from '../components/QuickFilterBar';
import { SpeciesList } from '../components/SpeciesList';
import { LifeListStats } from '../components/LifeListStats';

export default function SpeciesPage() {
  const { species, groups, connections } = useDataset();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { preferences } = useUserPreferences();

  const [byLinks, setByLinks] = useState(searchParams.get('sort') === 'links');
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const [filters, setFilters] = useState<FilterState>(() => {
    const urlStatuses = searchParams.getAll('ecological_status');
    return {
      search: searchParams.get('q') ?? '',
      forms: upToDate('form', searchParams.getAll('form')),
      seasons: upToDate('season', searchParams.getAll('season')),
      habitats: upToDate('habitat', searchParams.getAll('habitat')),
      keystone_types: searchParams.getAll('keystone_type'),
      areas: searchParams.getAll('area'),
      conservation_statuses: searchParams.getAll('conservation_status'),
      ecological_statuses:
        urlStatuses.length > 0
          ? urlStatuses
          : ecologicalStatusModeToStatuses(preferences.ecologicalStatusMode),
    };
  });

  // Sync filters and order to URL when they change (but not on mount)
  const handleFilterChange = (newFilters: FilterState, sortByLinks = byLinks) => {
    setFilters(newFilters);
    setByLinks(sortByLinks);
    
    // Build URL params from new filters
    const params = new URLSearchParams();
    if (newFilters.search) params.append('q', newFilters.search);
    newFilters.forms.forEach(f => params.append('form', f));
    newFilters.seasons.forEach(s => params.append('season', s));
    newFilters.habitats.forEach(h => params.append('habitat', h));
    newFilters.keystone_types.forEach(kt => params.append('keystone_type', kt));
    newFilters.areas.forEach(a => params.append('area', a));
    newFilters.conservation_statuses.forEach(cs => params.append('conservation_status', cs));
    newFilters.ecological_statuses.forEach(es => params.append('ecological_status', es));
    
    if (sortByLinks) params.append('sort', 'links');

    const queryString = params.toString();
    navigate(queryString ? `?${queryString}` : '/species');
  };

  const options = useMemo(() => getFilterOptions(species), [species]);
  const filteredSpecies = useMemo(() => filterSpecies(species, filters), [species, filters]);
  const listed = useMemo(
    () => (byLinks ? [...filteredSpecies].sort((a, b) => connections.get(b.id)! - connections.get(a.id)!) : filteredSpecies),
    [byLinks, filteredSpecies, connections],
  );
  const filteredGroups = useMemo(() => filterSpecies(groups, filters), [groups, filters]);

  const activeFilterCount =
    filters.forms.length + filters.habitats.length + filters.keystone_types.length +
    filters.areas.length + filters.conservation_statuses.length + filters.ecological_statuses.length;

  return (
    <div className="space-y-4">
      <LifeListStats />
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <SearchBar
            value={filters.search}
            onChange={search => setFilters(f => ({ ...f, search }))}
          />
        </div>
        <button
          onClick={() => setIsAdvancedOpen(v => !v)}
          className={[
            'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
            isAdvancedOpen || activeFilterCount > 0
              ? 'bg-emerald-600 text-white'
              : 'bg-white text-stone-500 border border-stone-200 hover:border-emerald-300',
          ].join(' ')}
        >
          Filters
          {activeFilterCount > 0 && !isAdvancedOpen && (
            <span className="bg-white text-emerald-700 rounded-full w-4 h-4 flex items-center justify-center text-[10px] font-bold">
              {activeFilterCount}
            </span>
          )}
          <span className="text-[10px]">{isAdvancedOpen ? '▲' : '▼'}</span>
        </button>
      </div>

      <QuickFilterBar options={options} filters={filters} onChange={next => handleFilterChange(next)} />

      {isAdvancedOpen && (
        <FilterPanel options={options} filters={filters} onChange={next => handleFilterChange(next)} />
      )}

      <div className="flex items-center justify-between gap-3 text-xs">
        <p className="text-stone-500">
          {filteredSpecies.length}
          {filteredSpecies.length !== species.length ? ` of ${species.length}` : ''} species
        </p>
        <button
          onClick={() => handleFilterChange(filters, !byLinks)}
          aria-pressed={byLinks}
          className={`rounded-full border px-3 py-1.5 font-medium ${byLinks ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-stone-300 bg-white text-stone-700 hover:border-emerald-300'}`}
        >
          Most connected first
        </button>
      </div>
      {byLinks && (
        <p className="text-xs text-stone-600">
          Links are the species each one eats, feeds, shelters, pollinates or competes with in this app's data. Well-studied species tend to have more.
        </p>
      )}
      <SpeciesList species={listed} groups={filteredGroups} connections={byLinks ? connections : undefined} />
    </div>
  );
}

