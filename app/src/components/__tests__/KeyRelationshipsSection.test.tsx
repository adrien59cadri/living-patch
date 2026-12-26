import { expect, test } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { KeyRelationshipsSection } from '../KeyRelationshipsSection';
import { UserPreferencesProvider } from '../../stores/userPreferences';
import { getSymbiotes } from '../../lib/relationships';
import { buildSymbiosisMap, makeSpecies, makeSymbiosis } from '../../test/fixtures';

test('sections stay open side by side, and suppression is not tucked away', () => {
  const species = [makeSpecies('plant_a', 'tree'), makeSpecies('plant_b', 'shrub'), makeSpecies('bird_c', 'songbird')];
  const byId = new Map(species.map(s => [s.id, s]));
  const links = buildSymbiosisMap([makeSymbiosis('mutualism', 'bird_c', ['plant_a']), makeSymbiosis('amensalism', 'plant_a', ['plant_b'])]);
  render(<UserPreferencesProvider><MemoryRouter><KeyRelationshipsSection related={getSymbiotes('plant_a', links, byId)} speciesById={byId} /></MemoryRouter></UserPreferencesProvider>);

  fireEvent.click(screen.getByRole('button', { name: 'Open Suppression' }));
  expect(screen.getByRole('button', { name: 'Close Mutualism' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Close Mutualism' }));
  expect(screen.getByRole('button', { name: 'Open Mutualism' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Close Suppression' })).toBeTruthy();
});
