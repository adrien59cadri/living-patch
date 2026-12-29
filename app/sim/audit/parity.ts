/** npx tsx app/sim/audit/parity.ts /path/to/baseline-checkout [deck mode | daily]
 * Run each engine with its own packs. Only the baseline chooses moves. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { buildIndexes } from '../../src/data';
import { basePack, francePack } from '../../src/test/realData';
import * as game from '../../src/lib/game';
import * as deals from '../../src/lib/decks';

const [, , root, place, mode] = process.argv;
assert(root, 'Pass a separate baseline checkout with dependencies installed');
const load = createRequire(resolve(root, 'app/package.json'));
const previous: typeof game = load('./src/lib/game.ts');
const before: typeof deals = load('./src/lib/decks.ts');
const { choose }: typeof import('./bot') = load('./sim/audit/bot.ts');
const packs = load('./src/test/realData.ts');
const old = load('./src/data').buildIndexes([packs.basePack, packs.francePack]) as ReturnType<typeof buildIndexes>;
const now = buildIndexes([basePack, francePack]);
console.log('Comparing', previous.LONG_RULES, 'to', game.LONG_RULES);

// Functions are exercised by playing. Compare all serializable deal fields except the version.
const dealData = (board: game.Board) => JSON.parse(JSON.stringify({ ...board, rules: undefined },
  (_, v) => v instanceof Map || v instanceof Set ? [...v] : v));

if (!place || place === 'daily') {
  for (let i = 1; i <= 30; i++) {
    const d = old.decks[(i - 1) % old.decks.length];
    const date = '2026-11-' + String(i).padStart(2, '0');
    const a = before.puzzleIn(d, old.species, old.symbiosis, date)!;
    const b = deals.puzzleIn(now.decks.find(n => n.id === d.id)!, now.species, now.symbiosis, date)!;
    assert.deepEqual(dealData(a.board), dealData(b.board));
    assert.deepEqual(a.goal, b.goal);
    console.log(date, d.id, a.goal.best);
  }
}

for (const deck of old.decks) for (const method of ['longGameIn', 'wildGameIn'] as const) {
  if ((place && place !== deck.id) || (mode && mode !== method)) continue;
  const target = now.decks.find(d => d.id === deck.id)!;
  const counts = new Map<string, number>();
  for (let i = 100; i <= 600; i++) {
    const seed = 'long-p3' + i;
    const a = before[method](deck, old.species, old.symbiosis, seed)!;
    const land = a.setting.id;
    if (counts.get(land) === 48) continue;
    const b = deals[method](target, now.species, now.symbiosis, seed)!;
    assert.deepEqual(dealData(a), dealData(b));
    let left = previous.startGame(a);
    let right = game.startGame(b);
    assert.deepEqual(left, right);
    const random = previous.seededRandom(deck.id + '/' + seed);
    for (let turn = 0; turn < 60; turn++) {
      for (let n = 0; ; n++) {
        assert(n < 100);
        const move: game.Move = previous.isOver(left) ? { type: 'goOn' } : choose(a, left, 'care', random);
        const next = previous.play(a, left, move);
        const other = game.play(b, right, move);
        assert(next !== left && other !== right, seed + JSON.stringify(move));
        left = next;
        right = other;
        if (move.type === 'end') break;
      }
      assert.deepEqual(left, right);
      assert.equal(previous.totalOf(a, left), game.totalOf(b, right));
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
