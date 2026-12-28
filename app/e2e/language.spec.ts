import { test, expect } from '@playwright/test';

test('species names and texts can be read in French', async ({ page }) => {
  await page.goto('/#/settings');
  await page.getByRole('button', { name: 'Enable france-base' }).click();
  await page.getByRole('button', { name: 'Disable france-base' }).waitFor();
  await page.getByRole('button', { name: 'Français' }).click();
  await expect(page.getByRole('button', { name: 'Français' })).toHaveAttribute('aria-pressed', 'true');

  await page.goto('/#/species/mammal_eurasian-beaver');
  await expect(page.getByRole('heading', { name: "Castor d'Europe" })).toBeVisible();
  await expect(page.getByText('Le plus gros rongeur d\'Europe.')).toBeVisible();
  // The other name stays in reach, and so does a species that is only in Pennsylvania
  await expect(page.getByText('Eurasian Beaver').first()).toBeVisible();
  await page.goto('/#/species/bird_pileated-woodpecker');
  await expect(page.getByRole('heading', { name: 'Grand Pic' })).toBeVisible();

  // The choice is kept
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Grand Pic' })).toBeVisible();
});
