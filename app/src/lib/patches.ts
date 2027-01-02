import type { Deck, Path, Species, Symbiosis } from '../types';
import type { Way } from '../../../pack-tools/lib/vocabulary';
import { longGameIn, wildGameIn } from './decks';
import { asPlace } from './mapPlaces';
import { countOf, isPlant, wayOf } from './ground';
import { MOST_SEEDS, THRIVING_AT } from './numbers';
import { canHelp } from './nursery';
import { linksOf } from './score';
import type { Board, GameState, Help } from './board';
import { corridorOf, madeCorridors, openedStreams, readLong } from './gameStorage';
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
  const rules = saved.rules;
  const board = isWild ? wildGameIn(deck, species, symbiosis, saved.seed, rules, saved.help)
    : longGameIn(deck, species, symbiosis, saved.seed, rules, saved.help, saved.skirmishTools);
  const line = board && timelineOf(board, saved.moves);
  return line ? { deck, board, state: stateAt(line) } : null;
}

/** Only Let them come contributes to the map. The place goes by its name there */
export function patchesOf(deck: Deck, data: Data, read: (shelf: string) => LongGame | null): Patch[] {
  const patch = patchOf(deck, data, read(deck.id + '/wild'), true);
  return patch ? [{ ...patch, deck: asPlace(deck, patch.board.setting.id) }] : [];
}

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
function travelers({ board, state }: Patch, to: Deck, by: readonly Way[]): string[] {
  const lives = new Set(to.species);
  return state.patch
    .filter(id => {
      const species = board.speciesById.get(id)!;
      const way = wayOf(species);
      return way !== null && by.includes(way) && lives.has(id) && !species.status && countOf(board, state, id) >= THRIVING_AT;
    })
    .sort((a, b) => linksOf(board, state.patch, b).length - linksOf(board, state.patch, a).length || (a < b ? -1 : 1));
}

/** A patch next door that could help, and how life gets from there */
export interface Helper { patch: Patch; by: readonly Way[] }

/** Takes one from each list in turn, up to `most` in all. A list keeps its order, and nothing is taken twice */
function takeTurns(lists: string[][], most: number, taken: Set<string>): string[][] {
  const given = lists.map((): string[] => []);
  const left = lists.map(list => [...list]);
  for (let room = most; room > 0 && left.some(list => list.length > 0);) {
    left.forEach((list, i) => {
      while (list.length > 0 && taken.has(list[0])) list.shift();
      const id = list.shift();
      if (!id || room === 0) return;
      given[i].push(id);
      taken.add(id);
      room--;
    });
  }
  return given;
}

/** What the patches next door give a new game together, or null when none can help yet or has anything to give. They share each limit */
export function helpFromAll(helpers: Helper[], to: Deck, isWild = true): Help | null {
  const able = helpers.filter(h => canHelp(h.patch.state));
  const wild = new Set((to.neighbors ?? []).flatMap(n => n.species));
  const taken = new Set<string>();
  const seeds = takeTurns(able.map(h => (h.patch.state.long!.seeds ?? []).filter(id => to.species.includes(id))), MOST_SEEDS, taken);
  const coming = able.map(h => travelers(h.patch, to, h.by).filter(id => !wild.has(id)));
  const walks = (id: string, i: number) => wayOf(able[i].patch.board.speciesById.get(id)!) === 'land';
  const others = takeTurns(coming.map((ids, i) => ids.filter(id => !walks(id, i))), isWild ? MOST_COMING_WILD : MOST_COMING, taken);
  const walking = takeTurns(coming.map((ids, i) => ids.filter(id => walks(id, i))), MOST_WALKING, taken);
  const stock = takeTurns(able.map(h => (h.patch.state.long!.isShared ? stockFor(h.patch, to) : [])), MOST_STOCK, taken);
  const from = able.map(({ patch: { deck } }, i) => ({ place: deck.id, name: deck.name, gives: [...others[i], ...walking[i], ...seeds[i], ...stock[i]] })).filter(giver => giver.gives.length > 0);
  if (from.length === 0) return null;
  return {
    place: from[0].place, name: from[0].name, species: [...others.flat(), ...walking.flat()], seeds: seeds.flat(),
    ...(stock.flat().length > 0 && { stock: stock.flat() }), ...(from.length > 1 && { from }),
  };
}

/** What one patch could give a new game elsewhere */
export const helpFrom = (patch: Patch, to: Deck, by: readonly Way[], isWild = false): Help | null => helpFromAll([{ patch, by }], to, isWild);

/** What the player's patches give a new game in a place on the map now. Their games are played back for it */
export const helpNow = (to: Deck, paths: Path[], decks: Deck[], data: Data): Help | null =>
  helpFromAll(connectedTo(to.id, pathsNow(paths, openedStreams(), madeCorridors()), decks)
    .flatMap(({ deck, by }) => patchesOf(deck, data, readLong).map(patch => ({ patch, by }))), to);

/** A place next door, how many kinds a new game there could get from this patch, if one has begun there, and if it can be played yet */
export interface NextDoor { name: string; kinds: number; isBegun: boolean; isOpen: boolean }

/** The places next door that could use help from this patch. Those not begun come first, as help only reaches a new game. Open ones come before closed ones */
export const nextDoor = (patch: Patch, paths: Path[], decks: Deck[], isBegun: (id: string) => boolean, isOpen: (id: string) => boolean = () => true): NextDoor[] =>
  connectedTo(patch.deck.id, paths, decks).flatMap(({ deck, by }) => {
    const help = helpFrom(patch, deck, by, true);
    return help ? [{ name: asPlace(deck).name, kinds: new Set([...help.species, ...help.seeds, ...(help.stock ?? [])]).size, isBegun: isBegun(deck.id), isOpen: isOpen(deck.id) }] : [];
  }).sort((a, b) => Number(a.isBegun) - Number(b.isBegun) || Number(b.isOpen) - Number(a.isOpen) || b.kinds - a.kinds);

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
