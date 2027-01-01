import { dailyProgress, scheduledDay } from '../dailyGoals';
import { describe, expect, it } from 'vitest';
import { play, startGame } from '../game';
import { isOver } from '../ground';
import { eatenNext } from '../herd';
import { canLive, unlockedBy } from '../needs';
import { EFFORT_PER_TURN, MOST_DISCOVERIES, PILLAR_BONUS } from '../numbers';
import { canAdd, canDo, costOf } from '../prices';
import { bestGame, movesFrom } from '../puzzle';
import { dailySeed } from '../random';
import { chainSteps, linksOf, pillarsOf, scoreOf, totalOf } from '../score';
import type { Board, GameState, Move } from '../board';
import { SETTINGS } from '../settings';
import { WISH_KINDS } from '../wishes';
import { puzzleIn, speciesIn } from '../decks';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';

/*
 * Does the game stay varied? Plays four months of real daily puzzles. Key species such as oaks may
 * turn up often, as they do in the valley. What must change is what is hard, and what works.
 */
const { species, symbiosis, speciesById, decks } = buildIndexes([basePack]);
const [deck] = decks;
const familiarityOf = (id: string) => speciesById.get(id)?.familiarity ?? 'recognisable';
const DAYS = 120;
const puzzles = Array.from({ length: DAYS }, (_, i) =>
  puzzleIn(deck, species, symbiosis, dailySeed(new Date(2027, 2, 1 + i)))!);
const cards = puzzles.map(({ board }) => [...board.start, ...board.deck]);
const overlap = (a: string[], b: string[]) => a.filter(id => b.includes(id)).length / new Set([...a, ...b]).size;
const average = (list: number[]) => list.reduce((sum, n) => sum + n, 0) / list.length;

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
  return effort + costOf(board, { patch: here }, id).total;
}

type Style = (board: Board, state: GameState, id: string) => number;
const gain = (b: Board, s: GameState, id: string) => scoreOf(b, [...s.patch, id]).total - scoreOf(b, s.patch).total;
/** Which species people prefer. */
const STYLES: Record<string, Style> = {
  'climbs the food chain': (b, s, id) => 3 * chainSteps(b, [...s.patch, id]).get(id)! + unlockedBy(b, s, id).length,
  'connects everything': (b, s, id) => linksOf(b, s.patch, id).length + unlockedBy(b, s, id).length / 2,
  'plants first': (b, s, id) => (b.needs.has(id) ? gain(b, s, id) : s.turn < 4 ? 20 : 1),
  'wants value for effort': (b, s, id) => (gain(b, s, id) + unlockedBy(b, s, id).length) / costOf(b, s, id).total,
};

/** How people look after the land. */
interface Care { pulls: boolean; volunteers: number; deer: 'cull' | 'fence' | 'ignore' }
const CARES: Record<string, Care> = {
  'only adds species': { pulls: false, volunteers: 0, deer: 'ignore' },
  'pulls invasive plants': { pulls: true, volunteers: 0, deer: 'ignore' },
  'keeps the herd small': { pulls: true, volunteers: 2, deer: 'cull' },
  'fences its plants': { pulls: true, volunteers: 2, deer: 'fence' },
};

function playStyle(board: Board, style: Style, care: Care): GameState {
  let state = startGame(board);
  const next = (): Move => {
    const now = state;
    const wanted: Move[] = [
      ...(care.pulls ? board.invaders.map((i): Move => ({ type: 'pull', id: i.species.id })) : []),
      ...(care.deer === 'cull' && now.herd >= 3 ? [{ type: 'cull' } as Move] : []),
      ...(care.deer === 'fence' ? eatenNext(board, now).map((id): Move => ({ type: 'fence', id })) : []),
      ...(now.volunteers < care.volunteers && now.turn < 8 ? [{ type: 'volunteer' } as Move] : []),
    ];
    const chore = wanted.find(m => canDo(board, now, m));
    if (chore) return chore;
    // Something to save up for has to be worth the turns spent waiting
    const worth = (id: string) => {
      const short = Math.max(0, costOf(board, now, id).total - now.effort);
      return (style(board, now, id) + 0.2) / (1 + Math.ceil(short / EFFORT_PER_TURN));
    };
    const [want] = now.row.filter(id => canLive(board, now, id)).sort((a, b) => worth(b) - worth(a));
    const useful = want && style(board, now, want) > 0;
    if (useful) return canAdd(board, now, want) ? { type: 'add', id: want } : { type: 'end' };
    // Nothing useful on offer: look for something better, or plant something cheap for later
    if (now.effort > 1 && canDo(board, now, { type: 'swap' })) return { type: 'swap' };
    return want && canAdd(board, now, want) ? { type: 'add', id: want } : { type: 'end' };
  };
  while (!isOver(state)) state = play(board, state, next());
  return state;
}

