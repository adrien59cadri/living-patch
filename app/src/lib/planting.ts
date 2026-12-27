import { INTERACTION_VERBS, wordsOf } from '../../../pack-tools/lib/interactions';
import { FUNGI_FORMS, PLANT_FORMS } from './designTokens';
import { occurrencesOf } from './occurrences';
import type { Species, Symbiosis, SymbiosisStrength } from '../types';

export interface SupportedSpecies {
  species: Species;
  /** Reads as "<plant> <phrase> <species>" */
  phrase: string;
  strength: SymbiosisStrength;
}

export interface PlantRanking {
  plant: Species;
  supports: SupportedSpecies[];
  criticalCount: number;
}

export interface PlantingFilters {
  region?: string;
  habitat?: string;
  form?: string;
}

const STRENGTH_ORDER: Record<SymbiosisStrength, number> = { critical: 0, important: 1, incidental: 2 };

/** Native plants that can be planted here, ranked by how many recorded animals rely on them. */
export function rankPlants(
  species: Species[],
  symbiosis: Symbiosis[],
  { region, habitat, form }: PlantingFilters = {},
): PlantRanking[] {
  const speciesById = new Map(species.map(s => [s.id, s]));
  // A parasitic plant needs a living host, so nobody can plant it.
  const parasites = new Set(symbiosis.filter(s => s.verb === 'parasitizes').map(s => s.source));

  const candidates = species.filter(
    s =>
      PLANT_FORMS.has(s.form) &&
      !parasites.has(s.id) &&
      (!form || s.form === form) &&
      occurrencesOf(s).some(
        o =>
          (o.status === undefined || o.status === 'n') &&
          (!region || o.region === region) &&
          (!habitat || o.habitat?.some(h => h === habitat)),
      ),
  );

  return candidates
    .map(plant => {
      const supports = new Map<string, SupportedSpecies>();
      for (const sym of symbiosis) {
        const { dependency } = INTERACTION_VERBS[sym.verb];
        if (dependency === 'none') continue;
        // "Oaks" as a target covers every oak
        if (!sym.targets.some(id => id === plant.id || (plant.taxonomic_group && id === plant.taxonomic_group))) continue;
        if (region && sym.regions && !sym.regions.includes(region)) continue;

        const animal = speciesById.get(sym.source);
        if (!animal || PLANT_FORMS.has(animal.form) || FUNGI_FORMS.has(animal.form)) continue;

        const known = supports.get(animal.id);
        if (!known || STRENGTH_ORDER[sym.strength] < STRENGTH_ORDER[known.strength]) {
          supports.set(animal.id, { species: animal, phrase: wordsOf(sym).inverse, strength: sym.strength });
        }
      }
      const list = [...supports.values()].sort((a, b) => STRENGTH_ORDER[a.strength] - STRENGTH_ORDER[b.strength]);
      return { plant, supports: list, criticalCount: list.filter(s => s.strength === 'critical').length };
    })
    .filter(r => r.supports.length > 0)
    .sort((a, b) => b.supports.length - a.supports.length || b.criticalCount - a.criticalCount);
}
