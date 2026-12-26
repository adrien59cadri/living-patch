import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { buildIndexes } from '../../data';
import { longGameIn, wildGameIn } from '../../lib/decks';
import { AWAY_COST, POND_COST, STANDS_AFTER, canDo, costOf, isOver, mostOf, play, priceOf, replay, startGame, unmetNeeds } from '../../lib/game';
import type { Board, GameState, Move } from '../../lib/game';
import { headlinesOf } from '../../lib/headlines';
import { basePack } from '../../test/realData';
import { ChapterEnd } from './ChapterEnd';
import { Land } from './Land';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const deck = decks.find(d => d.id === 'pennypack')!;
/** The last rules before chapters had goals, which games begun then still follow */
const BEFORE_GOALS = 6;
const woods = ['a', 'b', 'c', 'd', 'e', 'f'].map(seed => longGameIn(deck, species, symbiosis, seed, BEFORE_GOALS)!).find(b => b.setting.id === 'woods')!;

/** A calm patch, one turn from the end of the first chapter: enough species, all of them fed */
function almostThere(board: Board): GameState {
  const start = startGame(board);
  const patch = [...board.start, ...board.deck.filter(id => !board.needs.has(id))];
  for (let grew = true; grew;) {
    const more = board.deck.filter(id => !patch.includes(id) && unmetNeeds(board, patch, id).length === 0);
    patch.push(...more);
    grew = more.length > 0;
  }
  return { ...start, patch, row: [], deck: [], herd: 0, turn: STANDS_AFTER, count: Object.fromEntries(patch.map(id => [id, 5])), long: { ...start.long!, strikes: 99 } };
}

describe('the chapters of a long game begun before they had goals', () => {
  const before = almostThere(woods);
  const stood = play(woods, before, { type: 'end' });

  it('the first ends with enough species and some turns without a loss, and nothing goes on until the player does', () => {
    expect(before.patch.length).toBeGreaterThanOrEqual(woods.standsAt!);
    expect(stood.long!.stood).toBe(stood.turn);
    expect(isOver(stood)).toBe(true);
    expect(headlinesOf(woods, before, stood)[0].text).toBe('Your patch stands on its own');
    expect(play(woods, stood, { type: 'end' })).toBe(stood);
    const on = play(woods, stood, { type: 'goOn' });
    expect(isOver(on)).toBe(false);
    expect(play(woods, on, { type: 'end' }).turn).toBe(stood.turn + 1);
  });

  it('does not end just after a loss, or with too few species', () => {
    const lately = play(woods, { ...before, long: { ...before.long!, lastLoss: before.turn } }, { type: 'end' });
    expect(lately.long!.stood).toBeUndefined();
    const start = startGame(woods);
    expect(play(woods, { ...start, turn: 20 }, { type: 'end' }).long!.stood).toBeUndefined();
  });

  it('a pond can be dug once, in the second chapter, and brings pond life that then feels at home', () => {
    const next = play(woods, stood, { type: 'goOn' });
    // Without a beaver's dam, which would make pond plants at home already
    const on: GameState = { ...next, effort: POND_COST, long: { ...next.long!, damUntil: undefined } };
    expect(priceOf(woods, stood, { type: 'pond' })).toBeNull();
    expect(canDo(woods, { ...on, effort: POND_COST - 1 }, { type: 'pond' })).toBe(false);
    const dug = play(woods, on, { type: 'pond' });
    expect(dug.effort).toBe(0);
    expect(priceOf(woods, dug, { type: 'pond' })).toBeNull();
    expect(new Set([...dug.row, ...dug.deck])).toEqual(new Set([...woods.pondLife!, ...(on.long!.wetDealt ? woods.wetLife! : [])]));
    expect(woods.pondLife!.length).toBeGreaterThan(8);
    const lily = woods.pondLife!.find(id => !woods.needs.has(id) && costOf(woods, on, id).away > 0)!;
    expect(costOf(woods, on, lily).away).toBe(AWAY_COST.plant);
    expect(costOf(woods, dug, lily).away).toBe(0);
    expect(mostOf(woods, dug, lily)).toBeGreaterThan(mostOf(woods, on, lily));
  });

  it('pond life is never a fish, was never a card before, and can find food', () => {
    for (const d of decks) {
      const board = longGameIn(d, species, symbiosis, 'pond', BEFORE_GOALS)!;
      const dealt = [...board.start, ...board.deck];
      for (const id of board.pondLife!) {
        expect(board.speciesById.get(id)!.form).not.toBe('fish');
        expect(dealt).not.toContain(id);
        expect(unmetNeeds(board, [...dealt, ...board.pondLife!], id)).toEqual([]);
      }
      // A button that does nothing would cost the player dearly
      if (board.pondLife!.length === 0) {
        const state = startGame(board);
        expect(priceOf(board, { ...state, long: { ...state.long!, stood: 1, wentOn: true } }, { type: 'pond' })).toBeNull();
      }
    }
  });

  it('games begun before there were chapters, and those where animals come, have none', () => {
    const old = longGameIn(deck, species, symbiosis, 'a', 2)!;
    for (const board of [old, wildGameIn(deck, species, symbiosis, 'a', 7)!]) {
      expect(board.standsAt).toBeUndefined();
      expect(board.pondLife).toBeUndefined();
    }
    expect(replay(old, [{ type: 'goOn' } as Move])).toBeNull();
    expect(play(old, almostThere(old), { type: 'end' }).long!.stood).toBeUndefined();
  });

  it('shows what was built, and goes on when asked', () => {
    const goOn = vi.fn();
    render(<ChapterEnd board={woods} state={stood} justFinished={false} onGoOn={goOn} />);
    expect(screen.getByRole('heading', { name: 'Your patch stands on its own' })).toBeTruthy();
    expect(screen.getByText(new RegExp(`${woods.pondLife!.length} species that had no place`))).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Go on to chapter 2' }));
    expect(goOn).toHaveBeenCalled();
  });

  it('says what the goal was, and that the game is not over', () => {
    render(<ChapterEnd board={woods} state={stood} justFinished={false} onGoOn={() => {}} />);
    expect(screen.getByText(/That was the goal of chapter 1/).textContent).toContain(`${woods.standsAt} species`);
  });
});

