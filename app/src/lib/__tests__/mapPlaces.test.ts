import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack, coastPack, francePack } from '../../test/realData';
import { longGameIn, startOf, wildGameIn } from '../decks';
import { readLong, saveLong } from '../gameStorage';
import { copyRegion, inspectRegion } from '../mapCode';
import { asPlace, mapLand } from '../mapPlaces';
import { helpFrom, patchOf, patchesOf } from '../patches';
import { shorten } from '../debugLog';
import { replayGame } from '../replayGame';
import { LONG_RULES } from '../rules';
import type { Move } from '../board';

const data = buildIndexes([basePack, francePack, coastPack]);
const { decks, species, symbiosis } = data;
const creek = decks.find(d => d.id === 'pennypack')!;
const here = decks.filter(d => d.region === 'northeast_pa');
const moves: Move[] = Array.from({ length: 4 }, () => ({ type: 'end' as const }));
/** A game from before the place had one start, on each land of its deck */
const older = creek.lands.map(({ land }) => {
  const seed = Array.from({ length: 200 }, (_, i) => `long-old${i}`).find(s => wildGameIn(creek, species, symbiosis, s)!.setting.id === land)!;
  return { land, seed };
});
const NAMES: Record<string, string> = { creek: 'Lower Pennypack', woods: 'Pennypack Creek valley (woods)', meadow: 'Pennypack Creek valley (meadow)' };

describe('a place on the map', () => {
  it('begins one way, on one land, in every deck that says so', () => {
    for (const deck of decks.filter(d => d.on_map)) for (const pace of ['long-', 'slow-']) for (const letters of ['aaaaa', 'k3k3k', 'zz9z9']) {
      const board = wildGameIn(deck, species, symbiosis, `${pace}${letters}~${deck.on_map!.start}`)!;
      expect(startOf(deck, board.seed)?.id).toBe(deck.on_map!.start);
      expect(board.setting.id).toBe(mapLand(deck));
    }
    expect(asPlace(creek).name).toBe('Lower Pennypack');
    const other = decks.find(d => !d.on_map)!;
    expect(asPlace(other)).toBe(other);
  });
  it('leaves single patches all their lands and starts', () => {
    const lands = new Set(Array.from({ length: 60 }, (_, i) => longGameIn(creek, species, symbiosis, `long-s${i}`)!.setting.id));
    expect([...lands].sort()).toEqual(['creek', 'meadow', 'woods']);
    expect(creek.starts!.map(s => s.id)).toEqual(['flood', 'deer']);
  });
  for (const { land, seed } of [...older, { land: 'woods', seed: 'long-old1~deer' }, { land: 'creek', seed: 'long-old1~flood' }]) it(`goes on with an older game: ${land}, ${seed}`, () => {
    const saved = { seed, moves, rules: LONG_RULES };
    saveLong('pennypack/wild', saved);
    const [patch] = patchesOf(creek, data, readLong);
    expect(patch.board.setting.id).toBe(land);
    expect(patch.deck.name).toBe(NAMES[land]);
    // Its name is all that is new
    expect(patch.state).toEqual(patchOf(creek, data, saved, true)!.state);
    // The map can be copied and read again, also with its new name in the help it gives
    const map = here.map(d => (d.id === 'pennypack' ? patch.deck : asPlace(d)));
    const { save, summary } = inspectRegion(copyRegion(map, data), map, data);
    expect(save.games.pennypack).toMatchObject({ seed, moves });
    expect(summary).toContain(NAMES[land]);
    const meadow = here.find(d => d.id === 'meadow')!;
    const ready = { ...patch, state: { ...patch.state, count: Object.fromEntries(patch.state.patch.map(id => [id, 12])), long: { ...patch.state.long!, chapter: 2, seeds: [meadow.species.find(id => creek.species.includes(id) && id.startsWith('plant_'))!] } } };
    const help = helpFrom(ready, meadow, ['air'], true)!;
    expect(help.name).toBe(NAMES[land]);
    const board = wildGameIn(meadow, species, symbiosis, 'long-abcde', LONG_RULES, help)!;
    const code = shorten(board, { place: 'meadow', mode: 'wild', seed: 'long-abcde', rules: LONG_RULES, help, moves });
    expect(replayGame(code, data).code).toMatchObject({ help, moves });
  });
  it('goes on with a pond after the dam broke', () => {
    const pond = decks.find(d => d.id === 'beaver_pond')!;
    const start = pond.starts![0].id;
    const saved = { seed: `long-old1~${start}`, moves, rules: LONG_RULES };
    saveLong('beaver_pond/wild', saved);
    const [patch] = patchesOf(pond, data, readLong);
    expect(startOf(pond, patch.board.seed)?.id).toBe(start);
    expect(patch.deck.name).toBe('Beaver pond');
    expect(patch.state.turn).toBe(4);
  });
});
