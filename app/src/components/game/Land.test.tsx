import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { longGameIn, wildGameIn } from '../../lib/decks';
import { startGame, type Board, type GameState } from '../../lib/game';
import { Land } from './Land';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const COMING = /You can arrange a yearly hunt from chapter 2/;

describe('the yearly hunt on the deer tile', () => {
  const show = (board: Board, state: GameState) => render(<Land board={board} state={state} onMove={() => {}} only={['deer']} />);

  it('is announced in the first chapter of a long game, and offered in the second', () => {
    const board = longGameIn(decks[0], species, symbiosis, 'a')!;
    const start = startGame(board);
    const { unmount } = show(board, start);
    expect(screen.getByText(COMING)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Yearly hunt/ })).toBeNull();
    unmount();
    show(board, { ...start, long: { ...start.long!, chapter: 2, wentOn: true } });
    expect(screen.queryByText(COMING)).toBeNull();
    expect(screen.getByRole('button', { name: /Yearly hunt/ })).toBeInTheDocument();
  });

  it('is offered at once where animals come by themselves', () => {
    const board = wildGameIn(decks[0], species, symbiosis, 'a')!;
    show(board, startGame(board));
    expect(screen.queryByText(COMING)).toBeNull();
    expect(screen.getByRole('button', { name: /Yearly hunt/ })).toBeInTheDocument();
  });
});
