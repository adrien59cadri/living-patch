import { test, expect } from './fixtures';

const GAMES = { meadow: { game: { seed: 'long-abcde', rules: 15, moves: [{ type: 'end' }] }, best: 3 }, tinicum: { game: { seed: 'long-bcdef', rules: 15, moves: [{ type: 'end' }] } } };

test('the map shows what can cross between two places', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/play/map');
  await page.getByRole('button', { name: 'What can cross between Pennypack Creek valley and Tinicum Marsh' }).click();
  const between = page.getByRole('region', { name: 'Between Pennypack Creek valley and Tinicum Marsh' });
  await expect(between).toContainText('Pennypack Creek valley → Tinicum Marsh');
  await between.getByText(/\d+ species could cross/).click();
  await expect(between.getByRole('paragraph').filter({ hasText: /^Birds:/ })).toContainText('Red-winged Blackbird');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  // Every sign on the lines can be reached, none lies under a stop
  const signs = page.getByRole('button', { name: /^What can cross/ });
  for (let i = 0; i < await signs.count(); i++) {
    await signs.nth(i).click();
    await expect(signs.nth(i)).toHaveAttribute('aria-pressed', 'true');
  }
});

test('the whole map can be started over, after asking', async ({ page }) => {
  await page.goto('/#/play/map');
  await page.evaluate(games => localStorage.setItem('living-patch-game-long-v1', JSON.stringify(games)), GAMES);
  await page.reload();
  await page.getByRole('button', { name: 'Start the map over' }).click();
  await expect(page.getByText('Give up your long games in Meadow and Tinicum Marsh?')).toBeVisible();
  await page.getByRole('button', { name: 'Keep my patches' }).click();
  await page.getByRole('button', { name: 'Start the map over' }).click();
  await page.getByRole('button', { name: 'Start the whole map over' }).click();
  await expect(page.getByRole('button', { name: 'Start the map over' })).toBeHidden();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-long-v1')!))).toEqual({ meadow: { best: 3 } });
});

test('the backyard wood opens to the light', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/map');
  await page.getByRole('button', { name: /^Backyard wood/ }).click();
  await page.getByRole('button', { name: 'Play here' }).click();
  await expect(page.getByText('🌲 Deep shade').first()).toBeVisible();
  await page.getByRole('button', { name: /Cut one down/ }).click();
  await expect(page.getByText('🌳 Dappled shade').first()).toBeVisible();
});
