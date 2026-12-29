import { useMemo } from 'react';
import { readLong, readMoves } from '../lib/gameStorage';
import { dailySeed } from '../lib/random';
import { useDataset } from './useDataset';
import { useUserPreferences } from './useUserPreferences';

/** Limit navigation and goals only. Replays still need every deck in the pack. */
export function usePlaces(daily = false) {
  const data = useDataset();
  const { preferences } = useUserPreferences();
  const today = dailySeed(new Date());
  const ids = data.decks.filter(d => d.state !== 'development' || (daily
    ? readMoves(today, today + '@' + d.id).length > 0
    : preferences.showDevelopment || readLong(d.id) || readLong(d.id + '/wild'))).map(d => d.id).join('|');
  return useMemo(() => {
    const visible = new Set(ids.split('|'));
    const decks = data.decks.filter(d => visible.has(d.id)).map(d => {
      if (!d.waits_for?.some(w => !visible.has(w.place))) return d;
      const waits = d.waits_for.filter(w => visible.has(w.place));
      return { ...d, waits_for: waits.length ? waits : undefined };
    });
    const planned = data.planned.filter(idea => !decks.some(d => d.region === idea.region && d.name === idea.name));
    return { ...data, decks, planned, paths: data.paths.filter(p => !p.is_past && p.between.every(id => visible.has(id))) };
  }, [data, ids]);
}
