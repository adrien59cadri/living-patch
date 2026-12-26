import type { FilterOptions, FilterState } from './filters';
import {
  areaLabel, conservationStatusLabel, ecologicalStatusLabel, formIcon, formLabel, habitatLabel, keystoneLabel,
} from './labels';
import {
  getChildForms, getChildHabitats, getChildKeystoneTypes,
  getTopLevelForms, getTopLevelHabitats, getTopLevelKeystoneTypes,
} from './taxonomies';

export type FilterTone = 'amber' | 'emerald' | 'sky' | 'stone' | 'rose' | 'violet';

/** One group of filters. The chip bar and the advanced panel both render from this list. */
export interface FilterSection {
  key: Exclude<keyof FilterState, 'search' | 'seasons'>;
  title: string;
  tone: FilterTone;
  items: string[];
  label: (item: string) => string;
  /** Sub-categories to offer under an item. Absent for flat lists. */
  childrenOf?: (item: string) => string[];
}

export function getFilterSections(options: FilterOptions): FilterSection[] {
  const formChildren = (f: string) => getChildForms(f).filter(c => options.forms.includes(c));
  const habitatChildren = (h: string) => getChildHabitats(h).filter(c => options.habitats.includes(c));
  const keystoneChildren = (k: string) => getChildKeystoneTypes(k).filter(c => options.keystone_types.includes(c));

  const sections: FilterSection[] = [
    {
      key: 'forms', title: 'Form', tone: 'amber',
      items: getTopLevelForms().filter(f => formChildren(f).length > 0 || options.forms.includes(f)),
      label: f => `${formIcon(f)} ${formLabel(f)}`,
      childrenOf: formChildren,
    },
    {
      key: 'habitats', title: 'Habitat', tone: 'emerald',
      items: getTopLevelHabitats().filter(h => habitatChildren(h).length > 0),
      label: habitatLabel,
      childrenOf: habitatChildren,
    },
    {
      key: 'areas', title: 'Area', tone: 'sky',
      items: options.areas.length > 1 ? options.areas : [],
      label: areaLabel,
    },
    {
      key: 'keystone_types', title: 'Keystone type', tone: 'stone',
      items: getTopLevelKeystoneTypes().filter(
        k => keystoneChildren(k).length > 0 || options.keystone_types.includes(k),
      ),
      label: keystoneLabel,
      childrenOf: keystoneChildren,
    },
    {
      key: 'conservation_statuses', title: 'Conservation status', tone: 'rose',
      items: options.conservation_statuses,
      label: conservationStatusLabel,
    },
    {
      key: 'ecological_statuses', title: 'Ecological status', tone: 'violet',
      items: options.ecological_statuses,
      label: ecologicalStatusLabel,
    },
  ];
  return sections.filter(section => section.items.length > 0);
}
