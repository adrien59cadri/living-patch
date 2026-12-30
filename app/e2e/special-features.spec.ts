import { test, expect } from './fixtures';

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

test('a tall hand leaves the opening feature and its controls reachable', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-game-world-v1', '{"freshStart":true}');
    localStorage.setItem('living-patch-preferences', '{"allPlaces":true}');
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify({
      'meadow/wild': { game: { seed: 'long-test1', moves: [], rules: 29 } },
    }));
  });
  await page.goto('/#/play/world/northeast_pa/meadow');
  const feature = page.getByRole('region', { name: 'Special here' }).getByRole('button', { name: 'Growing field' });
  const hand = page.getByRole('region', { name: 'Choose one' });
  const featureBox = await feature.boundingBox();
  const handBox = await hand.boundingBox();
  expect(featureBox!.y + featureBox!.height).toBeLessThanOrEqual(handBox!.y);
  await feature.click();
  await expect(page.getByText('Shrubs and trees move in by themselves.')).toBeVisible();
  await expect(hand.getByRole('button', { name: 'End turn' })).toBeInViewport();
  await hand.locator('button:not([disabled])').filter({ hasText: /^Add/ }).first().click();
});
