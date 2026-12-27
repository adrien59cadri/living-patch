import type { Deck, Path, Species, Symbiosis } from '../types';
import type { Way } from '../../../pack-tools/lib/vocabulary';
import { longGameIn, wildGameIn } from './decks';
import { MOST_SEEDS, THRIVING_AT, canHelp, countOf, linksOf, wayOf } from './game';
import type { Board, GameState, Help } from './game';
import type { LongGame } from './gameStorage';
import { stateAt, timelineOf } from './timeline';

/*
 * The player's patches as neighbors of each other: what thrives in one can come over to a new game in
 * another place, along the paths in the pack. Why, and what is a game rule, is in docs/game-design.md.
 */

/** At most this many come over from one patch, so that most of a game is still its own cards */
export const MOST_COMING = 6;

interface Data { species: Species[]; symbiosis: Symbiosis[] }
export interface Patch { deck: Deck; board: Board; state: GameState }

/** A saved long game as it stands now, or null when it no longer plays */
export function patchOf(deck: Deck, { species, symbiosis }: Data, saved: LongGame | null, isWild = false): Patch | null {
  if (!saved) return null;
  const rules = saved.rules ?? 1;
  const board = isWild ? wildGameIn(deck, species, symbiosis, saved.seed, rules, saved.help)
    : longGameIn(deck, species, symbiosis, saved.seed, rules, rules, saved.help);
  const line = board && timelineOf(board, saved.moves);
  return line ? { deck, board, state: stateAt(line) } : null;
}

/** The long games kept in a place: the one with cards, and the one where animals come by themselves */
export const patchesOf = (deck: Deck, data: Data, read: (shelf: string) => LongGame | null, wildFirst = false): Patch[] =>
  [wildFirst, !wildFirst].flatMap(isWild => patchOf(deck, data, read(isWild ? `${deck.id}/wild` : deck.id), isWild) ?? []);

/** The places this one is connected to, and how life gets there */
export const connectedTo = (id: string, paths: Path[], decks: Deck[]): { deck: Deck; by: readonly Way[]; about: string }[] =>
  paths.flatMap(({ between, by, about }) => {
    const other = between[0] === id ? between[1] : between[1] === id ? between[0] : null;
    const deck = decks.find(d => d.id === other);
    return deck ? [{ deck, by, about }] : [];
  });

/** Everything that can live in both places and get from one to the other by itself, whatever is there now. The same both ways */
export function crossers(a: Deck, b: Deck, by: readonly Way[], species: Species[]): Species[] {
  const there = new Set(b.species);
  const here = new Set(a.species.filter(id => there.has(id)));
  return species.filter(s => {
    const way = wayOf(s);
    return here.has(s.id) && !s.status && way !== null && by.includes(way);
  });
}

/** What thrives here and can get to that place by itself. Those with the most links first */
export function travelers({ board, state }: Patch, to: Deck, by: readonly Way[]): string[] {
  const lives = new Set(to.species);
  return state.patch
    .filter(id => {
      const species = board.speciesById.get(id)!;
      const way = wayOf(species);
      return way !== null && by.includes(way) && lives.has(id) && !species.status && countOf(board, state, id) >= THRIVING_AT;
    })
    .sort((a, b) => linksOf(board, state.patch, b).length - linksOf(board, state.patch, a).length || (a < b ? -1 : 1));
}

/** What a patch gives a new game elsewhere, or null when it can't help yet or has nothing to give */
export function helpFrom(patch: Patch, to: Deck, by: readonly Way[]): Help | null {
  if (!canHelp(patch.state)) return null;
  const seeds = (patch.state.long!.seeds ?? []).filter(id => to.species.includes(id)).slice(0, MOST_SEEDS);
  const wild = new Set((to.neighbors ?? []).flatMap(n => n.species));
  const species = travelers(patch, to, by).filter(id => !seeds.includes(id) && !wild.has(id)).slice(0, MOST_COMING);
  return species.length + seeds.length > 0 ? { place: patch.deck.id, name: patch.deck.name, species, seeds } : null;
}
