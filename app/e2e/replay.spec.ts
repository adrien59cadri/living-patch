import { test, expect } from './fixtures';
import fixed from '../src/lib/__tests__/fixedGames.json' with { type: 'json' };

test('a shared world game can branch at 360px without changing storage', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const game = fixed.games.find(g => g.code.includes('pennypack/wild/'))!;
  await page.goto('/#/play/replay?code=' + encodeURIComponent(game.code));
  const bar = page.getByRole('region', { name: 'Replay' });
  await expect(bar).toContainText('turn 25');
  const storage = () => page.evaluate(() => JSON.stringify(localStorage));
  const before = await storage();
  await bar.getByText('Previous turn').click();
  await expect(bar).toContainText('turn 24');
  await bar.getByText('Next turn').click();
  await expect(bar).toContainText('turn 25');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await bar.getByRole('slider').press('Home');
  await bar.getByText('Go on from here').click();
  await page.getByRole('button', { name: 'End turn', exact: true }).click();
  await expect(page.getByRole('button', { name: /Undo/ })).toBeEnabled();
  expect(await storage()).toEqual(before);
});

test('pasting codes handles missing packs, damaged moves and full logs', async ({ page }) => {
  await page.goto('/#/play/replay');
  for (const [input, expected] of [
    ['elorn/wild/long-demo/22/e', 'France'],
    ['pennypack/long/long-demo/22/a999', 'could not'],
    ['Build a Patch\nReplay code: {"mode":"long","place":"pennypack","seed":"long-demo","rules":22,"moves":["end"]}', 'Replay · turn 2'],
  ]) {
    await page.getByRole('textbox', { name: /Paste/ }).fill(input);
    await page.getByText('Open replay', { exact: true }).click();
    await expect(page.getByText(expected)).toBeVisible();
  }
});
