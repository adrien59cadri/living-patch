import { expect, test } from '@playwright/test';

test('the map of France can be added, and leads to the Élorn valley', async ({ page }) => {
  await page.setViewportSize({width: 360, height: 800});
  await page.goto('/#/play/world');
  await page.getByRole('button', { name: 'Add the map of France' }).click();
  await page.getByRole('link', { name: /^France/ }).click();
  await expect(page.getByText(/Only ideas are visible/)).toBeVisible();
  await expect(page.getByText(/Loire and Cher/)).toBeVisible();
  await expect(page.getByText(/Élorn valley/)).toHaveCount(0);
  const toggle = page.getByLabel('Show places in development on the map');
  await page.goto('/#/settings');
  await expect(toggle).not.toBeChecked();
  await toggle.check();
  await page.goto('/#/play/world/france');
  await expect(page.getByRole('note')).toContainText('In development');
  await expect(page.getByRole('button', { name: /Idea|In research|Researched/ })).toHaveCount(11);
  await expect(page.getByText('🎮 To play: 1 · 📋 Researched: 10 · 💡 Idea: 1')).toBeVisible();
  // A place that is not made yet says so, and what it would be about
  await page.getByRole('button', { name: /Loire and Cher/ }).click();
  await expect(page.getByRole('region', { name: 'Loire and Cher' })).toContainText('You can’t play here yet');
  await expect(page.getByRole('button', { name: /Pennypack/ })).toHaveCount(0);
  await page.getByRole('button', { name: /Élorn valley/ }).first().click();
  await expect(page).toHaveURL(/\/play\/world\/france\/\w+$/);
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByText(/Muddy runoff/).first()).toBeVisible();
  await expect(page.getByText('In development.', { exact: false }).first()).toBeVisible();
  await page.getByRole('button', { name: 'End turn' }).click();
  await page.goto('/#/settings');
  await toggle.uncheck();
  await page.goto('/#/play/world/france');
  await page.getByRole('button', { name: /Élorn valley/ }).first().click();
  await expect(page.getByText(/Chapter 1 · Turn 2/).first()).toBeVisible();
  // Going back, the map opens where the player was
  await page.getByRole('navigation', { name: 'Where you are' }).getByRole('link', { name: 'France' }).click();
  await expect(page.getByRole('button', { name: /^France/ })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/#/play/today');
  await expect(page.getByLabel('Place', { exact: true })).toBeVisible();
  await expect(page.getByRole('option', { name: /Élorn/ })).toHaveCount(0);
});
