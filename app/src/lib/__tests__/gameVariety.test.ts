import { describe, expect, it } from 'vitest';
import { EFFORT_PER_TURN, canAdd, canLive, canProtect, chainSteps, costOf, dailySeed, isOver, linksOf, play, scoreOf, startGame, unlockedBy } from '../game';
import type { Board, GameState, Move } from '../game';
import { SETTINGS } from '../settings';
import { PLACES, puzzleIn, speciesIn } from '../places';
import { buildIndexes } from '../../data';
import type { LoadedPack } from '../../data';
import taxaFile from '../../../../pack-tools/taxa.json';
import baseFile from '../../../../pack-tools/packs/0-base.json';

/*
 * Does the game stay varied? Plays four months of real daily puzzles. Key species such as oaks may
 * turn up often, as they do in the valley. What must change is what is hard, and what works.
 */
const { species, symbiosis } = buildIndexes([{ ...baseFile, taxa: taxaFile.taxa } as unknown as LoadedPack]);
const [place] = PLACES;
const DAYS = 120;
const puzzles = Array.from({ length: DAYS }, (_, i) =>
  puzzleIn(place, species, symbiosis, dailySeed(new Date(2027, 2, 1 + i)))!);
const cards = puzzles.map(({ board }) => [...board.start, ...board.deck]);
const overlap = (a: string[], b: string[]) => a.filter(id => b.includes(id)).length / new Set([...a, ...b]).size;
const average = (list: number[]) => list.reduce((sum, n) => sum + n, 0) / list.length;
const total = (board: Board, state: GameState) => scoreOf(board, state.patch, state.held).total;

/** The least effort to bring an animal in from here, counting whatever it still needs to eat. */
function effortToBring(board: Board, patch: string[], id: string, depth = 3): number {
  let effort = 0;
  let here = patch;
  for (const need of board.needs.get(id) ?? []) {
    if (need.providers.some(p => here.includes(p))) continue;
    if (depth === 0) return Infinity;
    const [cheapest] = need.providers.filter(p => p !== id)
      .map(p => ({ p, effort: effortToBring(board, here, p, depth - 1) })).sort((a, b) => a.effort - b.effort);
    if (!cheapest) return Infinity;
    effort += cheapest.effort;
    here = [...here, cheapest.p];
  }
  return effort + costOf(board, here, id).total;
}

type Style = (board: Board, state: GameState, id: string) => number;
const gain = (b: Board, s: GameState, id: string) => scoreOf(b, [...s.patch, id]).total - scoreOf(b, s.patch).total;
/** Ways people play: each values different species. */
const STYLES: Record<string, Style> = {
  'climbs the food chain': (b, s, id) => 3 * chainSteps(b, [...s.patch, id]).get(id)! + unlockedBy(b, s, id).length,
  'connects everything': (b, s, id) => linksOf(b, s.patch, id).length + unlockedBy(b, s, id).length / 2,
  'plants first': (b, s, id) => (b.needs.has(id) ? gain(b, s, id) : s.turn < 4 ? 20 : 1),
  'wants value for effort': (b, s, id) => (gain(b, s, id) + unlockedBy(b, s, id).length) / costOf(b, s.patch, id).total,
};

function playStyle(board: Board, style: Style): GameState {
  let state = startGame(board);
  while (!isOver(state)) {
    const now = state;
    // Something to save up for has to be worth the turns spent waiting
    const worth = (id: string) => {
      const short = Math.max(0, costOf(board, now.patch, id).total - now.effort);
      return style(board, now, id) / (1 + Math.ceil(short / EFFORT_PER_TURN));
    };
    const [want] = state.row.filter(id => canLive(board, state, id)).sort((a, b) => worth(b) - worth(a));
    const move: Move = state.invaderPresent ? { type: 'pull' }
      : !want ? { type: 'swap' } : canAdd(board, state, want) ? { type: 'add', id: want } : { type: 'wait' };
    state = play(board, state, move);
  }
  return state;
}

/** The best game found from here: the same kind of search that sets the stars, only narrower. */
function bestFrom(board: Board, from: GameState, width = 12): GameState {
  let games = [from];
  while (!isOver(games[0])) {
    const next = new Map<string, GameState>();
    for (const state of games) {
      const moves: Move[] = state.row.filter(id => canAdd(board, state, id)).map(id => ({ type: 'add', id }));
      moves.push({ type: 'swap' }, { type: 'wait' });
      if (state.invaderPresent) moves.push({ type: 'pull' });
      if (canProtect(board, state)) moves.push({ type: 'protect' });
      for (const move of moves) {
        const after = play(board, state, move);
        next.set([[...after.patch].sort(), after.row, after.effort, after.invaderPresent, after.isProtected].join('|'), after);
      }
    }
    games = [...next.values()].sort((a, b) => total(board, b) - total(board, a)).slice(0, width);
  }
  return games[0];
}

const byStyle = Object.entries(STYLES).map(([name, style]) => ({
  name, scores: puzzles.map(({ board }) => total(board, playStyle(board, style))),
}));

