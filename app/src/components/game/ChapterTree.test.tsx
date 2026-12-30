import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChapterTree } from './ChapterTree';
import { actionsNow } from '../../lib/actions';
import { longGameIn, wildGameIn } from '../../lib/decks';
import { startGame } from '../../lib/game';
import type { Board } from '../../lib/board';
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

  it('distinguishes what is known, accessible and paid in a patch', () => {
    const board = wildGameIn(decks.find(d => d.id === 'pennypack')!, species, symbiosis, 'a', 25)!;
    const state = startGame(board);
    render(<ChapterTree board={board} state={state} learned={[]} />);
    const crew = within(screen.getByText('Train volunteers to pull weeds').closest('li')!);
    expect(crew.getByText('Known: yes')).toBeVisible();
    expect(crew.getByText('Accessible: from chapter 2')).toBeVisible();
    expect(crew.getByText('Paid: not yet')).toBeVisible();
    const stream = within(screen.getByText('Open a blocked stream').closest('li')!);
    expect(stream.getByText('Known: not yet')).toBeVisible();
    expect(stream.getByText('Accessible: from chapter 2')).toBeVisible();
    expect(stream.getByText('Paid: for each connection')).toBeVisible();
    expect(within(screen.getByText('Plant cards').closest('li')!).getByText(/Accessible:/)).toBeVisible();
  });

  it('includes later field work without adding field work to woods', () => {
    const field = wildGameIn(decks.find(d => d.id === 'meadow')!, species, symbiosis, 'a~lawn')!;
    const wood = wildGameIn(decks.find(d => d.id === 'backyard_wood')!, species, symbiosis, 'a')!;
    const view = render(<ChapterTree board={field} state={startGame(field)} learned={[]} />);
    expect(screen.getByText('Mow all of it')).toBeVisible();
    expect(screen.getByText('A third each year')).toBeVisible();
    view.rerender(<ChapterTree board={wood} state={startGame(wood)} learned={[]} />);
    expect(screen.queryByText('Mow all of it')).toBeNull();
    expect(screen.getByText('Keep the gaps open')).toBeVisible();
  });

  it('does not offer mowing again after permanent mowing is paid for', () => {
    const field = wildGameIn(decks.find(d => d.id === 'meadow')!, species, symbiosis, 'a~lawn')!;
    const state = startGame(field);
    render(<ChapterTree board={field} state={{ ...state, long: { ...state.long!, hasMowing: true } }} />);
    expect(screen.queryByText('Mow all of it')).toBeNull();
    const mowing = within(screen.getByText('A third each year').closest('li')!);
    expect(mowing.getByText('Accessible: already in place')).toBeVisible();
    expect(mowing.getByText('Paid: yes')).toBeVisible();
  });

  it('explains campaign prerequisites and omits unrelated work', () => {
    const meadow = wildGameIn(decks.find(d => d.id === 'meadow')!, species, symbiosis, 'a', 29)!;
    const board: Board = { ...meadow, startWoody: 2, campaignTools: {
      available: ['volunteer', 'pull', 'crew', 'cull', 'hunt', 'mow_part', 'fence'],
      absent: [],
    } };
    const state = { ...startGame(board), long: { ...startGame(board).long!, chapter: 2 } };
    const view = render(<ChapterTree board={board} state={state} />);
    expect(within(screen.getByText('Mow a third').closest('li')!).getByText('Invite volunteers first')).toBeVisible();
    expect(within(screen.getByText('Yearly hunt').closest('li')!).getByText('Invite volunteers first')).toBeVisible();
    expect(screen.queryByText('Mow all of it')).toBeNull();
    view.rerender(<ChapterTree board={board} state={{ ...state, volunteers: 1 }} />);
    expect(within(screen.getByText('Train volunteers to pull weeds').closest('li')!).getByText('Pull a weed first')).toBeVisible();
    expect(within(screen.getByText('Yearly hunt').closest('li')!).getByText('Reduce the herd once first')).toBeVisible();
    view.rerender(<ChapterTree board={board} state={{ ...state, volunteers: 1, campaignKnown: ['pull', 'cull'] }} />);
    expect(within(screen.getByText('Train volunteers to pull weeds').closest('li')!).getByText('Known: yes')).toBeVisible();
  });
});
