import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import DetailPage from '../DetailPage';
import { UserPreferencesProvider } from '../../stores/userPreferences';

vi.mock('../../stores/packs');
vi.mock('../../hooks/useLifeList');

function renderDetailPage(speciesId: string) {
  return render(
    <UserPreferencesProvider>
      <MemoryRouter initialEntries={[`/species/${speciesId}`]}>
        <Routes>
          <Route path="/species/:id" element={<DetailPage />} />
        </Routes>
      </MemoryRouter>
    </UserPreferencesProvider>
  );
}

describe('DetailPage', () => {
  test('shows species not found for unknown id', () => {
    renderDetailPage('nonexistent-species-xyz');
    expect(screen.getByText('Species not found.')).toBeInTheDocument();
  });

  test('renders species name for valid monarch id', () => {
    renderDetailPage('insect_monarch-butterfly');
    expect(
      screen.getByRole('heading', { name: /Monarch Butterfly/ })
    ).toBeInTheDocument();
  });

  test('renders back link pointing to the list', () => {
    renderDetailPage('insect_monarch-butterfly');
    const back = screen.getByRole('link', { name: /all species/i });
    expect(back).toHaveAttribute('href', '/species');
  });

  test('renders keystone badge for monarch', () => {
    renderDetailPage('insect_monarch-butterfly');
    expect(screen.getByRole('link', { name: '🤝 Mutualist' })).toBeInTheDocument();
  });

  test('renders life stages for monarch', () => {
    renderDetailPage('insect_monarch-butterfly');
    expect(screen.getByText('Life Stages')).toBeInTheDocument();
    expect(screen.getByText('Egg')).toBeInTheDocument();
  });

  test('renders relationships section for monarch (has critical symbiosis)', async () => {
    renderDetailPage('insect_monarch-butterfly');
    expect(screen.getByText('Relationships')).toBeInTheDocument();
    // Expand one of the relationship sections to see the critical badge
    const expandButtons = screen.getAllByRole('button').filter(btn => 
      btn.textContent?.includes('Herbivory')
    );
    if (expandButtons.length > 0) {
      await userEvent.click(expandButtons[0]);
    }
    expect(screen.getAllByText('Critical').length).toBeGreaterThan(0);
  });

  test('renders habitat neighbors for monarch', () => {
    renderDetailPage('insect_monarch-butterfly');
    expect(screen.getByText('Habitat Neighbors')).toBeInTheDocument();
  });

  test('renders log sighting button (enabled)', () => {
    renderDetailPage('insect_monarch-butterfly');
    const btn = screen.getByRole('button', { name: /log sighting/i });
    expect(btn).toBeInTheDocument();
    expect(btn).not.toBeDisabled();
  });
});
