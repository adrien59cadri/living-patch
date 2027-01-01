import type { Deck } from '../types';
import type { Mode } from './gameStorage';
import { nameOfSaved } from './mapPlaces';
import { dayForPlace, isNewPlayer, readBest, readEndless, readLong, readMode, readMoves, readPlace } from './gameStorage';

export interface Resume {
  /** The long game going on in the place last played, if any. Counted from its moves, so the game need not load */
  long: { id: string; place: string; turn: number; mode: Mode } | null;
  /** Where today's patch stands */
  day: 'new' | 'started' | 'done';
  isNew: boolean;
}

export const DAY_WORDS: Record<Resume['day'], string> = { new: 'A new puzzle every day, the same for everyone', started: 'You have started it', done: 'Played. Try to beat your score' };

/** The first place is played with the bare day as its seed, the others with their own name added (`puzzleIn`) */
export function resumeOf(places: Pick<Deck, 'id' | 'name' | 'on_map'>[], today: string): Resume {
  const place = places.find(p => p.id === readPlace()) ?? places[0];
  if (!place) return { long: null, day: 'new', isNew: isNewPlayer() };
  const mode = readMode();
  const longIn = (kind: Mode, at = place) => {
    const game = readLong(kind === 'wild' ? `${at.id}/wild` : at.id);
    return game && game.moves.length > 0 ? { id: at.id, place: kind === 'wild' ? nameOfSaved(at, game.seed) : at.name, turn: 1 + game.moves.filter(m => m.type === 'end').length, mode: kind } : null;
  };
  // The one played last comes first
  const last = readEndless();
  const lastPlace = last && places.find(p => p.id === last.place);
  const long = (lastPlace && longIn(last.mode, lastPlace)) ?? (mode === 'wild' ? longIn('wild') ?? longIn('long') : longIn('long') ?? longIn('wild'));
  const day = dayForPlace(today, place.id);
  const seed = place.id === 'pennypack' ? day : `${day}@${place.id}`;
  return { long, day: readBest(seed) > 0 ? 'done' : readMoves(today, seed).length > 0 ? 'started' : 'new', isNew: isNewPlayer() };
}
