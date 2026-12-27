import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      'living-patch-packs-v2',
      JSON.stringify({ state: { enabledPackIds: ['0-base', 'maryland-to-maine'] }, version: 0 }),
    );
  });
});

test('the coastal region can be picked and lists shore species', async ({ page }) => {
  await page.goto('/#/species?area=maryland_to_maine&habitat=ocean');
  await expect(page.getByRole('button', { name: 'Maryland to Maine' })).toBeVisible();
  await expect(page.getByText('Humpback Whale').first()).toBeVisible();
  await expect(page.getByText('Pileated Woodpecker')).toHaveCount(0);
});

test('a coastal species shows what it depends on, with its source', async ({ page }) => {
  await page.goto('/#/species/bird_red-knot');
  await expect(page.getByRole('heading', { name: 'Red Knot' }).first()).toBeVisible();
  await expect(page.getByText('Horseshoe Crab').first()).toBeVisible();
});
