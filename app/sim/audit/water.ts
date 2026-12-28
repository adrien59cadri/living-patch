/** npx tsx app/sim/audit/water.ts — identical deals, 12 per land and mode. */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack, francePack } from '../../src/test/realData';
import { longGameIn, wildGameIn } from '../../src/lib/decks';
import { canDo, forecastWater, isOver, play, seededRandom, startGame, type Move } from '../../src/lib/game';
import { choose, end } from './bot';

const { decks, species, symbiosis } = buildIndexes([basePack, francePack]);
for (const deck of decks.sort((a, b) => Number(b.id === 'beaver_pond') - Number(a.id === 'beaver_pond'))) {
  for (const deal of [longGameIn, wildGameIn]) {
    const rows = new Map<string, { runs: number; old: number; now: number; full: number; changed: number; direct: number }>();
    for (let i = 1; i <= 200; i++) {
      const seed = 'long-p3' + String(i).padStart(3, '0');
      const old = deal(deck, species, symbiosis, seed, 22)!;
      const land = old.setting.id;
      const row = rows.get(land) ?? { runs: 0, old: 0, now: 0, full: 0, changed: 0, direct: 0 };
      if (row.runs >= 12) continue;
      const now = deal(deck, species, symbiosis, seed, 23)!;
      assert.deepEqual(now.deck, old.deck);
      assert.deepEqual(now.start, old.start);
      const actions: string[] = [];
      for (const b of [old, now]) {
        const random = seededRandom(deck.id + '/' + seed);
        let s = startGame(b);
        for (let turn = 0; turn < 60; turn++) {
          const jobs: Move[] = [];
          for (;;) {
            const usual = choose(b, s, 'care', random);
            const fix: Move = { type: s.store?.leak ? 'mend' : 'build' };
            const flow = forecastWater(b, s);
            const move = flow && canDo(b, s, fix) && (flow.leak || flow.spill) ? fix
              : flow && flow.next.empty === 1 && canDo(b, s, { type: 'protect' }) && s.long!.strikes === s.turn + 1
                ? { type: 'protect' } as const : usual;
            if (move.type === 'end') break;
            if (move !== usual && !jobs.includes(fix) && !jobs.some(m => ['mend', 'build', 'protect'].includes(m.type))) row.direct++;
            jobs.push(move);
            assert(jobs.length < 100);
            s = play(b, s, move);
          }
          if (b === old) actions.push(JSON.stringify(jobs));
          else {
            if (actions[turn] !== JSON.stringify(jobs)) row.changed++;
            const flow = forecastWater(b, s)!;
            if (flow.next.stored === flow.limit) row.full++;
          }
          s = play(b, s, end);
          if (isOver(s)) s = play(b, s, { type: 'goOn' });
        }
        assert.equal(s.turn, 60);
        row[b === old ? 'old' : 'now'] += s.lost.length;
      }
      row.runs++;
      rows.set(land, row);
      if (rows.size === deck.lands.length && [...rows.values()].every(r => r.runs === 12)) break;
    }
    for (const [land, r] of rows) console.log(land, deal.name, JSON.stringify(r), r.now * 4 > r.old * 5 ? 'STOP' : 'ok');
  }
}
