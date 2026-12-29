import helper from './helper-game.json' with { type: 'json' };
import { test, expect } from './fixtures';

/** Every place can be played, without opening it first */
const ALL_PLACES = () => localStorage.setItem('living-patch-preferences', '{"allPlaces":true}');
const GAMES = { 'meadow/wild': { game: { seed: 'long-abcde', rules: 24, moves: [{ type: 'end' }] }, best: 3 }, 'tinicum/wild': { game: { seed: 'long-bcdef', rules: 24, moves: [{ type: 'end' }] } } };

test('the map shows what can cross between two places', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/play/world/northeast_pa');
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
  await page.goto('/#/play/world/northeast_pa');
  await expect(page.getByRole('button', { name: /^Meadow/ })).toBeVisible();
  await page.evaluate(games => localStorage.setItem('living-patch-game-long-v1', JSON.stringify(games)), GAMES);
  await page.reload();
  await page.getByRole('button', { name: 'Restart this map' }).click();
  await expect(page.getByText(/Let them come games in Meadow and Tinicum Marsh/)).toBeVisible();
  await page.getByRole('button', { name: 'Keep my patches' }).click();
  await page.getByRole('button', { name: 'Restart this map' }).click();
  await page.getByRole('button', { name: 'Confirm restart' }).click();
  await expect(page.getByRole('button', { name: 'Confirm restart' })).toBeHidden();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-long-v1')!))).toEqual({ 'meadow/wild': { best: 3 } });
});

test('the backyard wood opens to the light', async ({ page }) => {
  await page.addInitScript(ALL_PLACES);
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/world/northeast_pa');
  await page.getByRole('button', { name: /^Backyard wood/ }).click();
  await expect(page.getByText('🌲 Deep shade').first()).toBeVisible();
  const cut = page.getByRole('button', { name: /Cut down a tree/ });
  // The deal is random, and tall cards can leave the button under a fixed bar
  await cut.evaluate(button => window.scrollBy(0, button.getBoundingClientRect().top - 150));
  await cut.click();
  await expect(page.getByText('🌳 Dappled shade').first()).toBeVisible();
});

test('an opened stream shows on the map, and its fish wait next door where animals come by themselves', async ({ page }) => {
  await page.addInitScript(ALL_PLACES);
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/world/northeast_pa');
  const sign = page.getByRole('button', { name: /^What can cross between Backyard wood and Pennypack/ });
  await expect(sign).toHaveAccessibleName(/stream blocked/);
  await sign.click();
  await expect(page.getByText(/A road pipe blocks the stream/)).toBeVisible();
  await expect(page.getByText(/Or build an eel ladder for 10/)).toBeVisible();
  await page.evaluate(() => localStorage.setItem('living-patch-game-world-v1', '{"freshStart":true,"ladders":["backyard_wood"]}'));
  await page.reload();
  await expect(page.getByText('Rivers reconnected: 0 of 2, and 1 with a ladder')).toBeVisible();
  await expect(sign).toHaveAccessibleName(/stream blocked/);
  await sign.click();
  await expect(page.getByText(/You built an eel ladder/)).toBeVisible();
  await page.evaluate(() => {
    localStorage.setItem('living-patch-game-world-v1', '{"freshStart":true,"opened":["backyard_wood"]}');
    localStorage.setItem('living-patch-game-mode', '{"mode":"wild"}');
    localStorage.setItem('living-patch-game-place', '{"id":"backyard_wood"}');
  });
  await page.reload();
  await expect(sign).not.toHaveAccessibleName(/stream blocked/);
  await expect(page.getByText('Rivers reconnected: 1 of 2')).toBeVisible();
  await expect(page.locator('[data-river="blocked"]')).toHaveCount(1);
  await page.goto('/#/play/world/northeast_pa/backyard_wood');
  const nearby = page.getByRole('region', { name: 'Nearby' });
  await expect(nearby.getByRole('button', { name: /American Eel/ })).toBeVisible();
  await expect(nearby.getByText('🐟 from the river')).toBeVisible();
});

