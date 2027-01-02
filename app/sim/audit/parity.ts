/** npx tsx app/sim/audit/parity.ts /path/to/baseline-checkout [deck mode [any] | daily]
 * Run each engine with its own packs. Only the baseline chooses moves. `any` plays every legal move at random, in half
 * the games only every fourth turn so that they get far, from every start and with help from another patch, and compares the price of every move as well. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { existsSync } from 'node:fs';
import { buildIndexes } from '../../src/data';
import { basePack, coastPack, francePack } from '../../src/test/realData';
import type { Board, GameState, Move } from '../../src/lib/board';
import * as game from '../../src/lib/game';
import { isOver } from '../../src/lib/ground';
import * as deals from '../../src/lib/decks';
import { seededRandom } from '../../src/lib/random';
import { RAISE_SCARCEST } from '../../src/lib/numbers';
import * as prices from '../../src/lib/prices';
import { LONG_RULES } from '../../src/lib/rules';
import { VALLEY } from '../../src/lib/stepBack';
import { EVENT_IDS } from '../../../pack-tools/lib/campaign-events';
import { totalOf } from '../../src/lib/score';

const [, , root, place, mode, player] = process.argv;
assert(root, 'Pass a separate baseline checkout with dependencies installed');
assert(!mode || ['longGameIn', 'wildGameIn'].includes(mode), 'The mode is longGameIn or wildGameIn');
const load = createRequire(resolve(root, 'app/package.json'));
// A baseline from before the game was split has all of it in one file
const part = (name: string) => load(existsSync(resolve(root, 'app/src/lib', name + '.ts')) ? `./src/lib/${name}.ts` : './src/lib/game.ts');
const previous: typeof game & { isOver: typeof isOver; totalOf: typeof totalOf } = { ...load('./src/lib/game.ts'), isOver: part('ground').isOver, totalOf: part('score').totalOf };
const previousRules = load('./src/lib/rules.ts').LONG_RULES;
const before: typeof deals = load('./src/lib/decks.ts');
const oldPrices: typeof prices = part('prices');
const { choose }: typeof import('./bot') = load('./sim/audit/bot.ts');
const packs = load('./src/test/realData.ts');
const old = load('./src/data').buildIndexes([packs.basePack, packs.francePack, packs.coastPack]) as ReturnType<typeof buildIndexes>;
const now = buildIndexes([basePack, francePack, coastPack]);
// A game that began with older rules must go on the same, so both sides play with those
console.log('Comparing rules', previousRules, 'on both sides. New games here use', LONG_RULES);

// Functions are exercised by playing. Compare all serializable deal fields except the version.
// A road to a new place comes after the others and changes no turn. Those of before keep their order, which short codes count on
const dealData = (board: Board, most = Infinity) => JSON.parse(JSON.stringify({ ...board, rules: undefined, roads: board.roads?.slice(0, most).map(({ to, what }) => ({ to, what })) },
  (_, v) => v instanceof Map || v instanceof Set ? [...v] : v));

if (!place || place === 'daily') {
  // The reef has no daily patch
  const daily = old.decks.filter(d => !d.settlement);
  for (let i = 1; i <= 30; i++) {
    const d = daily[(i - 1) % daily.length];
    const date = '2026-11-' + String(i).padStart(2, '0');
    const a = before.puzzleIn(d, old.species, old.symbiosis, date)!;
    const b = deals.puzzleIn(now.decks.find(n => n.id === d.id)!, now.species, now.symbiosis, date)!;
    assert.deepEqual(dealData(a.board), dealData(b.board));
    assert.deepEqual(a.goal, b.goal);
    console.log(date, d.id, a.goal.best);
  }
}

const WITH_ID = ['add', 'pull', 'fence', 'box', 'seed', 'raise', 'open', 'ladder', 'corridor', 'event'] as const;
const WITHOUT = ['shell', 'stock', 'survey', 'stepBack', 'swap', 'cull', 'wall', 'hunt', 'volunteer', 'protect', 'dam', 'drain', 'build', 'mend',
  'outlet', 'close', 'pond', 'crew', 'deer_fence', 'nursery', 'wish', 'goOn', 'mow', 'mow_part', 'mow_plan', 'girdle', 'fell', 'gap_plan', 'share'] as const;
const tried = new Map<string, number>();

/** A legal move at random. Kinds are drawn first, or cards would crowd out the rest */
function anyMove(a: Board, left: GameState, b: Board, right: GameState, random: () => number): Move {
  const ids = [...a.speciesById.keys(), ...(a.opens ?? []).map(o => o.to), ...(a.roads ?? []).map(r => r.to), ...EVENT_IDS, RAISE_SCARCEST];
  const moves: Move[] = [...WITHOUT.map(type => ({ type })), ...WITH_ID.flatMap(type => ids.map(id => ({ type, id })))] as Move[];
  for (const move of moves) assert.equal(oldPrices.priceOf(a, left, move), prices.priceOf(b, right, move), JSON.stringify(move));
  const legal = moves.filter(move => oldPrices.canDo(a, left, move));
  const kinds = [...new Set(legal.map(m => m.type))];
  if (kinds.length === 0 || random() < 0.35) return { type: 'end' };
  const kind = kinds[Math.floor(random() * kinds.length)];
  const same = legal.filter(m => m.type === kind);
  tried.set(kind, (tried.get(kind) ?? 0) + 1);
  return same[Math.floor(random() * same.length)];
}

