import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';

async function enableFrancePack(page: Page) {
  await page.goto('/#/settings');
  await page.waitForLoadState('networkidle');

  await page.getByRole('heading', { name: 'france-base', level: 3 }).waitFor({ timeout: 10000 });

  const disableButton = page.getByRole('button', { name: 'Disable france-base' });
  const isEnabled = await disableButton.isVisible().catch(() => false);

  if (!isEnabled) {
    const enableButton = page.getByRole('button', { name: 'Enable france-base' });
    await enableButton.click();
    await disableButton.waitFor({ timeout: 10000 });
  }

  await page.goto('/#/species');
  await page.waitForLoadState('networkidle');
  await page.getByText(/European Robin/i).first().waitFor({ timeout: 10000 });
}

test.describe('France pack', () => {
  test('all its species load', async ({ page }) => {
    await enableFrancePack(page);
    // Click France area chip to filter to france-base only
    await page.getByRole('button', { name: 'France' }).click();
    await page.waitForLoadState('networkidle');
    const speciesCountText = await page.getByText(/\d+ species/i).first().textContent();
    const match = speciesCountText?.match(/(\d+)/);
    const count = match ? parseInt(match[1], 10) : 0;
    expect(count).toBeGreaterThanOrEqual(20);
  });
});
