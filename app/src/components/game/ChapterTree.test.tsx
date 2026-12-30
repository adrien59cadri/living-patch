import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChapterTree } from './ChapterTree';
import { actionsNow } from '../../lib/actions';
import { longGameIn } from '../../lib/decks';
import { startGame } from '../../lib/game';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const board = longGameIn(decks.find(d => d.id === 'pennypack')!, species, symbiosis, 'a')!;

describe('actions by chapter', () => {
  it('shows the catalogue and identifies chapters that vary by place', () => {
    render(<ChapterTree />);
    expect(screen.getByRole('columnheader', { name: 'Varies by place' })).toBeVisible();
    expect(screen.getByText('Yearly hunt')).toBeVisible();
    expect(screen.getByText('Set up a plant nursery')).toBeVisible();
    expect(screen.getByText('Plant cards')).toBeVisible();
    expect(screen.queryByText('Step back')).toBeNull();
  });

  it('shows only supplied patch actions, with their actual chapters and status', () => {
    const actions = actionsNow(board, startGame(board), ['volunteer', 'crew']);
    render(<ChapterTree board={board} actions={actions} />);
    expect(screen.getByText('People')).toBeVisible();
    expect(screen.getByText('Weeds')).toBeVisible();
    expect(screen.queryByText('Oysters')).toBeNull();
    expect(screen.getByText('Plant cards')).toBeVisible();
    expect(within(screen.getByText('Train volunteers to pull weeds').closest('li')!).getByText(/Locked/)).toBeVisible();
  });
});
