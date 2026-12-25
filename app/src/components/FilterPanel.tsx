import type { FilterOptions, FilterState } from '../lib/filters';
import { EMPTY_FILTERS } from '../lib/filters';
import { getFilterSections } from '../lib/filterSections';
import { FilterGroup } from './FilterGroup';

interface Props {
  options: FilterOptions;
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

export function FilterPanel({ options, filters, onChange }: Props) {
  const { search, ...lists } = filters;
  const hasActive = Object.values(lists).some(list => list.length > 0);

  return (
    <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-4">
      {getFilterSections(options).map(section => (
        <FilterGroup
          key={section.key}
          section={section}
          selected={filters[section.key]}
          onChange={selected => onChange({ ...filters, [section.key]: selected })}
          variant="panel"
        />
      ))}

      {hasActive && (
        <button
          onClick={() => onChange({ ...EMPTY_FILTERS, search })}
          className="text-xs text-stone-500 hover:text-stone-700 underline"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
