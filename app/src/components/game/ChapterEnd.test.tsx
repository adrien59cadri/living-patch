import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { buildIndexes } from '../../data';
import { longGameIn } from '../../lib/decks';
import { startGame } from '../../lib/game';
import type { GameState } from '../../lib/board';

import { basePack } from '../../test/realData';
import { ChapterEnd } from './ChapterEnd';
import { Land } from './Land';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const deck = decks.find(d => d.id === 'pennypack')!;
describe('finishing the first chapter', () => {
  const woods = longGameIn(deck, species, symbiosis, 'a')!;
  const start = startGame(woods);
  const stood = { ...start, long: { ...start.long!, isDone: true } };
  it('shows what was built, and goes on when asked', () => {
    const goOn = vi.fn();
    render(<ChapterEnd board={woods} state={stood} justFinished={false} onGoOn={goOn} />);
    expect(screen.getByRole('heading', { name: /Chapter 1 complete/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Go on to chapter 2' }));
    expect(goOn).toHaveBeenCalled();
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