const oldPlaces = [...old.decks, ...old.storyDecks];
const currentPlaces = [...now.decks, ...now.storyDecks];
assert(!place || place === 'daily' || oldPlaces.some(d => d.id === place), 'The baseline has no place ' + place);
for (const deck of oldPlaces) for (const method of ['longGameIn', 'wildGameIn'] as const) {
  if ((place && place !== deck.id) || (mode && mode !== method)) continue;
  const target = currentPlaces.find(d => d.id === deck.id)!;
  const counts = new Map<string, number>();
  for (let i = 100; i <= 900; i++) {
    // Each start of the deck in turn, then the usual one
    const starts = ['', ...(player ? (deck.starts ?? []).map(s => '~' + s.id) : []), ...(player && deck.id === 'beaver_pond' ? [VALLEY] : [])];
    const seed = 'long-p3' + i + starts[i % starts.length];
    const helped = player && i % 3 === 0 ? deck.species.filter((_, n) => n % 7 === i % 7) : null;
    const help = helped ? { place: 'elsewhere', name: 'Elsewhere', species: helped, seeds: helped.slice(0, 4), stock: helped.slice(4, 8) } : undefined;
    const a = before[method](deck, old.species, old.symbiosis, seed, undefined, help)!;
    const land = a.setting.id;
    if (counts.get(land) === 48) continue;
    const b = deals[method](target, now.species, now.symbiosis, seed, previousRules, help)!;
    assert.deepEqual(dealData(a), dealData(b, a.roads?.length));
    let left = previous.startGame(a);
    let right = game.startGame(b);
    assert.deepEqual(left, right);
    const random = seededRandom(deck.id + '/' + seed);
    for (let turn = 0; turn < 60; turn++) {
      for (let n = 0; ; n++) {
        assert(n < 100);
        const move: Move = previous.isOver(left) ? { type: 'goOn' } : player && (i % 2 === 0 || turn % 4 === 3) ? (n < 12 ? anyMove(a, left, b, right, random) : { type: 'end' }) : choose(a, left, 'care', random);
        const next = previous.play(a, left, move);
        const other = game.play(b, right, move);
        // An event can find nothing to do
        assert(move.type === 'event' ? (next === left) === (other === right) : next !== left && other !== right, seed + ' ' + JSON.stringify(move));
        left = next;
        right = other;
        if (move.type === 'end') break;
      }
      assert.deepEqual(left, right);
      assert.equal(previous.totalOf(a, left), totalOf(b, right));
    }
    assert.equal(right.turn, 60);
    counts.set(land, (counts.get(land) ?? 0) + 1);
    if (counts.size === deck.lands.length && [...counts.values()].every(n => n === 48)) break;
  }
  assert.equal(counts.size, deck.lands.length);
  for (const [land, n] of counts) {
    assert.equal(n, 48);
    console.log(land, method, n, n * 60);
  }
}
if (player) console.log('Moves tried:', [...tried].map(([kind, n]) => kind + ' ' + n).join(', '));
