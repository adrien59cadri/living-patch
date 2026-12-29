/** npx tsx app/sim/audit/valley.ts. Same openings, then compare decisions on the same mature patches. */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import { wildGameIn } from '../../src/lib/decks';
import type { Move } from '../../src/lib/board';
import { play, startGame } from '../../src/lib/game';
import { isOver } from '../../src/lib/ground';
import { resistance } from '../../src/lib/invaders';
import { canDo, priceOf } from '../../src/lib/prices';
import { seededRandom } from '../../src/lib/random';
import { totalOf } from '../../src/lib/score';
import { shortLogOf } from '../../src/lib/debugLog';
import { replayGame } from '../../src/lib/replayGame';
import { MARSH } from '../../src/lib/water';
import { CLEAN_TURNS, VALLEY } from '../../src/lib/stepBack';
import { choose, end } from './bot';

const { decks, species, symbiosis } = buildIndexes([basePack]);
const pond = decks.find(d => d.id === 'beaver_pond')!;
const pay: Move = { type: 'stepBack' };
const rows = [];
const fromStart = process.argv.includes('--from-start');
const policies = ['care', 'points', 'end', 'payOnly'];
for (let i = 1; i <= 12; i++) {
  const seed = 'long-p3' + String(i).padStart(3, '0');
  const b = wildGameIn(pond, species, symbiosis, seed + VALLEY)!;
  for (const policy of policies) {
    const random = seededRandom(pond.id + '/' + seed);
    let start = startGame(b);
    const opening: Move[] = [];
    while (start.turn < 100 && start.long!.chapter! <= 4) {
      let m: Move = { type: 'goOn' };
      if (!isOver(start)) {
        m = fromStart && policy === 'end' ? end : choose(b, start, 'care', random);
        if (fromStart && policy === 'points') {
          const cards: Move[] = start.row.map(id => ({ type: 'add', id }));
          const best = cards.filter(c => canDo(b, start, c)).map(c => ({ c, value: totalOf(b, play(b, start, c)) }))
            .sort((a, z) => z.value - a.value)[0];
          if (best && best.value > totalOf(b, start)) m = best.c;
        }
      }
      const next = play(b, start, m);
      assert(next !== start && opening.length < 2000);
      opening.push(m);
      start = next;
    }
    let s = start;
    const moves = [...opening];
    let won = 0;
    const sample = { turns: 0, none: 0, one: 0, many: 0, repeats: 0, weakPay: 0, payAndPull: 0, losses: 0, effort: 0 };
    let previous = new Set<string>();
    const replay = (label: string) => {
      if (!process.argv.includes('--codes') || policy !== 'care' || (i !== 1 && i !== 4)) return;
      const log = shortLogOf(b, s, { seed: b.seed, rules: b.rules, moves, place: pond.id, mode: 'wild' });
      const result = replayGame(log, { decks, species, symbiosis });
      assert(result.code, result.error);
      assert.deepEqual(result.code.moves, moves);
      console.log(label + '\n' + log);
    };
    if (start.long!.chapter! > 4) replay('Chapter 5');
    const act = (m: Move) => {
      const next = play(b, s, m);
      assert(next !== s && moves.length < 3000);
      moves.push(m);
      s = next;
    };
    const options = (): Move[] => [
      ...s.row.map(id => ({ type: 'add', id } as const)),
      ...Object.keys(s.cover).map(id => ({ type: 'pull', id } as const)),
      pay, { type: 'dam' } as const, { type: 'nursery' } as const,
    ].filter(m => canDo(b, s, m));
    for (let t = 1; t <= 40 && start.long!.chapter! > 4; t++) {
      // Count a consequential action versus waiting. Exclude churn (swap, wish, retargeting).
      if (!won) {
        const jobs = options().filter(m => priceOf(b, s, m)! > 0);
        const ids = new Set(jobs.map(m => JSON.stringify(m)));
        sample.turns++;
        sample[ids.size === 0 ? 'none' : ids.size === 1 ? 'one' : 'many']++;
        if (ids.size && [...ids].every(id => previous.has(id))) sample.repeats++;
        if (jobs.some(m => m.type === 'stepBack')) {
          if (resistance(b, s).wet < 2 || s.water! < MARSH) sample.weakPay++;
          if (jobs.some(m => m.type === 'pull')) sample.payAndPull++;
        }
        previous = ids;
      }
      if (policy === 'payOnly' && canDo(b, s, pay)) act(pay);
      if (policy !== 'end' && policy !== 'payOnly') {
        for (;;) {
          const available = options();
          const score = (m: Move) => totalOf(b, play(b, s, m));
          const best = policy === 'points' ? available.map(m => ({ m, value: score(m) })).sort((a, b) => b.value - a.value)[0] : null;
          const move = best && best.value > totalOf(b, s) ? best.m :
            available.find(m => m.type === 'pull') ?? available.find(m => m.type === 'stepBack')
            ?? (policy === 'care' ? choose(b, s, 'care', random) : end);
          if (move.type === 'end') break;
          act(move);
        }
      }
      act(end);
      // Include the decision that earns the award. Stop sampling, but keep playing for the end replay.
      if (!won) {
        sample.losses = s.lost.length - start.lost.length;
        sample.effort = s.effort;
        if (s.long!.retreat?.clean === CLEAN_TURNS) won = t;
      }
    }
    if (sample.turns) replay('After 40 turns');
    rows.push({ seed, policy, chapter: start.long!.chapter, turn: start.turn, won, ...sample });
    if (policy === 'end') assert.equal(won, 0);
    if (process.argv.includes('--example') && i === 1 && policy === 'care') console.log(JSON.stringify({ seed: b.seed, rules: b.rules, moves: opening }));
  }
}
console.table(rows);
for (const policy of policies) {
  const runs = rows.filter(r => r.policy === policy);
  const reached = runs.filter(r => r.turns);
  const sum = (key: 'turns' | 'none' | 'one' | 'many' | 'repeats' | 'weakPay' | 'payAndPull' | 'losses' | 'effort') =>
    reached.reduce((n, r) => n + r[key], 0);
  console.log(policy, 'reached', reached.length, 'won', reached.filter(r => r.won).length,
    'turns', sum('turns'), 'none', sum('none'), 'one', sum('one'), 'many', sum('many'),
    'repeats', sum('repeats'), 'weakPay', sum('weakPay'), 'payAndPull', sum('payAndPull'), 'losses', sum('losses'), 'unused effort', sum('effort'));
}
