import { test, expect } from './fixtures';

test('stepping back is available only on new wild pond deals and survives switching off', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  const route = '/#/play/world/northeast_pa/beaver_pond';
  const seed = () => page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-long-v1')!)['beaver_pond/wild'].game.seed);
  const button = (name: RegExp) => page.getByRole('button', { name });
  await page.goto(route);
  await button(/^End turn$/).click();
  const original = await seed();
  expect(original).not.toContain('!valley');
  await page.goto('/#/settings');
  await button(/^The valley without us: off/).click();
  await page.goto(route);
  await expect(page.getByText(/Chapter 1 · Turn 2/).first()).toBeVisible();
  expect(await seed()).toBe(original);
  await button(/^New game$/).click();
  await button(/New patch/).click();
  const trial = await seed();
  expect(trial).toMatch(/!valley1$/);
  await page.goto('/#/settings');
  await button(/^The valley without us: on/).click();
  await page.goto(route);
  await button(/^End turn$/).click();
  expect(await seed()).toBe(trial);
});
