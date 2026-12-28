import { describe, expect, it } from 'vitest';
import { countOf, isOver, linkSentence, linkWords, linksOf, movesFrom, nameOf, play, seededRandom, startGame } from '../game';
import type { Move } from '../game';
import { historyOf } from '../turns';
import { longGameIn, puzzleIn } from '../decks';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { wordsOf } from '../../../../pack-tools/lib/interactions';

const { species, symbiosis, decks: [deck] } = buildIndexes([basePack]);

describe('the story of a game', () => {
  const games = Array.from({ length: 24 }, (_, i) => {
    const { board } = puzzleIn(deck, species, symbiosis, `2027-05-${i}`)!;
    const random = seededRandom(`turns/${i}`);
    let state = startGame(board);
    const moves: Move[] = [];
    while (!isOver(state)) {
      const options: Move[] = [...movesFrom(board, state), { type: 'end' }];
      moves.push(options[Math.floor(random() * options.length)]);
      state = play(board, state, moves[moves.length - 1]);
    }
    return { board, state, moves };
  });

  it('keeps how many there were each turn, up to how things stand now', () => {
    for (const { board, state, moves } of games) {
      const { snapshots } = historyOf(board, moves);
      expect(snapshots).toHaveLength(state.turn + 1);
      const now = snapshots[snapshots.length - 1].count;
      expect(Object.keys(now).sort()).toEqual([...state.patch].sort());
      for (const id of state.patch) expect(now[id]).toBe(countOf(board, state, id));
    }
  });

  it('tells of every loss, with what followed from it marked', () => {
    let followed = 0;
    for (const { board, state, moves } of games) {
      const { beats } = historyOf(board, moves);
      const told = beats.filter(b => / (is lost|leaves)$/.test(b.title));
      expect(told.map(b => b.id)).toEqual(state.lost.map(l => l.id));
      followed += told.filter(b => b.follows).length;
      for (const { why, id } of beats) {
        expect(why).not.toMatch(/undefined|left: /);
        expect(id === undefined || board.speciesById.has(id)).toBe(true);
      }
    }
    expect(followed).toBeGreaterThan(0);
  });

  it('tells what the player and the volunteers did', () => {
    const board = longGameIn(deck, species, symbiosis, 'a')!;
    const { beats } = historyOf(board, [{ type: 'end' }, { type: 'volunteer' }, { type: 'event', id: 'crew' }, { type: 'event', id: 'weeds_came' }, { type: 'end' }, { type: 'end' }]);
    const told = beats.map(b => `${b.title}: ${b.why}`);
    expect(beats.find(b => b.title === 'Your volunteers at work')?.helper?.amount).toMatch(/^−1 /);
    expect(told).toContain('Invited volunteers: You now gain 5 effort a turn');
    expect(told).toContainEqual(expect.stringMatching(/^While you were away: Trained volunteers/));
    expect(told).toContainEqual(expect.stringMatching(/^Your volunteers at work: Your trained volunteers pulled out /));
    expect(beats.every(b => b.id || b.icon)).toBe(true);
  });

  it('words a link from either end', () => {
    const { board } = games[0];
    const link = board.links[0];
    expect(linkWords(board, link, link.from)).toContain(nameOf(board, link.to));
    expect(linkWords(board, link, link.to)).toContain(nameOf(board, link.from));
    expect(linkWords(board, link, link.to)).not.toMatch(/^Is /);
    expect(linksOf(board, [link.to], link.from)).toContain(link);
  });

  // A player asked whether a crow really eats a goose. It takes eggs and goslings
  it('says what is eaten, and by whom', () => {
    const { board } = games[0];
    const told = (source: string, target: string) => {
      const sym = symbiosis.find(s => s.source === source && s.targets.includes(target))!;
      const link = { from: source, to: target, words: wordsOf(sym) };
      const all = { ...board, speciesById: new Map(species.map(s => [s.id, s])) };
      return [linkSentence(all, link), linkWords(all, link, target)];
    };
    expect(told('bird_american-crow', 'bird_canada-goose')).toEqual(['American Crow eats eggs and goslings of Canada Goose', 'Loses eggs and goslings to American Crow']);
    expect(told('amphibian_green-frog', 'plant_green-algae')[0]).toMatch(/^Green Frog feeds on .* while still a tadpole$/);
  });
});

it('replays water with the corresponding counts and distinguishes weather checks from breaks', () => {
  const pond = buildIndexes([basePack]).decks.find(d => d.id === 'beaver_pond')!;
  const ends: Move[] = Array(38).fill({ type: 'end' });
  const old = longGameIn(pond, species, symbiosis, 'long-77777', 17)!;
  const past = historyOf(old, ends).snapshots;
  expect(past[0].water).toEqual({ level: old.startWater, events: [] });
  expect(past.some(s => s.water?.events.includes('Dry year began'))).toBe(true);
  expect(past.some(s => s.water?.events.includes('Dam broke'))).toBe(true);
  const trial = longGameIn(pond, species, symbiosis, 'long-77777!pond1', 22)!;
  const current = historyOf(trial, [{ type: 'mend' }, ...ends]).snapshots;
  expect(current[0].water?.events).toEqual(['You worked on the dam']);
  expect(current.every(s => s.water?.sky && s.water.limit !== undefined && !s.water.events.includes('Dam broke'))).toBe(true);
});
