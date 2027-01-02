import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { StoryLevels, StoryMap } from './StoryMap';

describe('the story campaign map', () => {
  it('opens only the next patch and marks the first finished', () => {
    const [old] = buildIndexes([basePack]).campaigns;
    const campaign = { ...old, steps: [
      { ...old.steps[0], id: 'first', name: 'First patch' },
      { ...old.steps[0], id: 'second', name: 'Second patch', place: 'second_patch' },
    ] };
    const begin = vi.fn();
    const view = render(<StoryMap campaign={campaign} decks={[]} games={{}} done={0} onBegin={begin} />);
    fireEvent.click(screen.getByRole('button', { name: 'Begin First patch' }));
    expect(begin).toHaveBeenCalledOnce();
    expect(screen.queryByRole('button', { name: 'Begin Second patch' })).toBeNull();
    expect(screen.getByRole('button', { name: /Second patch, Locked until/ })).toBeVisible();
    view.rerender(<StoryMap campaign={campaign} decks={[]} games={{}} done={1} onBegin={begin} />);
    expect(within(screen.getAllByRole('listitem')[0]).getByText('Finished')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Begin Second patch' })).toBeVisible();
    expect(screen.getByRole('button', { name: /First patch, Finished, upstream creek/ })).toBeVisible();
    expect(screen.getByRole('button', { name: /Second patch, Open, downstream creek/ })).toBeVisible();
    view.rerender(<StoryMap campaign={campaign} decks={[]} games={{}} done={2} onBegin={begin} />);
    expect(screen.getByRole('button', { name: /Second patch, Finished, downstream restored pond/ })).toBeVisible();
  });

  it('lists the first map and keeps the unnamed next level locked', () => {
    const [campaign] = buildIndexes([basePack]).storyCampaigns;
    const open = vi.fn();
    const view = render(<StoryLevels campaign={campaign} hasProgress={false} done={0} onOpen={open} onRestart={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Level 1: The first stream 4 patches · Open' }));
    expect(open).toHaveBeenCalledOnce();
    expect(screen.getByText('🔒')).toBeVisible();
    expect(screen.getByText('Locked')).toBeInTheDocument();
    expect(screen.getByText('Not decided yet')).toBeVisible();
    expect(screen.queryByText(campaign.next!)).toBeNull();
    view.rerender(<StoryLevels campaign={campaign} hasProgress done={0} onOpen={open} onRestart={() => {}} />);
    expect(screen.getByRole('button', { name: /Level 1: The first stream.*In progress/ })).toBeVisible();
    view.rerender(<StoryLevels campaign={campaign} hasProgress done={campaign.steps.length} onOpen={open} onRestart={() => {}} />);
    expect(screen.getByRole('button', { name: /Level 1: The first stream.*Done/ })).toBeVisible();
  });

  it('keeps story-only decks and campaigns out of ordinary indexes', () => {
    const [deck] = basePack.data.decks;
    const [campaign] = basePack.data.campaigns;
    const storyDeck = { ...deck, id: 'test_story_deck', campaign_only: true as const };
    const story = { ...campaign, id: 'test_story', story: true as const,
      steps: [{ ...campaign.steps[0], place: storyDeck.id }] };
    const pack = { ...basePack, data: { ...basePack.data,
      decks: [...basePack.data.decks, storyDeck], campaigns: [...basePack.data.campaigns, story] } };
    const data = buildIndexes([pack]);
    expect(data.storyDecks.map(d => d.id)).toEqual(['story_creek', 'story_meadow', 'story_fishing', 'story_dry_creek', storyDeck.id]);
    expect(data.decks.some(d => d.id === storyDeck.id)).toBe(false);
    expect(data.storyCampaigns.map(c => c.id)).toEqual(['first_stream', story.id]);
    expect(data.campaigns.some(c => c.id === story.id)).toBe(false);
  });

  it('opens the dry creek after both beats on the first creek', () => {
    const data = buildIndexes([basePack]);
    const story = data.storyCampaigns.find(c => c.id === 'first_stream')!;
    const view = render(<StoryMap campaign={story} decks={data.storyDecks} games={{}} done={0} onBegin={() => {}} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    const lockedButton = screen.getByRole('button', { name: '2. The dry creek, Locked until the previous patch is finished, downstream creek' });
    expect(lockedButton).toBeVisible();
    expect(within(lockedButton).getByText('🔒')).toBeVisible();
    expect(screen.getAllByText('Locked until the previous patch is finished')).toHaveLength(2);
    expect(screen.getAllByText('Locked until the dry creek is finished')).toHaveLength(4);
    expect(screen.getByText(data.storyDecks.find(d => d.id === 'story_creek')!.in_short!)).toBeVisible();
    expect(screen.getByText(data.storyDecks.find(d => d.id === 'story_dry_creek')!.in_short!)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Begin An empty bank' })).toBeVisible();
    view.rerender(<StoryMap campaign={story} decks={data.storyDecks} games={{}} done={1} onBegin={() => {}} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    expect(screen.queryByText('Finished')).toBeNull();
    expect(screen.getByRole('button', { name: 'Begin Life returns' })).toBeVisible();
    view.rerender(<StoryMap campaign={story} decks={data.storyDecks} games={{}} done={2} onBegin={() => {}} />);
    expect(within(screen.getAllByRole('listitem')[0]).getByText('Finished')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Begin The thicket' })).toBeVisible();
    expect(screen.getByRole('button', { name: '2. The dry creek, Open, downstream creek' })).toBeVisible();
  });

  it('keeps upstream places locked until the creeks are done and offers the same states in each drawing', () => {
    const data = buildIndexes([basePack]);
    const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
    const choose = vi.fn();
    const view = render(<StoryMap campaign={campaign} decks={data.storyDecks} games={{}} done={0} onBegin={() => {}} onDrawingChange={choose} />);
    expect(screen.getByRole('button', { name: '3. Meadow, Locked until the dry creek is finished, upstream meadow' })).toBeVisible();
    expect(screen.getByRole('button', { name: '4. Fishing pond, Locked until the dry creek is finished, upstream fishing pond' })).toBeVisible();
    expect(screen.queryByRole('button', { name: /Begin (The first rotation|The green water)/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Use Watershed' }));
    expect(choose).toHaveBeenCalledWith('watershed');
    view.rerender(<StoryMap campaign={campaign} decks={data.storyDecks} games={{}} done={campaign.steps.length} onBegin={() => {}} drawing="watershed" onDrawingChange={choose} />);
    expect(screen.getByRole('button', { name: 'Using Watershed' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(campaign.end)).toBeVisible();
    expect(screen.getByRole('button', { name: '4. Fishing pond, Finished, upstream fishing pond' })).toBeVisible();
  });

  it('tells each patch as a story without adding beavers to the first creek', () => {
    const data = buildIndexes([basePack]);
    const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
    const creek = data.storyDecks.find(d => d.id === 'story_creek')!;
    const dryCreek = data.storyDecks.find(d => d.id === 'story_dry_creek')!;
    const view = render(<StoryMap campaign={campaign} decks={data.storyDecks} games={{}} done={0} onBegin={() => {}} />);
    expect(screen.getByText(creek.in_short!)).toBeVisible();
    expect(creek.in_short).not.toMatch(/beaver|dam|pond/i);
    expect(screen.queryByText(/Starts with \d+ deer|new one follows every \d+ turns/)).toBeNull();
    view.rerender(<StoryMap campaign={campaign} decks={data.storyDecks} games={{}} done={2} onBegin={() => {}} />);
    expect(screen.getByText(dryCreek.in_short!)).toBeVisible();
    expect(dryCreek.in_short).not.toMatch(/dry creek|water is gone/i);
  });
});
