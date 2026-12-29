import { useEffect, useMemo, useState } from 'react';
import type { Puzzle } from '../lib/board';
import { puzzleIn, puzzleParts } from '../lib/decks';
import { findPuzzle } from '../lib/findPuzzle';
import type { Deck, Species, Symbiosis } from '../types';

/** The patches already looked for since the app was opened. Other packs give other species, so those count too */
const known = new WeakMap<Species[], Map<string, Puzzle | null>>();
const knownFor = (species: Species[]) => {
  const kept = known.get(species) ?? new Map<string, Puzzle | null>();
  known.set(species, kept);
  return kept;
};

/** The patch of a place and a day, or `undefined` while workers look for it. `deck` is null where none is played */
export function usePuzzle(deck: Deck | null, species: Species[], symbiosis: Symbiosis[], seed: string): Puzzle | null | undefined {
  const [, setCount] = useState(0);
  const key = deck && `${deck.id}/${seed}`;
  const canWait = typeof Worker !== 'undefined';
  const isMissing = !!deck && !deck.settlement && canWait && !knownFor(species).has(key!);

  useEffect(() => {
    if (!isMissing) return;
    return findPuzzle(puzzleParts(deck, species, symbiosis, seed), puzzle => {
      knownFor(species).set(key!, puzzle);
      setCount(n => n + 1);
    });
  }, [isMissing, deck, species, symbiosis, seed, key]);

  const direct = useMemo(() => (deck && !canWait ? puzzleIn(deck, species, symbiosis, seed) : null), [deck, species, symbiosis, seed, canWait]);
  if (!deck || deck.settlement) return null;
  return canWait ? knownFor(species).get(key!) : direct;
}