describe('the blight', () => {
  it.each([true, false])('says how to be ready for it, or that all is well (%s)', isReady => {
    const board = ['a', 'b', 'c', 'd', 'e', 'f'].map(seed => longGameIn(deck, species, symbiosis, seed)!).find(b => b.setbacks![0].id === 'blight')!;
    // An animal, and one plant it eats or two
    const [animal, needs] = [...board.needs].find(([, own]) => own.length === 1 && own[0].kind === 'food' && own[0].providers.filter(p => !board.needs.has(p)).length > 1)!;
    const plants = needs[0].providers.filter(p => !board.needs.has(p)).slice(0, isReady ? 2 : 1);
    const start = startGame(board);
    const state: GameState = { ...start, patch: [...plants, animal], count: Object.fromEntries([...plants, animal].map(id => [id, 10])) };
    render(<Land board={board} state={state} onMove={() => {}} only={['setback']} />);
    expect(screen.getByText(isReady ? /no animal would leave/ : /Plant something else for/)).toBeInTheDocument();
  });
});

describe('the end of the last chapter', () => {
  it('shows all that lives here', () => {
    const board = longGameIn(deck, species, symbiosis, 'a')!;
    const start = startGame(board);
    render(<ChapterEnd board={board} state={{ ...start, turn: 60, long: { ...start.long!, chapter: 4, isDone: true, stood: 20, wentOn: true } }} justFinished={false} onGoOn={() => {}} />);
    expect(screen.getByRole('heading', { name: 'All that lives here now' }).parentElement!.querySelectorAll('li')).toHaveLength(board.start.length);
    expect(screen.getByText(/That was the last chapter/)).toBeInTheDocument();
  });
});
