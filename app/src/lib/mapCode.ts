import { giversOf } from './givers';
import type { Deck, Path, Species, Symbiosis } from '../types';
import { shorten } from './debugLog';
import { corridorOf, hasStoredLong, mapHistory, readLong, type RegionSave } from './gameStorage';
import { LEVEL_IDS } from './level';
import { openPlaces } from './opening';
import { patchOf } from './patches';
import { replayGame } from './replayGame';
import { stateAt } from './timeline';
import { LEARN_SHORT, learnedIn } from './tree';

type Data = { decks: Deck[]; paths: Path[]; species: Species[]; symbiosis: Symbiosis[] };
const prefix = 'LPMap2 ';
const invalid = 'This map is incomplete or invalid. Paste the whole code.';
const tooLong = 'This map is too long. The limit is 100,000 characters and 3,000 moves per patch.';
export const scopeOf = (here: Deck[]) => ({ region: here[0].region, places: here.map(d => d.id) });

export function copyRegion(here: Deck[], data: Data) {
  const scope = scopeOf(here);
  const games: string[] = [];
  for (const deck of here) {
    const saved = readLong(deck.id + '/wild');
    if (!saved) {
      if (hasStoredLong(deck.id + '/wild')) throw new Error('Cannot replay ' + deck.name + '. Its saved game has been kept.');
      continue;
    }
    if (saved.moves.length > 3000) throw new Error(tooLong);
    const patch = patchOf(deck, data, saved, true);
    if (!patch) throw new Error('Cannot replay ' + deck.name + '. Check the enabled packs.');
    games.push(shorten(patch.board, { ...saved, place: deck.id, mode: 'wild' }).slice('Short code: '.length));
  }
  const code = prefix + JSON.stringify({ ...scope, ...mapHistory(scope), games });
  const { summary } = inspectRegion(code, here, data);
  return summary + '\n' + code;
}

export function inspectRegion(input: string, here: Deck[], data: Data) {
  if (input.length > 100000) throw new Error(tooLong);
  const lines = input.trim().split(/\r?\n/).filter(s => s.startsWith('LPMap'));
  if (lines.length !== 1) throw new Error(invalid);
  if (lines[0].startsWith('LPMap1 ')) throw new Error('This map is from an older version of the game.');
  if (!lines[0].startsWith(prefix)) throw new Error('Unsupported map version. Copy it again with the current app.');
  let raw: ReturnType<typeof JSON.parse>;
  try { raw = JSON.parse(lines[0].slice(prefix.length)); } catch { throw new Error(invalid); }
  if (!raw || typeof raw.region !== 'string') throw new Error(invalid);
  const { region, places: available } = scopeOf(here);
  if (raw.region !== region) throw new Error(data.decks.some(d => d.region === raw.region)
    ? 'Open the matching region before loading this map.' : 'Unknown region or disabled pack. Enable its pack in Settings.');
  const list = (value: unknown, valid: string[]) => Array.isArray(value) && new Set(value).size === value.length && value.every(id => valid.includes(id));
  // Older codes predate some decks. Validate every reference against the original scope.
  if (!list(raw.places, available) || !raw.places.length) throw new Error('Unknown or missing places. Check the enabled packs.');
  const places: string[] = raw.places;
  const paths = data.paths.filter(p => p.between.every(id => places.includes(id)));
  const localBarriers = here.filter(d => places.includes(d.id)).flatMap(d => (d.opens ?? []).filter(o => o.local).map(o => o.to));
  if (!list(raw.open, places) || !list(raw.played, places) || !list(raw.learned, Object.keys(LEARN_SHORT))
    || !list(raw.opened, [...localBarriers, ...paths.flatMap(p => [p.opens, p.once_opened].flatMap(o => o ? [o.to] : []))])
    || !list(raw.ladders, paths.flatMap(p => [p.opens?.ladder && p.opens, p.once_opened].flatMap(o => o ? [o.to] : [])))
    || !list(raw.corridors, paths.flatMap(p => p.road ? [corridorOf(p.between[0], p.between[1])] : []))
    || !(raw.level === null || LEVEL_IDS.includes(raw.level)) || !Array.isArray(raw.games) || raw.games.length > places.length) throw new Error(invalid);
  const { opened, ladders, corridors, played, learned, open, level } = raw;
  const save: RegionSave = { opened, ladders, corridors, played, learned, open, level, games: {} };
  const names = (keys: string[]) => [...new Set(keys)].map(id =>
    here.find(d => d.id === id)?.name ?? here.flatMap(d => d.opens ?? []).find(o => o.local && o.to === id)?.what ?? id).join(', ') || 'none';
  const status = new Map<string, string>();
  const active = { opened: [...save.opened], ladders: [...save.ladders], corridors: [...save.corridors], played: [...save.played], learned: [...save.learned] };
  for (const word of raw.games) {
    if (typeof word !== 'string' || /[\r\n]/.test(word)) throw new Error(invalid);
    const [id, mode, seed] = word.split('/');
    if (!places.includes(id) || save.games[id] || mode !== 'wild' || !/^[\w!~-]{1,150}$/.test(seed ?? '')) throw new Error(invalid);
    const result = replayGame(word, data);
    if (!result.code && result.error?.includes('older version')) throw new Error(result.error);
    if (!result.code) throw new Error('A patch cannot be replayed. Check the rules version, packs and 3,000 move limit.');
    const { code, line, board } = result;
    const { help, moves, rules } = code;
    if (code.place !== id || code.mode !== mode || shorten(board, code) !== 'Short code: ' + word) throw new Error(invalid);
    if (help && (giversOf(help).some(giver => !places.includes(giver.place))
      || [...help.seeds, ...help.species, ...help.stock ?? [], ...help.brought ?? []].some(s => !board.speciesById.has(s)))) throw new Error(invalid);
    save.games[id] = { seed, moves, rules, help };
    const end = stateAt(line);
    status.set(id, 'turn ' + (end.turn + 1) + ', ' + end.patch.length + ' species, chapter ' + end.long?.chapter);
    active.learned.push(...learnedIn(board, end));
    if (moves.length) active.played.push(id);
    for (const move of moves) {
      if ((move.type === 'open' || move.type === 'ladder' || move.type === 'corridor') && !places.includes(move.id)
        && !(move.type === 'open' && board.opens?.some(o => o.local && o.to === move.id))) throw new Error(invalid);
      if (move.type === 'open') active.opened.push(move.id);
      if (move.type === 'ladder') active.ladders.push(move.id);
      if (move.type === 'corridor') active.corridors.push(corridorOf(id, move.id));
    }
  }
  const summary = [
    region + ' · difficulty ' + (save.level ?? 'not set'),
    ...here.map(d => d.name + ' · ' + (status.get(d.id) ?? 'no patch')),
    'Open · ' + names(openPlaces(here, save.open, active.played)),
    'Streams · ' + names(active.opened), 'Ladders · ' + names(active.ladders),
    'Corridors · ' + ([...new Set(active.corridors)].map(pair => names(pair.split('|'))).join(' / ') || 'none'),
    'Learned · ' + ([...new Set(active.learned)].map(id => LEARN_SHORT[id].name).join(', ') || 'none'),
  ].join('\n');
  return { save, summary };
}
