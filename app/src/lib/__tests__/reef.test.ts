import { expect, test } from 'vitest';
import { seededRandom } from '../random';
import { alive, deal, finish, move, year, type Side } from '../reef';

test('surveying beats the best blind policy by 25 percentage points', () => {
  const scores = ['same', 'alternate', 'random', 'guess', 'survey', 'known'].map(policy => {
    let wins = 0;
    for (let seed = 0; seed < 600; seed++) {
      const random = seededRandom('policy' + seed);
      const coin = (): Side => random() < 0.5 ? 0 : 1;
      let t = deal(String(seed));
      for (let i = 0; i < 6; i++) {
        if (policy === 'same' || policy === 'alternate') {
          t = move(t, policy === 'same' || i % 2 === 0 ? 0 : 1, 'boat');
        } else if (policy === 'random') {
          const work = () => random() < 0.5 ? 'shell' : 'survey';
          t = random() < 1/3 ? move(t, coin(), 'boat') : move(move(t, coin(), work()), coin(), work());
        } else {
          const work = policy === 'survey' && i % 2 ? 'survey' : 'shell';
          t = move(move(t, 0, work), 1, work);
        }
        t = year(t);
      }
      const seen = policy === 'known' ? t.arrivals : [0, 1].map(side => t.notes.some(n => n.side === side && n.origin === 'wild'));
      const target = policy === 'same' || policy === 'alternate' ? 0 :
        policy === 'random' || seen[0] === seen[1] ? coin() : seen[0] ? 1 : 0;
      if (finish(t, target).history[11].every(alive)) wins++;
    }
    return wins / 600;
  });
  console.table(scores);
  expect(scores[4] - Math.max(...scores.slice(0, 4))).toBeGreaterThanOrEqual(0.25);
  expect(scores[5]).toBeGreaterThan(0.75);
});

test('a survey cannot separate last year’s boat from wild young', () => {
  const start = deal('bay');
  const sent = move(start, 0, 'boat');
  expect(move(sent, 1, 'shell')).toBe(sent);
  expect(year(start)).toBe(start);
  expect(move(year(sent), 0, 'survey').notes[0].origin).toBe('unknown');
});
