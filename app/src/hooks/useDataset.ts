import { useContext, useMemo } from 'react';
import { buildIndexes } from '../data';
import { countConnections } from '../lib/connections';
import { usePacksStore } from '../stores/packs';
import { UserPreferencesContext, defaultPreferences } from './useUserPreferences';

export function useDataset() {
  const loadedPacks = usePacksStore(s => s.loadedPacks);
  const { speciesLanguage } = useContext(UserPreferencesContext)?.preferences ?? defaultPreferences;

  return useMemo(() => {
    const indexes = buildIndexes(loadedPacks, speciesLanguage);

    return {
      species: indexes.species,
      groups: indexes.taxonomicGroups,
      taxonomicGroupIds: indexes.taxonomicGroupIds,
      speciesById: indexes.speciesById,
      symbiosisBySpeciesId: indexes.symbiosisBySpeciesId,
      relationsBySpeciesId: indexes.relationsBySpeciesId,
      symbiosis: indexes.symbiosis,
      connections: countConnections(indexes.species, indexes.symbiosis),
      currentIdByAlias: indexes.currentIdByAlias,
      decks: indexes.decks,
      storyDecks: indexes.storyDecks,
      paths: indexes.paths,
      lines: indexes.lines,
      planned: indexes.planned,
      campaigns: indexes.campaigns,
      storyCampaigns: indexes.storyCampaigns,
    };
  }, [loadedPacks, speciesLanguage]);
}
