import type { Mode } from './gameStorage';
import { readMode, readPlace, wasPractice } from './gameStorage';

type Place = { id: string; region: string };

/** Where each kind of game is. A world is played as Let them come; the others are single patches, see docs/game-modes.md */
export const TODAY = '/play/today';
export const PRACTICE = '/play/practice';
export const WORLD = '/play/world';
export const longPath = (id: string) => `/play/long/${id}`;
export const mapPath = (region: string) => `${WORLD}/${region}`;
export const worldTrail = (region: string, label: string): [string, string][] => [['World', WORLD], [label, mapPath(region)]];
export const patchPath = ({ region, id }: Place) => `${mapPath(region)}/${id}`;
export const gamePath = (mode: Mode, place: Place | undefined) => (mode === 'day' || !place ? TODAY : mode === 'long' ? longPath(place.id) : patchPath(place));

/** The game that was on the screen last */
export const lastPath = (places: Place[]) => (readMode() === 'day' && wasPractice() ? PRACTICE : gamePath(readMode(), places.find(p => p.id === readPlace()) ?? places[0]));
