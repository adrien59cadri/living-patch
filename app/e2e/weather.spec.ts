import { test, expect } from './fixtures';

test('rules 24 use water in a fresh pond without enabling a trial', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/long/beaver_pond');
  const land = page.getByRole('region', { name: 'Look after the land' });
  await expect(land.getByText('Water · 4 stored')).toBeVisible();
  await expect(land.getByRole('button', { name: /Raise the water/ })).toHaveCount(0);
  await land.getByRole('button', { name: /^Open outlet/ }).click();
  await expect(land.getByText(/Next 2 of 2/)).toBeVisible();
  await page.getByRole('button', { name: 'End turn' }).click();
  await expect(land.getByText('Water · 2 stored')).toBeVisible();
  await page.reload();
  await expect(land.getByText('Water · 2 stored')).toBeVisible();
});
