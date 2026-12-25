import type { FilterOptions, FilterState } from '../lib/filters';
import { getFilterSections } from '../lib/filterSections';
import { FilterGroup } from './FilterGroup';

interface Props {
  options: FilterOptions;
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

export function QuickFilterBar({ options, filters, onChange }: Props) {
  return (
    <div className="space-y-2">
      {getFilterSections(options).map(section => (
        <FilterGroup
          key={section.key}
          section={section}
          selected={filters[section.key]}
          onChange={selected => onChange({ ...filters, [section.key]: selected })}
          variant="chips"
        />
      ))}
    </div>
  );
}
