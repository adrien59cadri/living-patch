import { describe, test, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import App from '../App';

vi.mock('../stores/packs');

describe('App component mounting', () => {
  test('renders header with LivingPatch title', () => {
    render(<App />);
    const header = screen.getByRole('banner');
    expect(header).toBeInTheDocument();
    
    // The header contains a Link to "/" with text "🌿 LivingPatch"
    const title = screen.getByRole('link', { name: '🌿 LivingPatch' });
    expect(title).toBeInTheDocument();
    expect(title.getAttribute('href')).toBe('#/');
  });

  test('renders navigation links in header', () => {
    render(<App />);
    const learn = within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Learn' });
    const settings = screen.getByRole('link', { name: /Settings/ });
    expect(learn).toBeInTheDocument();
    expect(settings).toBeInTheDocument();
    expect(learn.getAttribute('href')).toBe('#/learn');
    expect(settings.getAttribute('href')).toBe('#/settings');
  });

  test('renders main content area', () => {
    const { container } = render(<App />);
    const main = container.querySelector('main');
    expect(main).toBeTruthy();
  });

  test('renders location text in header', () => {
    render(<App />);
    expect(screen.getByText('Eastern Pennsylvania')).toBeInTheDocument();
  });

  test('renders home page content by default', () => {
    render(<App />);
    // HomePage should render a search bar
    const searchBar = screen.getByRole('searchbox');
    expect(searchBar).toBeInTheDocument();
  });
});