const byStyle = Object.entries(STYLES).map(([name, style]) => ({
  name, scores: puzzles.map(({ board }) => totalOf(board, playStyle(board, style, CARES['keeps the herd small']))),
}));

describe('from day to day', () => {
  it('only uses species recorded in the Pennypack valley, and most of those that can appear do', () => {
    const recorded = new Set(deck.species);
    expect(deck.species.filter(id => !species.some(s => s.id === id))).toEqual([]);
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

  it('deals mostly species people know, with a few to discover', () => {
    const share = (kind: string) => cards.flat().filter(id => familiarityOf(id) === kind).length / cards.flat().length;
    const firstRow = puzzles.map(({ board }) => [...board.start, ...startGame(board).row].filter(id => familiarityOf(id) === 'discovery').length);
    const inDeck = cards.map(c => c.filter(id => familiarityOf(id) === 'discovery').length);
    // A little-known food is fine as an extra, not as the only way
    const stuck = puzzles.flatMap(({ board }) => [...board.needs].filter(([, needs]) => needs.some(n => n.providers.every(p => familiarityOf(p) === 'discovery'))).map(([id]) => id));
    console.info(`familiar ${Math.round(share('familiar') * 100)}%, recognisable ${Math.round(share('recognisable') * 100)}%, discoveries ${Math.round(share('discovery') * 100)}%, most in a deck ${Math.max(...inDeck)}, most at the start ${Math.max(...firstRow)}, only fed by discoveries: ${[...new Set(stuck)].join(', ') || 'none'}`);
    expect(share('familiar')).toBeGreaterThan(0.54);
    expect(share('discovery')).toBeGreaterThan(0.04);
    expect(Math.max(...inDeck)).toBeLessThanOrEqual(MOST_DISCOVERIES + 2);
    expect(Math.max(...firstRow)).toBeLessThanOrEqual(1);
    // Its caterpillars really do need this one plant here
    expect(stuck.filter(id => id !== 'insect_black-swallowtail')).toEqual([]);
  });

  it('knows what kind of land every species belongs in', () => {
    const known = new Set(SETTINGS.flatMap(s => [...s.habitats]));
    expect(speciesIn(deck, species).filter(s => !s.habitat?.some(h => known.has(h))).map(s => s.id)).toEqual([]);
  });

  it('brings a different setback from one day to the next, and all of them in a week', () => {
    const setbacks = puzzles.map(({ board }) => board.setback.id);
    expect(setbacks.filter((id, i) => i > 0 && id === setbacks[i - 1])).toEqual([]);
    expect(new Set(setbacks.slice(0, 7)).size).toBe(3);
    expect(new Set(puzzles.map(({ board }) => [...board.invaders.map(i => i.arrives), board.setbackStrikes].join())).size).toBeGreaterThan(20);
  });

  it('wishes for something else every day, and it can always come true', () => {
    const wishes = puzzles.map(({ board }) => board.wish!);
    expect(wishes.filter((wish, i) => i > 0 && wish.kind === wishes[i - 1].kind)).toEqual([]);
    expect(new Set(wishes.slice(0, 10).map(w => w.kind)).size).toBe(WISH_KINDS.length);
    expect(puzzles.filter(({ goal }) => !goal.end.wished).map(({ board }) => board.seed)).toEqual([]);
  });

  it('brings different invaders from one day to the next, and pests on some days', () => {
    const pestDays = puzzles.filter(({ board }) => board.invaders.some(i => i.pest));
    const pests = pestDays.map(({ board }) => board.invaders.find(i => i.pest)!);
    console.info(`days with a pest: ${pestDays.length} of ${DAYS}, different pests: ${new Set(pests.map(p => p.species.id)).size}`);
    expect(pestDays.length / DAYS).toBeGreaterThan(0.2);
    expect(pestDays.length / DAYS).toBeLessThan(0.5);
    expect(new Set(pests.map(p => p.species.id)).size).toBeGreaterThanOrEqual(3);
    // There is a tree for it to come to, and where nature has an answer it is dealt in time
    expect(pestDays.filter(({ board }, i) => !pests[i].targets.some(t => board.start.includes(t)))).toEqual([]);
    expect(pestDays.filter(({ board }, i) => pests[i].pest!.eatenBy.length > 0 && !board.deck.slice(0, 12).some(id => pests[i].pest!.eatenBy.includes(id)))).toEqual([]);
    const invaders = puzzles.map(({ board }) => board.invaders.map(i => i.species.id));
    expect(invaders.filter((ids, i) => i > 0 && ids.some(id => invaders[i - 1].includes(id)))).toEqual([]);
    expect(new Set(invaders.flat()).size).toBeGreaterThanOrEqual(6);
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
        .map(id => bestGame(board, play(board, start, { type: 'add', id }), 6))
        .filter(end => totalOf(board, end) >= goal.stars[1])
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

  it('has pillars that matter, without deciding the game alone', () => {
    const shares = puzzles.map(({ board, goal }) => (scoreOf(board, goal.end.patch).pillars * PILLAR_BONUS) / goal.best);
    const which = puzzles.flatMap(({ board, goal }) => [...pillarsOf(board, goal.end.patch)]);
    const keystones = which.filter(id => species.find(s => s.id === id)!.is_keystone).length / which.length;
    console.info(`share of the best score from pillars: ${Math.round(average(shares) * 100)}%, keystone species among them: ${Math.round(keystones * 100)}%, different pillars: ${new Set(which).size}`);
    expect(average(shares)).toBeGreaterThan(0.08);
    expect(average(shares)).toBeLessThan(0.25);
    expect(keystones).toBeGreaterThan(0.5);
    expect(new Set(which).size).toBeGreaterThan(20);
  });

  it('offers a real choice on most turns', () => {
    let choices = 0;
    let turns = 0;
    for (const { board } of puzzles) {
      let state = startGame(board);
      while (!isOver(state)) {
        const open = state.row.filter(id => canAdd(board, state, id));
        turns += 1;
        // Besides new cards and ending the turn, which are always there
        if (movesFrom(board, state).filter(m => m.type !== 'swap').length >= 3) choices += 1;
        if (open.length > 0) state = play(board, state, { type: 'add', id: open[0] });
        state = play(board, state, { type: 'end' });
      }
    }
    console.info(`turns with a choice: ${Math.round((choices / turns) * 100)}%`);
    expect(choices / turns).toBeGreaterThan(0.75);
  });
});

describe('between ways of playing', () => {
  it('does not grant the wish to everyone, nor always to the same way of playing', () => {
    const rates = Object.fromEntries(['keeps the herd small', 'fences its plants'].map(care => [care, WISH_KINDS.map(kind => {
      const days = puzzles.filter(({ board }) => board.wish!.kind === kind);
      return days.filter(({ board }) => playStyle(board, STYLES['wants value for effort'], CARES[care]).wished).length / days.length;
    })]));
    console.info(Object.entries(rates).map(([care, r]) =>
      `wish granted, ${care}: ${WISH_KINDS.map((kind, i) => `${kind} ${Math.round(r[i] * 100)}%`).join(', ')}`).join('\n'));
    for (const r of Object.values(rates)) expect(average(r)).toBeLessThan(0.8);
    const [cull, fence] = [rates['keeps the herd small'], rates['fences its plants']];
    expect(cull[WISH_KINDS.indexOf('no_cull')]).toBeLessThan(fence[WISH_KINDS.indexOf('no_cull')]);
  });

  it('rewards looking after the land, with more than one good way to do it', () => {
    const days = puzzles.slice(0, 60);
    const means = Object.fromEntries(Object.entries(CARES).map(([name, care]) =>
      [name, average(days.map(({ board }) => totalOf(board, playStyle(board, STYLES['wants value for effort'], care))))]));
    console.info(Object.entries(means).map(([name, mean]) => `${name}: ${mean.toFixed(1)} points`).join('\n'));
    const [cull, fence] = [means['keeps the herd small'], means['fences its plants']];
    expect(means['only adds species']).toBeLessThan(0.5 * Math.min(cull, fence));
    expect(Math.min(cull, fence)).toBeGreaterThan(0.75 * Math.max(cull, fence));
  });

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

describe('daily goals', () => {
  const meadow = decks.find(d => d.id === 'meadow')!;
  const puzzle = (day: string) => puzzleIn(meadow, species, symbiosis, scheduledDay(day, meadow.id))!;

  it('alternates with ordinary wishes and skips bare ground in Lower Pennypack', () => {
    const days = Array.from({ length: 12 }, (_, i) => dailySeed(new Date(2027, 0, i + 1)));
    const kinds = (id: string) => days.map(day => scheduledDay(day, id).split('~')[1] ?? 'wish');
    expect(kinds('meadow')).toEqual(Array(2).fill(['wish', 'deer', 'wish', 'weeds', 'wish', 'bare']).flat());
    expect(kinds('pennypack')).toEqual(Array(3).fill(['wish', 'deer', 'wish', 'weeds']).flat());
  });

  it('starts with four deer and one plant missing, then checks both thresholds', () => {
    const { board, goal } = puzzle('2027-01-02');
    const state = startGame(board);
    expect(board.wish).toBeNull();
    expect(state.herd).toBe(4);
    expect(state.patch).toHaveLength(3);
    expect(goal.end.wished).toBe(true);
    const plants = goal.end.patch.filter(id => !board.needs.has(id)).slice(0, 10);
    const met = { ...state, patch: plants, herd: 2 };
    expect(dailyProgress(board, met)?.met).toBe(true);
    expect(dailyProgress(board, { ...met, herd: 3 })?.met).toBe(false);
    expect(dailyProgress(board, { ...met, patch: plants.slice(1) })?.met).toBe(false);
  });

  it('starts weeds at two and asks for eight animals and no pullable weed', () => {
    const { board, goal } = puzzle('2027-01-04');
    const state = startGame(board);
    expect(Object.values(state.cover)).toEqual([2, 2]);
    expect(goal.end.wished).toBe(true);
    const patch = goal.end.patch.filter(id => board.needs.has(id)).slice(0, 8);
    const met = { ...state, patch, cover: {} };
    expect(dailyProgress(board, met)?.met).toBe(true);
    expect(dailyProgress(board, { ...met, cover: state.cover })?.met).toBe(false);
    expect(dailyProgress(board, { ...met, patch: patch.slice(1) })?.met).toBe(false);
  });

  it('starts bare with one plant and counts the final four turns inclusively', () => {
    const { board, goal } = puzzle('2027-01-06');
    const state = startGame(board);
    expect(state.patch).toHaveLength(1);
    expect(board.needs.has(state.patch[0])).toBe(false);
    expect(goal.end.wished).toBe(true);
    const met = { ...goal.end, patch: goal.end.patch.slice(0, 20), lastDailyLoss: 12 };
    expect(dailyProgress(board, met)?.met).toBe(true);
    expect(dailyProgress(board, { ...met, lastDailyLoss: 13 })?.met).toBe(false);
    expect(dailyProgress(board, { ...met, patch: met.patch.slice(1) })?.met).toBe(false);
  });
});
