/** Paired care runs on real decks. Run from root with npx tsx app/sim/audit/pond.ts. */
import assert from 'node:assert/strict';
import { buildIndexes } from '../../src/data';
import { basePack } from '../../src/test/realData';
import { longGameIn, wildGameIn } from '../../src/lib/decks';
import { canDo, isOver, play, priceOf, seededRandom, startGame } from '../../src/lib/game';
import type { Move } from '../../src/lib/game';
import { WEATHER, weather } from '../../src/lib/pondWeather';
import { choose, end } from './bot';

const { decks, species, symbiosis } = buildIndexes([basePack]);
const pond = decks.find(d => d.id === 'beaver_pond')!;
for (const deal of [longGameIn, wildGameIn]) for (const mark of ['', WEATHER]) {
  let noChoice = 0, lost = 0, spent = 0, idle = 0, onDam = 0, noRain = 0, waiting = 0;
  const choices: Record<string, number> = {};
  for (let i = 1; i <= 12; i++) {
    const seed = 'long-p3' + String(i).padStart(3, '0');
    const b = deal(pond, species, symbiosis, seed + mark, 22)!;
    const random = seededRandom(pond.id + '/' + seed);
    let s = startGame(b);
    for (let turn = 0; turn < 60; turn++) {
      const sky = weather(b.seed, turn).sky;
      const actions: string[] = [];
      for (;;) {
        const work: Move = { type: s.dam?.leak ? 'mend' : 'build' };
        const m = s.dam && canDo(b, s, work) ? work : choose(b, s, 'care', random);
        if (m.type === 'end') break;
        const price = priceOf(b, s, m)!;
        spent += price;
        if (['mend', 'build', 'dam'].includes(m.type)) onDam += price;
        actions.push(m.type);
        assert(actions.length < 100);
        s = play(b, s, m);
      }
      if (!actions.length) idle++;
      if (sky !== 'wet') {
        noRain++;
        if (!actions.length) {
          waiting++;
          if (!(['mend', 'build', 'outlet', 'close', 'dam', 'drain', 'swap', 'wish'] as const).some(type => canDo(b, s, { type }))) noChoice++;
        }
        const first = actions[0] ?? 'end';
        choices[first] = (choices[first] ?? 0) + 1;
      }
      s = play(b, s, end);
      if (isOver(s)) s = play(b, s, { type: 'goOn' });
    }
    assert.equal(s.turn, 60);
    lost += s.lost.length;
  }
  console.log(deal.name, mark || 'current', { lost, spent, onDam, idle, noRain, waiting, noChoice, choices });
}
