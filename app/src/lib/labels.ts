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
import type { EcologicalStatus } from '../types';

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

export function formatTokens(tokens: number): string {
  if (tokens >= 1000) {
    return (tokens / 1000).toFixed(1) + 'K';
  }
  return tokens.toString();
}

export { ECOLOGICAL_STATUS_LABELS, ECOLOGICAL_STATUS_DESCRIPTIONS };

import type { CommonName } from '../types';

/**
 * Returns the English display name for a species common_name field.
 * Returns empty string for undefined/null (e.g. taxonomic groups).
 */
export function getCommonName(name: CommonName | undefined | null): string {
  if (name == null) return '';
  if (typeof name === 'string') return name;
  return name.en;
}

/**
 * Returns alternative language names for display in the species detail.
 * Returns an empty array for plain-string common_name values.
 */
export function getAltNames(name: CommonName | undefined | null): { lang: string; name: string }[] {
  if (name == null || typeof name === 'string') return [];
  return Object.entries(name)
    .filter(([lang, val]) => lang !== 'en' && typeof val === 'string' && val.length > 0)
    .map(([lang, val]) => ({ lang, name: val as string }));
}

export function areaLabel(region: string): string {
  const map: Record<string, string> = {
    northeast_pa: 'Northeast PA',
    france: 'France',
    florida: 'Florida',
    maryland_to_maine: 'Maryland to Maine',
  };
  return map[region] ?? region;
}

export function activeMonthsLabel(active_months?: string[] | null): string | null {
  if (!active_months || active_months.length === 0) return null;
  const first = active_months[0];
  return first === 'Jan-Dec' ? 'Year-round' : first;
}