describe('from day to day', () => {
  it('only uses species recorded in the Pennypack valley, and most of those that can appear do', () => {
    const recorded = new Set(place.species);
    expect(place.species.filter(id => !species.some(s => s.id === id))).toEqual([]);
    expect(cards.flat().filter(id => !recorded.has(id))).toEqual([]);
    expect(new Set(cards.flat()).size).toBeGreaterThan(120);
  });

  it('shares few cards between one day and the next', () => {
    expect(average(cards.slice(1).map((c, i) => overlap(c, cards[i])))).toBeLessThan(0.3);
    expect(new Set(puzzles.map(({ board }) => [...board.start].sort().join())).size).toBeGreaterThan(DAYS * 0.9);
  });

  it('moves between woods, meadow and creek', () => {
    const settings = puzzles.map(({ board }) => board.setting.id);
    expect(settings.filter((id, i) => i > 0 && id === settings[i - 1])).toEqual([]);
    expect(new Set(settings).size).toBe(3);
  });

  it('knows what kind of land every species belongs in', () => {
    const known = new Set(SETTINGS.flatMap(s => [...s.habitats]));
    expect(speciesIn(place, species).filter(s => !s.habitat?.some(h => known.has(h))).map(s => s.id)).toEqual([]);
  });

  it('brings a different setback from one day to the next, and all of them in a week', () => {
    const setbacks = puzzles.map(({ board }) => board.setback.id);
    expect(setbacks.filter((id, i) => i > 0 && id === setbacks[i - 1])).toEqual([]);
    expect(new Set(setbacks.slice(0, 7)).size).toBe(4);
    expect(new Set(puzzles.map(({ board }) => `${board.invaderArrives}, ${board.setbackStrikes}`)).size).toBe(9);
  });

  it('brings a different invasive plant each day', () => {
    const invaders = puzzles.map(({ board }) => board.invader!.species.id);
    expect(invaders.filter((id, i) => i > 0 && id === invaders[i - 1])).toEqual([]);
    expect(new Set(invaders).size).toBeGreaterThanOrEqual(6);
  });
});

describe('from one starting patch to another', () => {
  it('makes the same animal much easier to bring in on some days than on others', () => {
    const first = new Map<string, number[]>();
    for (const { board } of puzzles) {
      const state = startGame(board);
      for (const id of board.deck.filter(d => board.needs.has(d))) {
        first.set(id, [...(first.get(id) ?? []), effortToBring(board, state.patch, id)]);
      }
    }
    const often = [...first.values()].filter(list => list.length >= 8);
    expect(often.length).toBeGreaterThan(20);
    const varies = often.filter(list => Math.max(...list) >= 2 * Math.min(...list)).length / often.length;
    console.info(`animals at least twice as hard on some days: ${Math.round(varies * 100)}% of ${often.length}`);
    expect(varies).toBeGreaterThan(0.7);
  });
});

describe('within one patch', () => {
  it('rewards different openings, and they lead to different patches', () => {
    const sample = puzzles.slice(0, 21).map(({ board, goal }) => {
      const start = startGame(board);
      const good = start.row.filter(id => canAdd(board, start, id))
        .map(id => bestFrom(board, play(board, start, { type: 'add', id })))
        .filter(end => total(board, end) >= goal.stars[1])
        // Every game shares the starting plants, so only what was added counts
        .map(end => end.patch.filter(id => !board.start.includes(id)));
      return { openings: good.length, alike: good.flatMap((a, i) => good.slice(i + 1).map(b => overlap(a, b))) };
    });
    const openings = average(sample.map(s => s.openings));
    const alike = average(sample.flatMap(s => s.alike));
    console.info(`openings that can earn two stars: ${openings.toFixed(1)}, how alike their best patches are: ${alike.toFixed(2)}`);
    expect(openings).toBeGreaterThan(2);
    expect(alike).toBeLessThan(0.75);
  });

  it('offers a real choice on most turns', () => {
    let choices = 0;
    let turns = 0;
    for (const { board } of puzzles) {
      let state = startGame(board);
      while (!isOver(state)) {
        const open = state.row.filter(id => canAdd(board, state, id));
        turns += 1;
        // Buying now or saving up for something better are both choices
        if (open.length >= 1 && state.row.filter(id => canLive(board, state, id)).length >= 2) choices += 1;
        state = play(board, state, open.length > 0 ? { type: 'add', id: open[0] } : { type: 'swap' });
      }
    }
    console.info(`turns with a choice: ${Math.round((choices / turns) * 100)}%`);
    expect(choices / turns).toBeGreaterThan(0.75);
  });
});

describe('between ways of playing', () => {
  it('has no single style that is best every day, so it pays to suit your play to the patch', () => {
    const best = puzzles.map((_, day) => Math.max(...byStyle.map(s => s.scores[day])));
    const styles = byStyle.map(({ name, scores }) => ({
      name,
      mean: average(scores),
      // Best alone: a tie is not a win
      alone: scores.filter((score, day) => byStyle.every(other => other.name === name || other.scores[day] < score)).length / DAYS,
    }));
    console.info([
      ...styles.map(s => `${s.name}: ${s.mean.toFixed(1)} points, best alone on ${Math.round(s.alone * 100)}% of days`),
      `the best style for each day: ${average(best).toFixed(1)} points`,
    ].join('\n'));
    for (const { alone } of styles) expect(alone).toBeLessThan(0.5);
    expect(average(best)).toBeGreaterThan(1.05 * Math.max(...styles.map(s => s.mean)));
  });
});
