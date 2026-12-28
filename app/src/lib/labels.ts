import { LANGUAGES, LIGHTS, keysOf } from '../../../pack-tools/lib/vocabulary';
import type { Language, Light } from '../../../pack-tools/lib/vocabulary';
import {
  getFormIcon,
  getKeystoneLabel,
  getConservationStatusLabel,
  getEcologicalStatusLabel,
  ECOLOGICAL_STATUS_LABELS,
  ECOLOGICAL_STATUS_DESCRIPTIONS,
  FORM_LABELS,
  SEASON_LABELS,
  HABITAT_LABELS,
  HABITAT_ICONS,
  DIET_LABELS,
  SYMBIOSIS_LABELS,
  KEYSTONE_TYPE_LABELS,
} from './designTokens';
import { REGIONS } from '../../../pack-tools/lib/vocabulary';
import type { EcologicalStatus, Months } from '../types';

/**
 * Format a slug string to a human-readable label.
 * Replaces underscores with spaces and title-cases.
 */
export function formatSlugToLabel(slug: string): string {
  return slug.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

/**
 * Convert snake_case to space-separated words (no title case).
 */
export function snakeToSpaceCase(slug: string): string {
  return slug.replace(/_/g, ' ');
}

/**
 * Create a label map with fallback to slug formatting.
 */
function createLabelMap(map: Record<string, string>) {
  return (key: string): string => map[key] ?? formatSlugToLabel(key);
}

// Label functions using factory pattern
const formLabelImpl = createLabelMap(FORM_LABELS);
const seasonLabelImpl = createLabelMap(SEASON_LABELS);
const habitatLabelImpl = createLabelMap(HABITAT_LABELS);
const dietLabelImpl = createLabelMap(DIET_LABELS);
const keystoneTypeLabelImpl = createLabelMap(KEYSTONE_TYPE_LABELS);

export function formLabel(form: string): string {
  return formLabelImpl(form);
}

export function seasonLabel(season: string): string {
  return seasonLabelImpl(season);
}

export function habitatLabel(habitat: string): string {
  return habitatLabelImpl(habitat);
}

export function dietLabel(diet: string): string {
  return dietLabelImpl(diet);
}

export function behaviorLabel(behavior: string): string {
  return formatSlugToLabel(behavior);
}

export function symbiosisLabel(type: string): string {
  return SYMBIOSIS_LABELS[type] ?? type;
}

export function formIcon(form: string): string {
  return getFormIcon(form);
}

export function habitatIcon(habitat: string): string {
  return HABITAT_ICONS[habitat] ?? '📍';
}

export function keystoneTypeLabel(type: string): string {
  return keystoneTypeLabelImpl(type);
}

// Re-export designTokens for convenience
export function keystoneLabel(type: string): string {
  return getKeystoneLabel(type);
}

export function conservationStatusLabel(status: string): string {
  return getConservationStatusLabel(status);
}

export function ecologicalStatusLabel(status: EcologicalStatus | string): string {
  return getEcologicalStatusLabel(status);
}

export function ecologicalStatusDescription(status: EcologicalStatus | string): string {
  return ECOLOGICAL_STATUS_DESCRIPTIONS[status] ?? status;
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1_000_000) return (bytes / 1_000_000).toFixed(1) + ' MB';
  if (bytes >= 1_000) return (bytes / 1_000).toFixed(1) + ' KB';
  return bytes + ' B';
}

export { ECOLOGICAL_STATUS_LABELS, ECOLOGICAL_STATUS_DESCRIPTIONS };

import type { CommonName } from '../types';

/**
 * Returns the name to show for a species: English, unless data/localize.ts marked another language.
 * Returns empty string for undefined/null (e.g. taxonomic groups).
 */
export function getCommonName(name: CommonName | undefined | null): string {
  if (name == null) return '';
  if (typeof name === 'string') return name;
  return name[name.shown ?? 'en'] ?? name.en;
}

/**
 * Returns alternative language names for display in the species detail.
 * Returns an empty array for plain-string common_name values.
 */
export function getAltNames(name: CommonName | undefined | null): { lang: Language; name: string }[] {
  if (name == null || typeof name === 'string') return [];
  return keysOf(LANGUAGES).flatMap(lang => {
    const other = name[lang];
    return lang !== (name.shown ?? 'en') && other ? [{ lang, name: other }] : [];
  });
}

/** Every name in every language, for search */
export function allNames(name: CommonName | undefined | null): string[] {
  return [getCommonName(name), ...getAltNames(name).map(n => n.name)];
}

export function areaLabel(region: string): string {
  return (REGIONS as Record<string, { label: string }>)[region]?.label ?? region;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "May-Sep", "Jun, Aug-Oct", or "Year-round". */
export function monthsLabel(months?: Months | null): string | null {
  if (!months || months.length === 0) return null;
  if (months[0].from === 1 && months[0].to === 12) return 'Year-round';
  return months.map(({ from, to }) => (from === to ? MONTHS[from - 1] : `${MONTHS[from - 1]}-${MONTHS[to - 1]}`)).join(', ');
}

/** The light a plant grows well in: "full sun or part shade" */
export const lightWords = (light: readonly Light[]): string =>
  light.map(l => LIGHTS[l].label.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' or $1');
