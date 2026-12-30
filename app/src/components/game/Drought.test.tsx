import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { buildIndexes } from '../../data';
import { basePack, coastPack, francePack } from '../../test/realData';
import { longGameIn, wildGameIn } from '../../lib/decks';
import { startGame } from '../../lib/game';
import { nameOf } from '../../lib/ground';
import { plantsAtRisk } from '../../lib/trouble';
import { SETBACKS } from '../../lib/setbacks';
import { Land } from './Land';

const { decks, species, symbiosis } = buildIndexes([basePack, francePack, coastPack]);
for (const deck of decks) {
  it('reports only the current drought risk in ' + deck.id, () => {
    for (const build of [longGameIn, wildGameIn]) {
      const board = build(deck, species, symbiosis, 'long-p3100')!;
      const possible = board.setbacks!.some(s => s.id === 'drought');
      if (possible) board.setbacks = [SETBACKS.drought];
      const victims = deck.species.filter(id => plantsAtRisk(board, [id], SETBACKS.drought).length);
      const state = { ...startGame(board), effort: 20, ...(possible && { patch: victims.slice(0, 3) }) };
      const view = render(<Land board={board} state={state} onMove={() => {}} only={['setback']} />);
      if (!possible) expect(screen.queryByText(/dry out/)).toBeNull();
      else if (board.setting.id === 'old_field') {
        expect(screen.getByText('No plant here can dry out.')).toBeVisible();
        expect(screen.getByText(/8 effort stops evaporation/)).toBeVisible();
        expect(screen.getByRole('button', { name: /8 effort/ })).toBeEnabled();
      } else {
        expect(victims.length).toBeGreaterThan(0);
        for (const id of state.patch) expect(view.container).toHaveTextContent(nameOf(board, id));
      }
      view.unmount();
    }
  });
}
