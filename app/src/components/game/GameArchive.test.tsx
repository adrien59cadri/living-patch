import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { buildIndexes } from '../../data';
import { wildGameIn } from '../../lib/decks';
import { timelineOf } from '../../lib/timeline';
import { UserPreferencesProvider } from '../../stores/userPreferences';
import { basePack } from '../../test/realData';
import { Game } from './Game';
import type { World } from './Land';

vi.mock('./Land', () => ({
  Land: ({ world }: { world?: World }) => <output data-testid="archive-world">{JSON.stringify(world ?? null)}</output>,
}));

it('passes live archive inputs to the game and does not persist lessons during replay', () => {
  const { decks, species, symbiosis } = buildIndexes([basePack]);
  const board = wildGameIn(decks[0], species, symbiosis, 'archive-test', 24)!;
  const replay = timelineOf(board, [{ type: 'end' }])!;
  const shelf = { read: () => [], save: vi.fn(), best: () => 0, saveBest: () => 0 };
  const saveLearned = vi.fn();
  const world: World = { opened: ['creek'], ladders: [], joined: [], played: ['pennypack'], learned: ['fish'] };
  const show = (watching: boolean) => <UserPreferencesProvider><MemoryRouter><Game board={board} goal={null} shelf={shelf} place="pennypack"
    mode="wild" region="northeast_pa" world={() => world} saveLearned={saveLearned} {...(watching ? { replay } : {})} /></MemoryRouter></UserPreferencesProvider>;
  const view = render(show(false));
  expect(screen.getByTestId('archive-world')).toHaveTextContent('"opened":["creek"]');
  expect(saveLearned).toHaveBeenCalledWith('northeast_pa', expect.any(Array));
  world.opened.push('another-creek');
  view.rerender(show(false));
  expect(screen.getByTestId('archive-world')).toHaveTextContent('"another-creek"');
  view.unmount();
  saveLearned.mockClear();
  const replayView = render(show(true));
  expect(saveLearned).not.toHaveBeenCalled();
  replayView.unmount();
  render(<UserPreferencesProvider><MemoryRouter><Game board={board} goal={null} shelf={shelf} place="pennypack"
    mode="long" region="northeast_pa" saveLearned={saveLearned} /></MemoryRouter></UserPreferencesProvider>);
  expect(saveLearned).not.toHaveBeenCalled();
  expect(screen.getByTestId('archive-world')).toHaveTextContent('null');
});
