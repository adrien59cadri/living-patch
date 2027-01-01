import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { buildIndexes } from '../../data';
import { basePack, coastPack } from '../../test/realData';
import { longGameIn, wildGameIn } from '../../lib/decks';
import type { Board, GameState } from '../../lib/board';
import { play, startGame } from '../../lib/game';
import { raisable } from '../../lib/nursery';
import { campaignBoard } from '../../lib/campaign';
import { LONG_RULES } from '../../lib/rules';
import { MARSH } from '../../lib/water';
import { Land } from './Land';
import { AboutSheet } from './AboutSheet';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const COMING = /You can arrange a yearly hunt from chapter 2/;

it('shows a first-creek species description without mentioning beavers', () => {
  HTMLDialogElement.prototype.showModal ??= function () { this.open = true; };
  HTMLDialogElement.prototype.close ??= function () { this.open = false; };
  const data = buildIndexes([basePack]);
  const story = data.storyCampaigns.find(c => c.id === 'first_stream')!;
  const board = campaignBoard(story, 'story_creek', {
    seed: 'long-story001~empty_bank', moves: [], rules: LONG_RULES,
  }, { ...data, decks: data.storyDecks })!;
  render(<MemoryRouter><AboutSheet board={board} state={startGame(board)} id="plant_black-willow"
    over={false} onClose={() => {}} onAdd={() => {}}>In the patch</AboutSheet></MemoryRouter>);
  const dialog = screen.getByRole('dialog', { name: /About Black Willow/i });
  expect(dialog).toHaveTextContent(/catkins/i);
  expect(dialog).not.toHaveTextContent(/beavers?/i);
});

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

describe('a road to another place', () => {
  const meadow = wildGameIn(decks.find(d => d.id === 'meadow')!, species, symbiosis, 'a')!;
  const start = startGame(meadow);
  const state = { ...start, effort: 40, long: { ...start.long!, chapter: 2 } };
  const show = (played: string[]) => render(<Land board={meadow} state={state} onMove={() => {}} only={['roads']} isConnected world={{ opened: [], ladders: [], joined: [], played, learned: ['walkers'] }} />);

  it('takes no corridor until the player has played on the other side', () => {
    const { unmount } = show(['meadow']);
    expect(screen.getByText(/First: play in/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Corridor to/ })).toBeNull();
    unmount();
    show(['meadow', meadow.roads![0].to]);
    expect(screen.getByRole('button', { name: new RegExp(`^Corridor to ${meadow.roads![0].name}`) })).toBeInTheDocument();
  });
});

describe('the beaver tile', () => {
  const BEAVER = 'mammal_beaver';
  const board = longGameIn(decks.find(d => d.id === 'beaver_pond')!, species, symbiosis, 'a')!;
  const start = startGame(board);
  const [food, other] = board.needs.get(BEAVER)!.flatMap(n => n.providers);
  const show = (patch: string[], lost: GameState['lost'] = []) =>
    render(<Land board={board} state={{ ...start, patch, lost, count: Object.fromEntries(patch.map(id => [id, 5])) }} onMove={() => {}} only={['beaver']} />);

  it('warns when one food is left, and not with two', () => {
    show([food, BEAVER]);
    expect(screen.getByText(/one food left/)).toBeInTheDocument();
    show([food, other, BEAVER]);
    expect(screen.getAllByText(/one food left/)).toHaveLength(1);
  });

  it('says why the last beaver left', () => {
    show([food], [{ id: BEAVER, reason: 'left: its last food went' }]);
    expect(screen.getByText('It left: its last food went')).toBeInTheDocument();
  });
});

it('warns about the next pond rise before a small beaver population grows', () => {
  const dryDeck = buildIndexes([basePack]).storyDecks.find(d => d.id === 'story_dry_creek')!;
  const board = wildGameIn(dryDeck, species, symbiosis, 'long-dry1~dry_thicket')!;
  const start = startGame(board);
  const willow = 'plant_black-willow';
  render(<MemoryRouter><Land board={board} state={{
    ...start, water: MARSH, patch: [willow, 'mammal_beaver'], count: { [willow]: 8, mammal_beaver: 3 },
  }} onMove={() => {}} /></MemoryRouter>);
  expect(screen.getByRole('region', { name: 'Dry creek stages' })).toHaveTextContent('may die standing, leaving nesting holes');
});

describe('the tile for what comes from next door', () => {
  const board = longGameIn(decks.find(d => d.id === 'beaver_pond')!, species, symbiosis, 'a')!;
  const start = startGame(board);
  const show = (state: GameState) => render(<Land board={board} state={state} onMove={() => {}} only={['neighbors']} />);

  it('names who can come, or what the first still lacks', () => {
    const { unmount } = show(start);
    expect(screen.getByText(/can come from (ponds nearby|the creek)/)).toBeInTheDocument();
    unmount();
    show({ ...start, patch: [], water: 0 });
    expect(screen.getByText(/waits\. Best in pond\. Now meadow/)).toBeInTheDocument();
  });
});

