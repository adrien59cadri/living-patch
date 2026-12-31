import { fireEvent, render, screen } from '@testing-library/react';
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
    const view = render(<StoryMap campaign={campaign} decks={[]} games={{}} level="usual" done={0} onBegin={begin} />);
    fireEvent.click(screen.getByRole('button', { name: 'Begin First patch' }));
    expect(begin).toHaveBeenCalledOnce();
    expect(screen.queryByRole('button', { name: 'Begin Second patch' })).toBeNull();
    expect(screen.getByRole('button', { name: /Second patch, Locked until/ })).toBeVisible();
    view.rerender(<StoryMap campaign={campaign} decks={[]} games={{}} level="usual" done={1} onBegin={begin} />);
    expect(screen.getByText('· Finished')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Begin Second patch' })).toBeVisible();
    expect(screen.getByRole('button', { name: /First patch, Finished, upstream creek/ })).toBeVisible();
    expect(screen.getByRole('button', { name: /Second patch, Open, downstream dry creek/ })).toBeVisible();
    view.rerender(<StoryMap campaign={campaign} decks={[]} games={{}} level="usual" done={2} onBegin={begin} />);
    expect(screen.getByRole('button', { name: /Second patch, Finished, downstream restored pond/ })).toBeVisible();
  });

  it('lists the first map and keeps the unnamed next level locked', () => {
    const [campaign] = buildIndexes([basePack]).storyCampaigns;
    const open = vi.fn();
    const view = render(<StoryLevels campaign={campaign} hasProgress={false} done={0} onOpen={open} onRestart={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Level 1: The first stream 2 patches · Open' }));
    expect(open).toHaveBeenCalledOnce();
    expect(screen.getByText('Locked · Not decided yet')).toBeVisible();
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
    expect(data.storyDecks.map(d => d.id)).toEqual(['story_creek', 'story_dry_creek', storyDeck.id]);
    expect(data.decks.some(d => d.id === storyDeck.id)).toBe(false);
    expect(data.storyCampaigns.map(c => c.id)).toEqual(['first_stream', story.id]);
    expect(data.campaigns.some(c => c.id === story.id)).toBe(false);
  });

  it('opens the dry creek after both beats on the first creek', () => {
    const data = buildIndexes([basePack]);
    const story = data.storyCampaigns.find(c => c.id === 'first_stream')!;
    const view = render(<StoryMap campaign={story} decks={data.storyDecks} games={{}} level="usual" done={0} onBegin={() => {}} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('button', { name: '2. The dry creek, Locked until the previous patch is finished, downstream dry creek' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Begin An empty bank' })).toBeVisible();
    view.rerender(<StoryMap campaign={story} decks={data.storyDecks} games={{}} level="usual" done={1} onBegin={() => {}} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.queryByText('· Finished')).toBeNull();
    expect(screen.getByRole('button', { name: 'Begin Life returns' })).toBeVisible();
    view.rerender(<StoryMap campaign={story} decks={data.storyDecks} games={{}} level="usual" done={2} onBegin={() => {}} />);
    expect(screen.getByText('· Finished')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Begin The thicket' })).toBeVisible();
    expect(screen.getByRole('button', { name: '2. The dry creek, Open, downstream dry creek' })).toBeVisible();
  });

  it('describes the actual pressure of a new and an older saved patch', () => {
    const { decks, campaigns } = buildIndexes([basePack]);
    const deck = { ...decks[0], invader_every: 5, grazing: { start: 6 } };
    const campaign = { ...campaigns[0], steps: [{ ...campaigns[0].steps[0], place: deck.id, start: undefined }] };
    const view = render(<StoryMap campaign={campaign} decks={[deck]} games={{}} level="gentle" done={0} onBegin={() => {}} />);
    expect(screen.getByText('Starts with 6 deer. Once the first invasive plant has come, a new one follows every 8 turns.')).toBeVisible();
    view.rerender(<StoryMap campaign={campaign} decks={[deck]} games={{ [deck.id]: { seed: 'long-hard-a', rules: 29, moves: [] } }} level="gentle" done={0} onBegin={() => {}} />);
    expect(screen.getByText('Starts with 6 deer. Once the first invasive plant has come, a new one follows every 3 turns.')).toBeVisible();
  });
});
