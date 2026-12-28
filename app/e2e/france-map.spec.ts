import { expect, test } from '@playwright/test';

test('the map of France can be added, and leads to the Élorn valley', async ({ page }) => {
  await page.goto('/#/play/map');
  await page.getByRole('button', { name: 'Add the map of France' }).click();
  await page.getByRole('button', { name: 'France', exact: true }).click();
  await expect(page.getByText('Planned')).toHaveCount(5);
  await expect(page.getByRole('button', { name: /Pennypack/ })).toHaveCount(0);
  await page.getByRole('button', { name: /Élorn valley/ }).first().click();
  await expect(page).toHaveURL(/\/play$/);
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByText(/Muddy runoff/).first()).toBeVisible();
  // Going back, the map opens where the player was
  await page.goto('/#/play/map');
  await expect(page.getByRole('button', { name: 'France', exact: true })).toHaveAttribute('aria-pressed', 'true');
});
