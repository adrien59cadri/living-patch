import helper from './helper-game.json' with { type: 'json' };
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
  await expect(page.getByRole('button', { name: /^Meadow/ })).toBeVisible();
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
  await expect(page.getByText('🌲 Deep shade').first()).toBeVisible();
  const cut = page.getByRole('button', { name: /Cut one down/ });
  // The deal is random, and tall cards can leave the button under a fixed bar
  await cut.evaluate(button => window.scrollBy(0, button.getBoundingClientRect().top - 150));
  await cut.click();
  await expect(page.getByText('🌳 Dappled shade').first()).toBeVisible();
});

test('an opened stream shows on the map, and its fish wait next door where animals come by themselves', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/map');
  const sign = page.getByRole('button', { name: /^What can cross between Backyard wood and Pennypack/ });
  await expect(sign).toHaveAccessibleName(/stream blocked/);
  await sign.click();
  await expect(page.getByText(/A road pipe blocks the stream/)).toBeVisible();
  await page.evaluate(() => {
    localStorage.setItem('living-patch-game-world-v1', '{"opened":["backyard_wood"]}');
    localStorage.setItem('living-patch-game-mode', '{"mode":"wild"}');
    localStorage.setItem('living-patch-game-place', '{"id":"backyard_wood"}');
  });
  await page.reload();
  await expect(sign).not.toHaveAccessibleName(/stream blocked/);
  await page.goto('/#/play');
  const nearby = page.getByRole('region', { name: 'Nearby' });
  await expect(nearby.getByRole('button', { name: /American Eel/ })).toBeVisible();
  await expect(nearby.getByText('🐟 from the river')).toBeVisible();
});

test('the map says what to learn first, and a corridor takes the road out of the way', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/play/map');
  const tree = page.getByRole('region', { name: 'Work for the whole map' });
  await expect(tree.getByRole('img', { name: 'Locked' })).toHaveCount(3);
  const sign = page.getByRole('button', { name: /^What can cross between Meadow and Pennypack/ });
  await expect(sign).toHaveAccessibleName(/road in the way/);
  await sign.click();
  await expect(page.getByText('A road is in the way.')).toBeVisible();
  await page.evaluate(() => localStorage.setItem('living-patch-game-world-v1', '{"corridors":["meadow|pennypack"],"learned":["walkers","fish"]}'));
  await page.reload();
  await expect(sign).not.toHaveAccessibleName(/road in the way/);
  await sign.click();
  await expect(page.getByText('You made a wildlife corridor.')).toBeVisible();
  await expect(tree.getByRole('img', { name: 'Locked' })).toHaveCount(1);
  await expect(tree.getByRole('img', { name: 'Done', exact: true })).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('a tap on a place opens its game, and asks first where a neighbor can help', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/map');
  await page.getByRole('button', { name: /^Tinicum Marsh/ }).click();
  await expect(page).toHaveURL(/#\/play$/);
  await expect(page.getByRole('combobox').first()).toHaveValue('tinicum');
  await expect(page.getByRole('button', { name: 'Let them come' })).toHaveAttribute('aria-pressed', 'true');
  // A long game at Pennypack that is past its first chapter
  await page.evaluate(games => localStorage.setItem('living-patch-game-long-v1', games), JSON.stringify(helper));
  await page.goto('/#/play/map');
  await page.reload();
  await page.getByRole('button', { name: /^Meadow/ }).click();
  const choice = page.getByRole('region', { name: 'Meadow' });
  await expect(choice.getByRole('button', { name: 'Start alone' })).toBeInViewport();
  await choice.getByRole('button', { name: /Start next to your Pennypack/ }).click();
  await expect(page.getByRole('combobox').first()).toHaveValue('meadow');
  await page.goto('/#/play/map');
  await page.getByRole('button', { name: /^Pennypack/ }).click();
  await expect(page.getByText('Chapter 3').first()).toBeVisible();
});
