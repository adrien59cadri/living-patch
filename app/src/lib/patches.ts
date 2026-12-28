import type { Deck, Path, Species, Symbiosis } from '../types';
import type { Way } from '../../../pack-tools/lib/vocabulary';
import { longGameIn, wildGameIn } from './decks';
import { MOST_SEEDS, THRIVING_AT, canHelp, countOf, isPlant, linksOf, wayOf } from './game';
import type { Board, GameState, Help } from './game';
import { ALONE_SINCE, corridorOf } from './gameStorage';
import type { LongGame } from './gameStorage';
import { stateAt, timelineOf } from './timeline';

/*
 * The player's patches as neighbors of each other: what thrives in one can come over to a new game in
 * another place, along the paths in the pack. Why, and what is a game rule, is in docs/game-design.md.
 */

/** At most this many come over from one patch, so that most of a game is still its own cards */
export const MOST_COMING = 6;
/** Where animals come by themselves, neighbors matter more */
export const MOST_COMING_WILD = 12;
/** A shared nursery raises this many kinds for a new game */
export const MOST_STOCK = 6;
/** Over a wildlife corridor this many walk across, besides those that fly or swim */
export const MOST_WALKING = 4;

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

/** The games in a place that count for the map: the one where animals come by themselves, and one with cards if it began before those stood alone */
export const patchesOf = (deck: Deck, data: Data, read: (shelf: string) => LongGame | null, wildFirst = false): Patch[] =>
  [wildFirst, !wildFirst].flatMap(isWild => {
    const saved = read(isWild ? `${deck.id}/wild` : deck.id);
    return (isWild || (saved?.rules ?? 1) < ALONE_SINCE ? patchOf(deck, data, saved, isWild) : null) ?? [];
  });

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
export function helpFrom(patch: Patch, to: Deck, by: readonly Way[], isWild = false): Help | null {
  if (!canHelp(patch.state)) return null;
  const seeds = (patch.state.long!.seeds ?? []).filter(id => to.species.includes(id)).slice(0, MOST_SEEDS);
  const wild = new Set((to.neighbors ?? []).flatMap(n => n.species));
  const coming = travelers(patch, to, by).filter(id => !seeds.includes(id) && !wild.has(id));
  const walks = (id: string) => wayOf(patch.board.speciesById.get(id)!) === 'land';
  const species = [...coming.filter(id => !walks(id)).slice(0, isWild ? MOST_COMING_WILD : MOST_COMING), ...coming.filter(walks).slice(0, MOST_WALKING)];
  const stock = patch.state.long!.isShared ? stockFor(patch, to).filter(id => !seeds.includes(id) && !species.includes(id)).slice(0, MOST_STOCK) : [];
  return species.length + seeds.length + stock.length > 0 ? { place: patch.deck.id, name: patch.deck.name, species, seeds, ...(stock.length > 0 && { stock }) } : null;
}

/** The plants that thrive here and can live there, those with the most links first. People carry them, so any plant will do */
const stockFor = ({ board, state }: Patch, to: Deck): string[] =>
  state.patch
    .filter(id => isPlant(board.speciesById.get(id)!) && to.species.includes(id) && countOf(board, state, id) >= THRIVING_AT)
    .sort((a, b) => linksOf(board, state.patch, b).length - linksOf(board, state.patch, a).length || (a < b ? -1 : 1));

/** The paths as they are now: life of the stream also gets through where the player opened it, and animals walk over a corridor */
export const pathsNow = (paths: Path[], opened: string[], corridors: string[] = []): Path[] =>
  paths.map(p => {
    const isOpen = p.opens && opened.includes(p.opens.to) && !p.by.includes('stream');
    const isJoined = p.road && corridors.includes(corridorOf(...p.between));
    return isOpen || isJoined ? { ...p, by: [...(isOpen ? ['stream' as const] : []), ...p.by, ...(isJoined ? ['land' as const] : [])] } : p;
  });

/** Adds what the opened streams and ladders bring to every new game in a place, whether or not a patch helps it too */
export function withRiver(help: Help | undefined, place: string, paths: Path[], opened: string[], ladders: string[] = []): Help | undefined {
  const stream = paths.find(p => p.opens?.to === place)?.opens;
  const brought = opened.includes(place) ? stream?.brings : ladders.includes(place) ? stream?.ladder?.brings : undefined;
  return brought ? { ...(help ?? { place: '', name: '', species: [], seeds: [] }), brought } : help;
}
