import { builtLadders, corridorOf, madeCorridors, openedStreams, playedPlaces, readLearned } from '../lib/gameStorage';
import type { World } from '../components/game/Land';

export function archiveWorld(place: string, connected: { id: string }[], region?: string): World {
  return {
    opened: openedStreams(),
    ladders: builtLadders(),
    joined: connected.filter(d => madeCorridors().includes(corridorOf(place, d.id))).map(d => d.id),
    played: playedPlaces(),
    learned: region ? readLearned(region) : [],
  };
}
