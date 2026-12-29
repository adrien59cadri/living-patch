import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { longGameIn } from '../../lib/decks';
import { play, startGame } from '../../lib/game';
import type { Move } from '../../lib/board';
import { basePack } from '../../test/realData';
import { Land } from '../game/Land';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const board = longGameIn(decks[0], species, symbiosis, 'v1')!;
const state = (JSON.parse('[{"type": "add", "id": "plant_american-basswood"}, {"type": "end"}, {"type": "add", "id": "plant_eastern-white-pine"}, {"type": "add", "id": "bird_tufted-titmouse"}, {"type": "end"}, {"type": "end"}, {"type": "add", "id": "plant_black-cherry"}, {"type": "add", "id": "plant_pawpaw"}, {"type": "end"}, {"type": "add", "id": "bird_hairy-woodpecker"}, {"type": "end"}, {"type": "add", "id": "bird_brown-thrasher"}, {"type": "end"}, {"type": "add", "id": "plant_flowering-dogwood"}, {"type": "add", "id": "bird_black-capped-chickadee"}, {"type": "end"}, {"type": "add", "id": "insect_zebra-swallowtail"}, {"type": "add", "id": "plant_shagbark-hickory"}, {"type": "end"}, {"type": "add", "id": "plant_common-violet"}, {"type": "add", "id": "insect_great-spangled-fritillary"}, {"type": "end"}, {"type": "add", "id": "plant_red-maple"}, {"type": "add", "id": "insect_net-spinning-caddisfly"}, {"type": "end"}, {"type": "end"}, {"type": "add", "id": "plant_northern-red-oak"}, {"type": "add", "id": "plant_box-elder"}, {"type": "add", "id": "bird_wild-turkey"}, {"type": "end"}, {"type": "add", "id": "bird_downy-woodpecker"}, {"type": "end"}, {"type": "add", "id": "bird_white-breasted-nuthatch"}, {"type": "end"}, {"type": "add", "id": "plant_yellow-trout-lily"}, {"type": "add", "id": "insect_monarch-butterfly"}, {"type": "end"}, {"type": "add", "id": "plant_spicebush"}, {"type": "add", "id": "mammal_white-footed-mouse"}, {"type": "end"}]') as Move[]).reduce((now, move) => play(board, now, move), startGame(board));
const titles = () => [...screen.getByRole('region', { name: 'Look after the land' }).children].map(tile => tile.querySelector('.font-semibold')!.textContent!.replace(/^\S+ |:.*/g, ''));

afterEach(cleanup);

describe('the tiles that look after the land', () => {
  it('stay where they are during a turn, so the row does not jump sideways', () => {
    let sent: Move | null = null;
    const view = (now = state) => <MemoryRouter><Land board={board} state={now} onMove={move => (sent = move)} /></MemoryRouter>;
    const { rerender } = render(view());
    const before = titles();
    fireEvent.click(within(screen.getByRole('region', { name: 'Look after the land' })).getAllByRole('button', { name: /^Pull out/ })[0]);
    const after = play(board, state, sent!);
    expect(after).not.toEqual(state);
    rerender(view(after));
    expect(titles()).toEqual(before);
  });
});
