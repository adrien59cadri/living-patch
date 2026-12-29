import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack, coastPack, francePack } from '../../test/realData';
import { longGameIn, wildGameIn } from '../decks';
import { FEATURES, featuresOfBoard, featuresOfMap, featuresOfPlace } from '../features';
import { LANGUAGES, keysOf } from '../../../../pack-tools/lib/vocabulary';
import { startGame } from '../game';

const { decks, species, symbiosis } = buildIndexes([basePack, francePack, coastPack]);
const SEEDS = Array.from({ length: 12 }, (_, i) => `long-special${i}`);

describe('what is special about a place', () => {
  for (const deck of decks) it(`promises only what a game in ${deck.id} has`, () => {
    const promised = featuresOfPlace(deck).map(f => f.id);
    const seen = new Set<string>();
    for (const seed of SEEDS) for (const deal of deck.on_map ? [wildGameIn] : [longGameIn, wildGameIn]) {
      const board = deal(deck, species, symbiosis, seed + (deck.on_map ? `~${deck.on_map.start}` : ''))!;
      const state = startGame(board);
      const has = featuresOfBoard(board).map(f => f.id);
      has.forEach(id => seen.add(id));
      // The game's own signs of each kind of land
      expect(has.includes('dam')).toBe(state.water !== undefined);
      expect(has.includes('field')).toBe(state.woody !== undefined);
      expect(has.includes('light')).toBe(state.light !== undefined);
      expect(has.includes('reef')).toBe(!!state.settlement);
      expect(has.includes('flood')).toBe(board.setbacks!.some(s => s.id === 'flood'));
      expect(has.includes('mud')).toBe(board.setbacks!.some(s => s.id === 'runoff'));
    }
    // A stream belongs to the map, and a single patch stands alone
    expect([...seen].sort()).toEqual([...promised].sort());
  });
  it('gives every place one to four, and none that most places share', () => {
    for (const deck of decks) {
      expect(featuresOfPlace(deck).length, deck.id).toBeGreaterThan(0);
      expect(featuresOfPlace(deck).length, deck.id).toBeLessThanOrEqual(4);
    }
    for (const f of FEATURES) expect(decks.filter(d => featuresOfPlace(d).includes(f)).length, f.id).toBeLessThan(decks.length / 2);
    expect(new Set(FEATURES.map(f => f.icon)).size).toBe(FEATURES.length);
  });
  it('says it in every language', () => {
    for (const f of FEATURES) for (const language of keysOf(LANGUAGES)) {
      expect(f.name[language], f.id).toBeTruthy();
      expect(f.about[language], f.id).toBeTruthy();
    }
  });
  it('counts a feature of two places once for a map', () => {
    const here = featuresOfMap(decks.filter(d => d.region === 'northeast_pa'));
    expect(new Set(here).size).toBe(here.length);
  });
});
