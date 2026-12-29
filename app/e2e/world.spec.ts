import finished from './finished-game.json' with { type: 'json' };
import helper from './helper-game.json' with { type: 'json' };
import { test, expect } from './fixtures';

test('restart one region, then the world, without erasing other saves or achievements', async ({ page }) => {
  test.setTimeout(30000);
  await page.setViewportSize({ width: 360, height: 740 });
  const button = (name: string | RegExp) => page.getByRole('button', { name });
  const link = (name: string | RegExp) => page.getByRole('link', { name });
  const saves = () => page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-long-v1') ?? '{}'));
  const firsts = () => page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-records-v1') ?? '{}').firsts);
  await page.goto('/#/settings');
  await page.getByLabel('Show places in development on the map').check();
  await page.goto('/#/play/world');
  await button(/Add the map of France/).click();
  await expect(link(/^France/)).toBeVisible();
  await page.evaluate(games => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify({
      ...games, meadow: { game: { seed: 'long-own', rules: 24, moves: [{ type: 'end' }] } },
    }));
  }, helper);
  await link(/^France/).click();
  await button(/Élorn valley/).first().click();
  await button('End turn').click();
  await link('World').click();
  await expect(link(/^France/)).toContainText('1 of 1 place started');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await link(/^Eastern Pennsylvania/).click();
  await button(/^Pennypack Creek valley/).first().click();
  await page.getByText(/Work for other places/).click();
  const dams = button(/^Take them out for/);
  // Scrolling only just into view can leave it under a fixed bar
  await dams.evaluate(b => window.scrollBy(0, b.getBoundingClientRect().top - 150));
  await dams.click();
  await link('World').click();
  await expect(link(/^Eastern Pennsylvania/)).toContainText('1 of 1 river free');
  await expect(link(/^Eastern Pennsylvania/)).toContainText('2 chapters done');
  const before = await saves();
  expect((await firsts()).open).toBeTruthy();
  await link(/^Eastern Pennsylvania/).click();
  await button('Restart this map').click();
  await expect(page.getByRole('alert')).toContainText('Pennypack Creek valley');
  await expect(page.getByRole('alert')).not.toContainText('Élorn');
  await button('Keep my patches').click();
  expect(await saves()).toEqual(before);
  await button('Restart this map').click();
  await button('Confirm restart').click();
  await page.reload();
  await expect(page.getByText(/Rivers reconnected: 0 of 1/)).toBeVisible();
  await link('World').click();
  await expect(link(/^Eastern Pennsylvania/)).toContainText('0 of 6 places started');
  await link(/^France/).click();
  await button(/Élorn valley/).first().click();
  await expect(page.getByText(/Chapter 1 · Turn 2\b/).first()).toBeVisible();
  expect((await saves())['elorn/wild']).toEqual(before['elorn/wild']);
  await link('World').click();
  await button('Restart the world').click();
  await expect(page.getByRole('alert')).toContainText('Élorn valley');
  await button('Confirm restart').click();
  await page.reload();
  await expect(link(/^France/)).toContainText('0 of 1 place started');
  await expect(link(/^Eastern Pennsylvania/)).toContainText('0 of 6 places started');
  expect((await saves()).meadow.game).toEqual(before.meadow.game);
  expect((await firsts()).open).toBeTruthy();

  // Clearing records alone leaves both active games intact.
  await page.evaluate(g => localStorage.setItem('living-patch-game-long-v1', JSON.stringify(g)), before);
  await page.goto('/#/settings');
  await page.getByRole('region', { name: 'Game', exact: true }).getByRole('button', { name: 'Clear…' }).click();
  await button('Clear achievements').click();
  await expect(page.getByText('Cleared.')).toBeVisible();
  expect(await firsts()).toEqual({});
  expect(await saves()).toEqual(before);
});