test('the map says what to learn first, and a corridor takes the road out of the way', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/play/world/northeast_pa');
  const tree = page.getByRole('region', { name: 'Tech tree' });
  await expect(tree.getByRole('button', { name: /: locked$/ })).toHaveCount(3);
  await tree.getByRole('button', { name: /^Open streams/ }).click();
  await expect(tree.getByText(/Only from Pennypack Creek valley/)).toBeVisible();
  const sign = page.getByRole('button', { name: /^What can cross between Meadow and Pennypack/ });
  await expect(sign).toHaveAccessibleName(/road in the way/);
  await sign.click();
  await expect(page.getByText('A road is in the way.')).toBeVisible();
  await page.evaluate(() => localStorage.setItem('living-patch-game-world-v1', '{"freshStart":true,"corridors":["meadow|pennypack"],"learned:northeast_pa":["walkers","fish"]}'));
  await page.reload();
  await expect(sign).not.toHaveAccessibleName(/road in the way/);
  await sign.click();
  await expect(page.getByText('You made a wildlife corridor.')).toBeVisible();
  await expect(tree.getByRole('button', { name: /: locked$/ })).toHaveCount(1);
  await expect(tree.getByRole('button', { name: 'Corridors: done' })).toBeVisible();
  await expect(tree.getByRole('button', { name: 'Open streams: you can do this' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('a tap on a place opens its game, and asks first where a neighbor can help', async ({ page }) => {
  await page.addInitScript(ALL_PLACES);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/world/northeast_pa');
  await page.getByRole('button', { name: /^Tinicum Marsh/ }).click();
  await expect(page).toHaveURL(/#\/play\/world\/northeast_pa\/tinicum$/);
  // A long game at Pennypack that is past its first chapter
  await page.evaluate(games => localStorage.setItem('living-patch-game-long-v1', games), JSON.stringify(helper));
  await page.goto('/#/play/world/northeast_pa');
  await page.reload();
  await page.getByRole('button', { name: /^Meadow/ }).click();
  const choice = page.getByRole('region', { name: 'Meadow' });
  await expect(choice.getByRole('button', { name: 'Start alone' })).toBeInViewport();
  await choice.getByRole('button', { name: /Start next to your Pennypack/ }).click();
  await expect(page).toHaveURL(/\/meadow$/);
  await page.goto('/#/play/world/northeast_pa');
  await page.getByRole('button', { name: /^Pennypack/ }).click();
  await expect(page.getByText('Chapter 3').first()).toBeVisible();
});

test('a new game can begin in a situation of its own, from the map and from New game', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/world/northeast_pa');
  await page.getByRole('button', { name: /^Pennypack/ }).click();
  const choice = page.getByRole('region', { name: 'Pennypack Creek valley', exact: true });
  await expect(choice.getByRole('radio', { name: 'The usual start' })).toBeChecked();
  await choice.getByRole('radio', { name: 'Too many deer' }).check();
  await expect(choice.getByText(/129 deer per square mile/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await choice.getByRole('button', { name: 'Play here' }).click();
  await expect(page.getByText('Chapter 1: Too many deer')).toBeVisible();
  await expect(page.getByText('At most 2 deer')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Chapter 1: Too many deer')).toBeVisible();
  await page.getByRole('button', { name: 'New game' }).click();
  await page.getByRole('radio', { name: 'After a flood' }).check();
  await page.getByRole('button', { name: /New patch/ }).click();
  await expect(page.getByText('Chapter 1: After a flood')).toBeVisible();
});

test('a map begins with a few places, and what is done in one opens others', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/world/northeast_pa');
  await expect(page.getByText(/Pick where to begin: Pennypack Creek valley, Beaver pond or Meadow/)).toBeVisible();
  await page.getByRole('button', { name: /^Tinicum Marsh/ }).click();
  const marsh = page.getByRole('region', { name: 'Tinicum Marsh', exact: true });
  await expect(marsh).toBeInViewport();
  await expect(marsh.getByText('0 of 3')).toBeVisible();
  await expect(marsh.getByRole('button', { name: /Play here|Start/ })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  // Its address leads back to the map
  await page.goto('/#/play/world/northeast_pa/tinicum');
  await expect(page).toHaveURL(/northeast_pa$/);
  // The first move closes the other beginnings, until chapter 1 is done
  await page.goto('/#/play/world/northeast_pa/pennypack');
  await expect(page.getByRole('region', { name: 'Places this patch opens' })).toContainText('Meadow: Finish chapter 1');
  await page.getByRole('button', { name: 'End turn' }).click();
  await page.goto('/#/play/world/northeast_pa');
  await expect(page.getByRole('button', { name: /^Meadow/ })).toContainText('Not open yet');
  await page.goto('/#/play/world');
  await expect(page.getByText('1 of 5 places started · 4 not open yet')).toBeVisible();
  // A game past its first chapter, in a world begun under this rule
  await page.evaluate(games => localStorage.setItem('living-patch-game-long-v1', games), JSON.stringify(helper));
  await page.goto('/#/play/world/northeast_pa');
  await page.reload();
  await expect(page.getByRole('button', { name: /^Meadow/ })).toContainText('Not started yet');
  await page.getByRole('button', { name: /^Pennypack/ }).click();
  await expect(page.getByRole('region', { name: 'Places this patch opens' })).toContainText(/Backyard wood: Share a plant nursery/);
  await page.goto('/#/settings');
  await page.getByRole('button', { name: 'All places open: off' }).click();
  await page.goto('/#/play/world/northeast_pa');
  await expect(page.getByText(/in any order/)).toBeVisible();
  await expect(page.getByText('Not open yet')).toHaveCount(0);
});