describe('the nursery on the volunteers tile', () => {
  const board = longGameIn(decks[0], species, symbiosis, 'a')!;
  let state = startGame(board);
  for (const id of state.row) state = play(board, state, { type: 'add', id });

  it('lets the player pick which plant it raises', () => {
    const onMove = vi.fn();
    const [plant] = raisable(board, state);
    render(<Land board={board} state={{ ...state, long: { ...state.long!, hasNursery: true } }} onMove={onMove} only={['volunteers']} />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Nursery raises' }), { target: { value: plant } });
    expect(onMove).toHaveBeenCalledWith({ type: 'raise', id: plant });
    expect(screen.getByText(/The nursery plants 3 a turn/)).toBeInTheDocument();
  });
});

describe('the info on volunteers', () => {
  const board = wildGameIn(decks[0], species, symbiosis, 'a', 25)!;

  it('shows what they can unlock for the whole map', () => {
    // jsdom has no modal dialogs
    HTMLDialogElement.prototype.showModal ??= function () { this.open = true; };
    HTMLDialogElement.prototype.close ??= function () { this.open = false; };
    render(<MemoryRouter><Land board={board} state={startGame(board)} onMove={() => {}} only={['volunteers']} /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Learn more: Volunteers in the valley' }));
    expect(screen.getByText('Work for the whole map')).toBeInTheDocument();
    expect(screen.getByText('Open a blocked stream')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /More about the real world/ })).toHaveAttribute('href', '/real?topic=volunteers');
  });
});

it('explains locked training on the Backyard wood volunteers tile until chapter two', () => {
  const board = wildGameIn(decks.find(d => d.id === 'backyard_wood')!, species, symbiosis, 'long-p3100')!;
  const state = { ...startGame(board), turn: 3, effort: 25 };
  const tile = (chapter: number) => <Land board={board} state={{ ...state, long: { ...state.long!, chapter } }} onMove={() => {}} only={['volunteers']} />;
  const { rerender } = render(tile(1));
  const lock = /Train them to pull weeds · 20 effort, from chapter 2/;
  expect(screen.getByText(lock)).toBeVisible();
  expect(screen.queryByRole('button', { name: /pull weeds/ })).toBeNull();
  rerender(tile(2));
  expect(screen.queryByText(lock)).toBeNull();
  expect(screen.getByRole('button', { name: /Train volunteers to pull weeds/ })).toBeEnabled();
});

it('shows only jobs the reef will offer', () => {
  const data = buildIndexes([basePack, coastPack]);
  const reef = data.decks.find(d => d.id === 'oyster_reef')!;
  for (const create of [longGameIn, wildGameIn]) {
    const board = create(reef, data.species, data.symbiosis, 'long-p3100')!;
    const start = startGame(board);
    for (const chapter of [1, 2, 3, 4]) {
      const state = { ...start, effort: 99, long: { ...start.long!, chapter } };
      const view = render(<MemoryRouter><Land board={board} state={state} onMove={() => {}} /></MemoryRouter>);
      const locks = screen.queryAllByText(/🔒/).map(e => e.textContent);
      expect(locks).toEqual(chapter < 3 ? [expect.stringMatching(/Set up a plant nursery .*from chapter 3/)] : []);
      if (chapter >= 3) expect(screen.getByRole('button', { name: /Set up a plant nursery/ })).toBeEnabled();
      view.unmount();
    }
  }
});

describe('work for other places', () => {
  it('is kept apart, named after what is there, and never offers the wood a stream', () => {
    const board = wildGameIn(decks.find(d => d.id === 'pennypack')!, species, symbiosis, 'a', 25)!;
    const start = startGame(board);
    const state = { ...start, effort: 40, long: { ...start.long!, chapter: 2 } };
    const { container } = render(<Land board={board} state={state} onMove={() => {}} isConnected world={{ opened: [], ladders: [], joined: [], played: ['pennypack', 'meadow'], learned: ['walkers', 'fish'] }} />);
    const fold = [...container.querySelectorAll('details')].find(d => d.textContent!.includes('Work for other places'))!;
    expect(fold).not.toHaveAttribute('open');
    expect(fold).toHaveTextContent('Old mill dams');
    expect(fold).toHaveTextContent('They keep fish out of Tinicum Marsh');
    expect(fold).not.toHaveTextContent(/pipe|fish out of Backyard wood/i);
    expect(container.querySelector('[class*="overflow-x-auto"]')).not.toHaveTextContent('Old mill dams');
  });

  it('offers the local Darby dams in Tinicum without a ladder or a fish transfer', () => {
    const board = wildGameIn(decks.find(d => d.id === 'tinicum')!, species, symbiosis, 'a', 26)!;
    const start = startGame(board);
    const state = { ...start, effort: 40, long: { ...start.long!, chapter: 2 } };
    const onMove = vi.fn();
    render(<Land board={board} state={state} onMove={onMove} isConnected world={{ opened: [], ladders: [], joined: [], played: [], learned: ['fish'] }} />);
    expect(screen.getByText('Old Darby Creek mill dams')).toBeInTheDocument();
    expect(screen.getByText(/No change to fish in the marsh/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Build a ladder/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Take them out/ }));
    expect(onMove).toHaveBeenCalledWith({ type: 'open', id: 'tinicum|darby_mill_dams' });
  });
});
