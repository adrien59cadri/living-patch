import { test, expect } from './fixtures';

test('the slower pace is a trial: few cards a turn, and plants grow first', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-game-mode', '{"mode":"wild"}');
    if (!localStorage.getItem('living-patch-preferences')) localStorage.setItem('living-patch-preferences', '{"allPlaces":true}');
  });
  await page.goto('/#/play/world/northeast_pa/pennypack');
  await page.getByRole('button', { name: 'New game' }).click();
  await expect(page.getByRole('checkbox', { name: /Slower pace/ })).toHaveCount(0);
  await page.goto('/#/settings');
  await page.getByRole('button', { name: 'Slower pace: off' }).click();
  await page.goto('/#/play/world/northeast_pa/pennypack');
  await page.getByRole('button', { name: 'New game' }).click();
  await page.getByRole('checkbox', { name: /Slower pace/ }).check();
  await page.getByRole('button', { name: /New patch/ }).click();
  const hand = page.getByRole('region', { name: 'Choose one' });
  const add = hand.getByRole('button', { name: /^Add / });
  await expect(hand.getByText('You can add 2 more this turn')).toBeVisible();
  await add.first().click();
  await expect(hand.getByText('You can add 1 more this turn')).toBeVisible();
  await add.first().click();
  await expect(hand.getByText('You added 2 this turn.')).toBeVisible();
  await expect(add).toHaveCount(0);
  const growing = page.getByRole('region', { name: 'Growing' });
  await expect(growing.getByRole('listitem')).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  // The pace belongs to the game, so it is kept
  await page.reload();
  await expect(growing.getByRole('listitem')).toHaveCount(2);
});
