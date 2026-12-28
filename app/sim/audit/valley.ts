/** npx tsx app/sim/audit/valley.ts. Same openings, then compare decisions on the same mature patches. */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import { wildGameIn } from '../../src/lib/decks';
import { canDo, isOver, play, seededRandom, startGame, totalOf, type Move } from '../../src/lib/game';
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
    let choices = 0, competing = 0, pulls = 0, won = 0;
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
      const count = options().length;
      if (count) choices++;
      if (count > 1) competing++;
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
          if (move.type === 'pull') pulls++;
          act(move);
        }
      }
      act(end);
      if (!won && s.long!.retreat?.clean === CLEAN_TURNS) won = t;
    }
    rows.push({ seed, policy, chapter: start.long!.chapter, turn: start.turn, choices, competing, pulls, won, losses: s.lost.length - start.lost.length, effort: s.effort });
    if (policy === 'end') assert.equal(won, 0);
    if (process.argv.includes('--example') && i === 1 && policy === 'care') console.log(JSON.stringify({ seed: b.seed, rules: b.rules, moves: opening }));
  }
}
console.table(rows);
for (const policy of policies) {
  const runs = rows.filter(r => r.policy === policy);
  console.log(policy, 'reached chapter five', runs.filter(r => r.chapter === 5).length, 'won', runs.filter(r => r.won).length,
    'two actions', runs.reduce((n, r) => n + r.competing, 0), 'choices', runs.reduce((n, r) => n + r.choices, 0));
}
