import helper from './helper-game.json' with { type: 'json' };
import { test, expect } from './fixtures';

test('achievements outlive the map, and only Settings clears them', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/records');
  await expect(page.getByRole('heading', { name: 'Firsts: 0 of 12' })).toBeVisible();
  // A long game at Pennypack that is past its first chapter, from before there were achievements
  await page.evaluate(games => localStorage.setItem('living-patch-game-long-v1', games), JSON.stringify(helper));
  await page.goto('/#/play/map');
  await page.reload();
  await page.getByRole('button', { name: 'Start the map over' }).click();
  await page.getByRole('button', { name: 'Start the whole map over' }).click();
  await page.getByRole('link', { name: 'Achievements' }).click();
  await expect(page.getByRole('region', { name: 'Best patches' })).toContainText('Pennypack Creek valley');
  await expect(page.getByRole('region', { name: 'Best maps' })).toContainText('1 place');
  await expect(page.getByRole('region', { name: 'Firsts' }).getByRole('listitem').filter({ hasText: 'Taken root' })).toContainText('Done');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);

  await page.goto('/#/settings');
  const game = page.getByRole('region', { name: 'Game', exact: true });
  await game.getByRole('button', { name: 'Clear…' }).click();
  await game.getByRole('button', { name: 'Keep them' }).click();
  await game.getByRole('button', { name: 'Clear…' }).click();
  await game.getByRole('button', { name: 'Clear achievements' }).click();
  await expect(game.getByText('Cleared.')).toBeVisible();
  await page.goto('/#/play/records');
  await expect(page.getByRole('heading', { name: 'Firsts: 0 of 12' })).toBeVisible();
});

test('the difficulty is chosen in Settings, for the next long game', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/settings');
  await page.getByRole('group', { name: 'Difficulty' }).getByRole('button', { name: /Hard/ }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.goto('/#/play');
  await page.getByRole('button', { name: 'Long game' }).click();
  await page.getByRole('button', { name: 'New game' }).click();
  await expect(page.getByText('Difficulty of a new patch: ⛈️ Hard')).toBeVisible();
  await page.getByRole('button', { name: /New patch/ }).click();
  const seed = () => page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-long-v1')!).pennypack.game.seed as string);
  expect(await seed()).toMatch(/^long-hard-/);
});
