import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { Board } from '../../lib/board';
import { CopyLog } from './CopyLog';

afterEach(() => vi.unstubAllGlobals());

it('shows the code to copy by hand when the clipboard refuses it', async () => {
  vi.stubGlobal('navigator', { clipboard: { writeText: () => Promise.reject(new Error('refused')) } });
  render(<CopyLog board={{} as Board} moves={[]} details={() => ''} short={() => 'Short code: pennypack/day/x'} />);
  fireEvent.click(screen.getByRole('button', { name: 'Copy short code' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Short code: pennypack/day/x');
});
