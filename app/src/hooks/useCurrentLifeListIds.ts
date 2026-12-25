import { useEffect } from 'react';
import { useLifeListStore } from '../stores/lifeList';
import { useDataset } from './useDataset';

/** Keeps the life list on current species IDs, including after restoring an old backup. */
export function useCurrentLifeListIds() {
  const { currentIdByAlias } = useDataset();
  const entries = useLifeListStore(s => s.entries);

  useEffect(() => {
    useLifeListStore.getState().resolveAliases(currentIdByAlias);
  }, [currentIdByAlias, entries]);
}