test('a world has one difficulty, until it is restarted', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const saves = () => page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-long-v1') ?? '{}'));
  await page.goto('/#/play/world');
  // A reload while the species are still loading cuts that off, which counts as an error
  await expect(page.getByRole('link', { name: /^Eastern Pennsylvania/ })).toBeVisible();
  await page.evaluate(() => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-preferences', '{"allPlaces":true}');
    localStorage.setItem('living-patch-game-world-v1', '{"freshStart":true,"level":"hard"}');
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify({ 'meadow/wild': { game: { seed: 'long-hard-abcde', rules: 24, moves: [{ type: 'end' }] } } }));
  });
  await page.reload();
  await expect(page.getByText('Difficulty: Hard')).toBeVisible();
  // Settings says Usual, but a second place joins the same world
  await page.goto('/#/play/world/northeast_pa/tinicum');
  await page.getByRole('button', { name: 'New game' }).click();
  await expect(page.getByText(/Hard, as in all of your world/)).toBeVisible();
  await page.getByRole('button', { name: /New patch/ }).click();
  await expect.poll(async () => (await saves())['tinicum/wild']?.game.seed).toMatch(/^long-hard-/);
  await page.goto('/#/settings');
  await expect(page.getByText(/Your world is Hard/)).toBeVisible();
  await page.goto('/#/play/world');
  await page.getByRole('button', { name: 'Restart the world' }).click();
  await page.getByRole('button', { name: 'Confirm restart' }).click();
  await expect(page.getByText(/^\S* ?Difficulty:/)).toHaveCount(0);
});

test('two Pennsylvania patches, stream and tree survive a world restart by map code', async ({ page, context }) => {
  test.setTimeout(30000);
  await page.setViewportSize({ width: 360, height: 740 });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const button = (name: string | RegExp) => page.getByRole('button', { name });
  const map = '/#/play/world/northeast_pa';
  const tree = page.getByRole('region', { name: 'Tech tree' });
  const games = () => page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-long-v1') ?? '{}'));
  await page.goto(map);
  await expect(tree).toBeVisible();
  await page.evaluate(g => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-preferences', '{"allPlaces":true}');
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify(g));
  }, helper);
  await page.reload();
  await button(/^Pennypack Creek valley/).first().click();
  await page.getByText(/Work for other places/).click();
  const dam = button(/^Take them out for/);
  await dam.evaluate(b => window.scrollBy(0, b.getBoundingClientRect().top - 150));
  await dam.click();
  await page.goto(map + '/meadow');
  await expect(page.getByRole('region', { name: 'Your patches next door help', exact: true })).toBeVisible();
  await button('End turn').click();
  await page.goto(map);
  const before = await games();
  const lessons = await tree.innerText();
  await button('Copy map').click();
  await expect(page.getByText('Map copied.')).toBeVisible();
  const code = await page.evaluate(() => navigator.clipboard.readText());
  expect(code).toContain('Meadow · turn 2');
  await page.goto('/#/play/world');
  await button('Restart the world').click();
  await button('Confirm restart').click();
  await page.goto(map);
  const empty = await games();
  await button('Load a map').click();
  await page.getByLabel('Map code').fill(code);
  await button('Preview map').click();
  expect(await games()).toEqual(empty);
  await button('Replace this map').click();
  await expect(page.getByText('Every river runs free')).toBeVisible();
  expect(await tree.innerText()).toBe(lessons);
  for (const id of ['pennypack/wild', 'meadow/wild']) expect((await games())[id].game).toEqual(before[id].game);
  await button('Restore previous map').click();
  expect(await games()).toEqual(empty);
  await expect(page.getByText(/Rivers reconnected: 0 of 1/)).toBeVisible();
});

test('a place is finished after chapter 4, and not once it is started over', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const meadow = page.getByRole('button', { name: /^Meadow/ }).first();
  await page.goto('/#/play/world');
  await page.evaluate(games => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify(games));
  }, finished);
  await page.reload();
  await expect(page.getByRole('link', { name: /^Eastern Pennsylvania/ })).toContainText('1 finished');
  await page.getByRole('link', { name: /^Eastern Pennsylvania/ }).click();
  await expect(meadow).toContainText('Finished');
  await meadow.click();
  const end = page.getByRole('region', { name: 'End of the chapter' });
  await expect(end).toContainText('Meadow is finished');
  await expect(end).toContainText('What came back:');
  await expect(end.getByRole('region', { name: 'Where next' })).toContainText(/You have not begun here yet:.*Backyard wood.*Lower Pennypack: \d+ kinds could come over, once the place is open/);
  await end.getByRole('link', { name: 'Back to the map' }).click();
  await meadow.click();
  await end.getByRole('button', { name: 'Go on with this patch' }).click();
  await expect(end).toBeHidden();
  await page.getByRole('link', { name: 'Eastern Pennsylvania' }).click();
  await expect(meadow).toContainText('Finished');
  await page.getByRole('button', { name: 'Restart this map' }).click();
  await page.getByRole('button', { name: 'Confirm restart' }).click();
  await expect(page.getByText('Finished', { exact: true })).toHaveCount(0);
});
