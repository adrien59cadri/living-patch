import { expect, test } from '@playwright/test';

test('the map of France can be added, and leads to the Élorn valley', async ({ page }) => {
  await page.goto('/#/play/world');
  await page.getByRole('button', { name: 'Add the map of France' }).click();
  await page.getByRole('link', { name: /^France/ }).click();
  await expect(page.getByText('This map is in progress.')).toBeVisible();
  await expect(page.getByRole('button', { name: /Future idea/ })).toHaveCount(9);
  // A place that is not made yet says so, and what it would be about
  await page.getByRole('button', { name: /Loire and Cher/ }).click();
  await expect(page.getByRole('region', { name: 'Loire and Cher' })).toContainText('You can’t play here yet');
  await expect(page.getByRole('button', { name: /Pennypack/ })).toHaveCount(0);
  await page.getByRole('button', { name: /Élorn valley/ }).first().click();
  await expect(page).toHaveURL(/\/play\/world\/france\/\w+$/);
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByText(/Muddy runoff/).first()).toBeVisible();
  // Going back, the map opens where the player was
  await page.getByRole('navigation', { name: 'Where you are' }).getByRole('link', { name: 'France' }).click();
  await expect(page.getByRole('button', { name: /^France/ })).toHaveAttribute('aria-pressed', 'true');
});
