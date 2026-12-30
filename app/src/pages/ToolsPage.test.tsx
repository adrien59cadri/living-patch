import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildIndexes } from '../data';
import { ACTIONS } from '../lib/actions';
import { basePack } from '../test/realData';
import type { Campaign, Deck } from '../types';
import ToolsPage from './ToolsPage';

const data = vi.hoisted(() => ({ storyDecks: [] as Deck[], storyCampaigns: [] as Campaign[] }));
vi.mock('../hooks/useDataset', () => ({ useDataset: () => data }));

describe('tools catalogue', () => {
  beforeEach(() => { data.storyDecks = []; data.storyCampaigns = []; });
  it('renders every action once with its own details', () => {
    const { container } = render(<MemoryRouter><ToolsPage /></MemoryRouter>);
    const entries = [...container.querySelectorAll<HTMLDetailsElement>('details[data-action-id]')];
    expect(entries.map(entry => entry.dataset.actionId).sort()).toEqual(Object.keys(ACTIONS).sort());
    for (const entry of entries) {
      expect(within(entry).getByText('First:')).toBeInTheDocument();
      expect(within(entry).getByText('Price:')).toBeInTheDocument();
      expect(within(entry).getByText('Where:')).toBeInTheDocument();
      expect(within(entry).getByText('Story campaign:')).toBeInTheDocument();
      expect(within(entry).getByText('In real life:')).toBeInTheDocument();
    }
  });

  it('links to existing research and distinguishes work without a source', () => {
    render(<MemoryRouter><ToolsPage /></MemoryRouter>);
    const mowing = screen.getByText('Mow a third', { exact: false });
    fireEvent.click(mowing);
    expect(within(mowing.closest('details')!).getByRole('link', { name: /Why a meadow does not stay a meadow/ })).toHaveAttribute('href', '/real?topic=meadow');
    const stock = screen.getByText('Bring young oysters', { exact: false });
    fireEvent.click(stock);
    expect(within(stock.closest('details')!).getByText('A source for this work has not been found here.')).toBeVisible();
  });

  it('reports tools listed by a playable story campaign', () => {
    const { decks, campaigns } = buildIndexes([basePack]);
    const deck = decks.find(d => d.id === 'meadow')!;
    data.storyDecks = [{ ...deck, campaign_only: true, campaign_tools: { available: ['mow_part'], absent: [] } }];
    data.storyCampaigns = [{ ...campaigns[0], story: true, steps: campaigns[0].steps.map(step => ({ ...step, place: deck.id })) }];
    render(<MemoryRouter><ToolsPage /></MemoryRouter>);
    const mowing = screen.getByText('Mow a third', { exact: false });
    fireEvent.click(mowing);
    expect(within(mowing.closest('details')!).getByText(/Listed in Meadow/)).toBeVisible();
    const volunteer = screen.getByText('Invite volunteers', { exact: false, selector: 'summary' });
    fireEvent.click(volunteer);
    expect(within(volunteer.closest('details')!).getByText(/Not listed in any story patch/)).toBeVisible();
  });
});
