import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { buildIndexes } from '../../data';
import { campaignBoard } from '../../lib/campaign';
import { basePack, francePack, coastPack } from '../../test/realData';
import { longGameIn, wildGameIn } from '../../lib/decks';
import { play, startGame } from '../../lib/game';
import { priceOf } from '../../lib/prices';
import { forecastWater } from '../../lib/trouble';
import { replayGame } from '../../lib/replayGame';
import { stateAt } from '../../lib/timeline';
import { historyOf } from '../../lib/turns';
import { outlook, stores, waterPreview } from '../../lib/waterView';
import { WaterBox } from './WaterBox';
import { WaterGraph } from './WaterGraph';

const data = buildIndexes([basePack, francePack, coastPack]);
const { decks, species, symbiosis } = data;
const end = { type: 'end' } as const;

it('describes the first-creek bank as its plant groups grow and disappear', () => {
  const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
  const board = campaignBoard(campaign, 'story_creek', {
    seed: 'long-story001~empty_bank', moves: [], rules: 37,
  }, { ...data, decks: data.storyDecks })!;
  const state = startGame(board);
  const { rerender } = render(<WaterBox board={board} state={state} onMove={vi.fn()} />);
  expect(screen.getByText(/Bank roots: 0 of 3.*partly bare/)).toBeVisible();
  const planted = { ...state, patch: [...state.patch, 'plant_soft-rush', 'plant_buttonbush', 'plant_black-willow'] };
  rerender(<WaterBox board={board} state={planted} onMove={vi.fn()} />);
  expect(screen.getByText(/Bank roots: 3 of 3.*mix of roots/)).toBeVisible();
  rerender(<WaterBox board={board} state={{ ...planted, patch: planted.patch.filter(id => id !== 'plant_soft-rush') }} onMove={vi.fn()} />);
  expect(screen.getByText(/Bank roots: 2 of 3.*partly bare/)).toBeVisible();
});

it('uses the same weather, water and limit as play and graphs on every land in both modes', () => {
  for (const deal of [longGameIn, wildGameIn]) {
    const seen = new Set<string>();
    for (const deck of decks) for (const seed of ['long-p3100', 'long-p3101', 'long-p3109', 'a~flood']) {
      const board = deal(deck, species, symbiosis, seed)!;
      if (seen.has(board.setting.id)) continue;
      seen.add(board.setting.id);
      let state = startGame(board);
      const { flows } = outlook(board, state);
      const { snapshots } = historyOf(board, [end, end, end]);
      for (const [i, f] of flows.entries()) {
        expect(snapshots[i].water).toMatchObject({ level: state.store!.stored, limit: f.limit, sky: f.sky });
        state = play(board, state, end);
        expect(state.store!.stored).toBe(f.next.stored);
      }
      const { unmount } = render(<WaterGraph board={board} shown={snapshots} x={i => i * 20} />);
      expect(screen.getByText(new RegExp(stores[board.setting.id], 'i'), { selector: 'span' })).toBeInTheDocument();
      unmount();
    }
    expect(seen).toEqual(new Set(Object.keys(stores)));
  }
});

it('opens on dry woods, names the plant before loss and lets the player collapse it', () => {
  const result = replayGame('pennypack/long/long-p3101/24/eve2vca4ep0a4a4ea3a3eca3a3ea3a3ea4a4ea2a2a2a2a2ep1a2a2a0ea2a2a2a2a2eca1ea0ea0a4', data);
  const state = stateAt(result.line!);
  const board = result.board!;
  const move = vi.fn();
  render(<WaterBox board={board} state={state} onMove={move} />);
  expect(screen.getByRole('button', { name: 'Learn more: Beavers and dams' })).toBeVisible();
  const warning = screen.getByText(/At risk on turn 16 · Common Duckweed/);
  expect(warning).toBeVisible();
  expect(screen.getByText(/Soil empty at the end/)).toBeVisible();
  expect(play(board, play(board, state, end), end).lost.some(l => l.id === 'plant_common-duckweed')).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: /^Water ·/ }));
  expect(warning).not.toBeInTheDocument();
  expect(move).not.toHaveBeenCalled();
});

it('previews each water job using a copy of the position', () => {
  const seen = new Set<string>();
  for (const d of decks) for (const seed of ['long-p3100', 'long-p3101', 'long-p3109', 'a~flood']) {
    const board = longGameIn(d, species, symbiosis, seed)!;
    const s = startGame(board);
    const state = { ...s, effort: 100, long: { ...s.long!, chapter: 2, wentOn: true },
      store: { ...s.store!, ...(s.water !== undefined && { crest: 3, leak: 1, target: 1 }) } };
    for (const type of ['build', 'mend', 'outlet', 'drain', 'close', 'pond', 'protect', 'dam'] as const) {
      const move = { type };
      const before = type === 'outlet' ? s : state;
      if (priceOf(board, before, move) === null) continue;
      const saved = JSON.stringify(before);
      const preview = waterPreview(board, before, move);
      if (!preview && type === 'protect') continue;
      expect(JSON.stringify(before)).toBe(saved);
      const f = forecastWater(board, play(board, before, move))!;
      expect(preview?.numbers).toContain(`Ends at ${f.next.stored}/${f.limit}`);
      seen.add(type);
    }
  }
  expect(seen.size).toBe(8);
});

it('offers repairs on a leak and names the residents a lower outlet would cost', () => {
  const leak = replayGame('beaver_pond/long/long-p3100/24/eve2', data);
  const state = stateAt(leak.line!);
  expect(state.store?.leak).toBe(1);
  expect(waterPreview(leak.board!, state, { type: 'mend' })?.result).toBe('Stops the leak');
  const marsh = replayGame('beaver_pond/long/long-p3100/24/eve2vca1ep0a0a4ea0a0a4a4a2eca2a2a2ea2a2a2a2ea2a4ea1a2a4ep1a4a2ea2a2eca2ea2ea2ea3ep2a2ea2eghe3', data);
  const preview = waterPreview(marsh.board!, stateAt(marsh.line!), { type: 'drain' });
  expect(preview?.result).toMatch(/^Marsh becomes a wet meadow.*Yellow Pond Lily.*Algae.*Common Duckweed/);
});

it('distinguishes a lower dam from a leak even after mending', () => {
  const board = longGameIn(decks.find(d => d.id === 'beaver_pond')!, species, symbiosis, 'long-p3100')!;
  const start = startGame(board);
  const state = play(board, { ...start, store: { ...start.store!, crest: 3, leak: 1 } }, { type: 'mend' });
  expect(state.store).toMatchObject({ crest: 3, leak: 0 });
  render(<WaterBox board={board} state={state} onMove={vi.fn()} />);
  expect(screen.getByText(/lower but does not leak. Build it higher/)).toBeVisible();
  expect(screen.queryByText(/Dam is sound/)).toBeNull();
  expect(screen.getByRole('button', { name: /Build the dam higher/ })).toBeVisible();
});
