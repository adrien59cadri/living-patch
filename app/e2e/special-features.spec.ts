import { expect, test } from '@playwright/test';

test('a game begins with what is special there, and the map counts what was met', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  // Every place can be played, without opening it first
  await page.addInitScript(() => localStorage.setItem('living-patch-preferences', '{"allPlaces":true}'));
  await page.goto('/#/play/world/northeast_pa');
  await expect(page.getByText(/Special features met: 0 of 7/)).toBeVisible();
  await expect(page.getByRole('button', { name: /Floods · New/ })).toBeVisible();
  await page.goto('/#/play/world/northeast_pa/meadow');
  const special = page.getByRole('region', { name: 'Special here' });
  // In sight as the game opens, not under the cards
  await expect(special.getByRole('button', { name: 'Growing field' })).toBeInViewport({ ratio: 1 });
  await special.getByRole('button', { name: 'Growing field' }).click();
  await expect(special.getByText('Shrubs and trees move in by themselves.')).toBeVisible();
  // The first cards stay in reach
  await expect(page.getByRole('button', { name: /^End/ }).first()).toBeInViewport();
  await page.getByRole('button', { name: /^End/ }).first().click();
  await expect(special).toBeVisible();
  await page.goto('/#/play/world/northeast_pa');
  await expect(page.getByText(/Special features met: 1 of 7/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
