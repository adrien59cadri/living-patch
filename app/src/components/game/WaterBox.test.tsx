import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack, francePack } from '../../test/realData';
import { longGameIn, wildGameIn } from '../../lib/decks';
import { forecastWater, play, priceOf, startGame } from '../../lib/game';
import { replayGame } from '../../lib/replayGame';
import { stateAt } from '../../lib/timeline';
import { historyOf } from '../../lib/turns';
import { outlook, stores, waterPreview } from '../../lib/waterView';
import { WaterBox } from './WaterBox';
import { WaterGraph } from './WaterGraph';

const data = buildIndexes([basePack, francePack]);
const { decks, species, symbiosis } = data;
const end = { type: 'end' } as const;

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
      expect(preview).toContain(`ends at ${f.next.stored}/${f.limit}`);
      seen.add(type);
    }
  }
  expect(seen.size).toBe(8);
});
