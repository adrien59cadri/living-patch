import { describe, expect, it } from 'vitest';
import { countOf, isOver, linkWords, linksOf, movesFrom, nameOf, play, seededRandom, startGame } from '../game';
import type { Move } from '../game';
import { historyOf } from '../turns';
import { puzzleIn } from '../decks';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';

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
        expect(board.speciesById.has(id)).toBe(true);
      }
    }
    expect(followed).toBeGreaterThan(0);
  });

  it('words a link from either end', () => {
    const { board } = games[0];
    const link = board.links[0];
    expect(linkWords(board, link, link.from)).toContain(nameOf(board, link.to));
    expect(linkWords(board, link, link.to)).toContain(nameOf(board, link.from));
    expect(linkWords(board, link, link.to)).not.toMatch(/^Is /);
    expect(linksOf(board, [link.to], link.from)).toContain(link);
  });
});
