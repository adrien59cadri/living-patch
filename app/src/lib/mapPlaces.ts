import type { Deck } from '../types';
import type { SettingId } from './settings';
import { settingById } from './settings';

/*
 * A deck can hold several lands and starts, for single patches. On the map a place is one place, with one land and
 * one start (docs/world-plan.md), so a deck can say which, and what the map calls it.
 */
type Place = Pick<Deck, 'on_map' | 'starts' | 'lands'>;

/** The land a new game on the map is dealt on, or the only one of the deck. Null where they take turns */
export const mapLand = ({ on_map, starts, lands }: Place): SettingId | null =>
  starts?.find(s => s.id === on_map?.start)?.land ?? (lands.length === 1 ? lands[0].land : null);

/** Under its name on the map. A patch from before the place had one start keeps the deck's name, with its own land */
export function asPlace(deck: Deck, land = mapLand(deck)): Deck {
  if (!deck.on_map) return deck;
  return { ...deck, name: land === mapLand(deck) ? deck.on_map.name : `${deck.name} (${settingById(land!).name.toLowerCase()})` };
}

/** The same, for a saved game that isn't dealt here. Its seed says how it began, but not on which land */
export const nameOfSaved = ({ name, on_map }: { name: string; on_map?: Deck['on_map'] }, seed: string): string =>
  (on_map && seed.endsWith(`~${on_map.start}`) ? on_map.name : name);
