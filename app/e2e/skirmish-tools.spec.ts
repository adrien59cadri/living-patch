import { test, expect } from './fixtures';
import { LONG_RULES } from '../src/lib/rules';

test('campaign work applies to new Skirmishes only', async ({ page }) => {
  test.setTimeout(30000);
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.route('**/*', route => route.request().resourceType() === 'image' && !route.request().url().includes('localhost')
    ? route.fulfill({ contentType: 'image/png', body: 'unavailable' }) : route.continue());
  await page.goto('/#/play/long/pennypack');
  const land = page.getByRole('region', { name: 'Look after the land' });
  const lock = land.getByText(/invite volunteers.*learn it at the creek/i).first();
  for (const height of [740, 640]) {
    await page.setViewportSize({ width: 360, height });
    await expect(lock).toBeVisible();
    await lock.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    if (process.env.TOOLS_PICTURES) await page.screenshot({ path: '../docs/screenshots/task-171-360x' + height + '.png' });
  }
  await page.getByRole('button', { name: 'End turn' }).click();
  await page.goto('/#/play/practice');
  await expect(lock).toBeVisible();
  const places = page.getByRole('combobox', { name: 'Place' });
  await expect(places).toHaveValue('pennypack');
  await page.evaluate(rules => localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify({
    id: 'first_stream', done: 0, isPlaying: true, chosen: [], from: 0, seconds: 0,
    games: { story_creek: { seed: 'long-story001~empty_bank', rules, moves: [{ type: 'end' }, { type: 'volunteer' }], campaignKnownAtStart: [] } },
  })), LONG_RULES);
  await page.reload();
  await expect(lock).toBeVisible();
  await places.selectOption('meadow');
  await expect(land.getByRole('button', { name: /^Invite for/ })).toBeVisible();
  await places.selectOption('pennypack');
  await expect(lock).toBeVisible();
  await page.goto('/#/play/long/pennypack');
  await expect(lock).toBeVisible();
  await page.goto('/#/play/long/meadow');
  await expect(land.getByRole('button', { name: /^Invite for/ })).toBeVisible();
  await page.goto('/#/play/practice');
  await expect(land.getByRole('button', { name: /^Invite for/ })).toBeVisible();
  await page.evaluate(() => localStorage.removeItem('living-patch-game-story-campaign-v2'));
  await page.reload();
  await expect(land.getByRole('button', { name: /^Invite for/ })).toBeVisible();
  await page.getByRole('button', { name: 'Another practice patch' }).click();
  await expect(lock).toBeVisible();
  await page.goto('/#/play/today');
  await expect(land.getByRole('button', { name: /^Invite for/ })).toBeVisible();
});

test('old Practice games stay unrestricted only where already played', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/practice');
  const places = page.getByRole('combobox', { name: 'Place' });
  await places.selectOption('pennypack');
  await page.getByRole('button', { name: 'End turn' }).click();
  await page.evaluate(() => {
    const key = 'living-patch-game-progress-v14';
    const progress = JSON.parse(localStorage.getItem(key)!);
    delete progress.practiceByBoard;
    localStorage.setItem(key, JSON.stringify(progress));
  });
  await page.reload();
  const invite = page.getByRole('button', { name: /^Invite for/ });
  await expect(invite).toBeVisible();
  await places.selectOption('meadow');
  await expect(page.getByText(/invite volunteers.*learn it at the creek/i).first()).toBeVisible();
  await places.selectOption('pennypack');
  await expect(invite).toBeVisible();
});
