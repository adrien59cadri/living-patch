/** npx tsx app/sim/audit/water.ts — identical deals, 48 per land and mode. */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack, francePack } from '../../src/test/realData';
import { longGameIn, wildGameIn } from '../../src/lib/decks';
import { canDo, forecastWater, setbackOf, isOver, play, seededRandom, startGame, type Move } from '../../src/lib/game';
import { choose, end } from './bot';

const { decks, species, symbiosis } = buildIndexes([basePack, francePack]);
for (const deck of decks.sort((a, b) => Number(b.id === 'beaver_pond') - Number(a.id === 'beaver_pond'))) {
  for (const deal of [longGameIn, wildGameIn]) {
    const blank = () => ({
      runs: 0, old: 0, now: 0, full: 0, changed: 0, direct: 0,
      oldFloods: 0, floods: 0, lowSpill: 0, oldWashed: 0, washed: 0, oldDriven: 0, driven: 0,
    });
    const rows = new Map<string, ReturnType<typeof blank>>();
    for (let i = 100; i <= 600; i++) {
      const seed = 'long-p3' + String(i).padStart(3, '0');
      const old = deal(deck, species, symbiosis, seed, 22)!;
      const land = old.setting.id;
      const row = rows.get(land) ?? blank();
      if (row.runs >= 48) continue;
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
          const { setback, strikes } = setbackOf(b, s);
          if (setback.id === 'flood' && strikes === s.turn + 1) {
            row[b === old ? 'oldFloods' : 'floods']++;
            if (b === now && forecastWater(b, s)!.spill < 2) row.lowSpill++;
          }
          s = play(b, s, end);
          if (isOver(s)) s = play(b, s, { type: 'goOn' });
        }
        assert.equal(s.turn, 60);
        row[b === old ? 'oldWashed' : 'washed'] += s.lost.filter(l => l.reason === 'was washed away by the flood').length;
        row[b === old ? 'oldDriven' : 'driven'] += s.lost.filter(l => l.reason.startsWith('left first when Flood came')).length;
        row[b === old ? 'old' : 'now'] += s.lost.length;
      }
      row.runs++;
      rows.set(land, row);
      if (rows.size === deck.lands.length && [...rows.values()].every(r => r.runs === 48)) break;
    }
    assert.equal(rows.size, deck.lands.length);
    for (const [land, r] of rows) {
      assert.equal(r.runs, 48);
      const outside = r.now * 4 > r.old * 5 || r.now * 5 < r.old * 3;
      const accepted = land === 'beaver_pond' && deal === longGameIn && r.old === 206 && r.now === 259;
      console.log(land, deal.name, JSON.stringify(r), accepted ? 'accepted +25.7%' : outside ? 'STOP' : 'ok');
    }
  }
}
