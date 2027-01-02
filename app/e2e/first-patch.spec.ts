import { test, expect } from './fixtures';
import { readFileSync } from 'node:fs';
import { buildIndexes } from '../src/data';
import { choose } from '../sim/audit/bot';
import { campaignBoard, newCampaign } from '../src/lib/campaign';
import { lossesNext } from '../src/lib/game';
import { isOver } from '../src/lib/ground';
import { seededRandom } from '../src/lib/random';
import { LONG_RULES } from '../src/lib/rules';
import { makeMove, stateAt, timelineOf } from '../src/lib/timeline';

test('both beats show their goals and only the work offered here at phone width', async ({ page }) => {
  test.setTimeout(60000);
  const data = buildIndexes([JSON.parse(readFileSync('public/packs/0-base.json', 'utf8'))]);
  const campaign = data.storyCampaigns.find(c => c.id === 'first_stream')!;
  const seed = 'long-story001~empty_bank';
  const board = campaignBoard(campaign, 'story_creek', { seed, moves: [], rules: LONG_RULES }, { ...data, decks: data.storyDecks })!;
  const random = seededRandom(seed);
  let line = timelineOf(board, [])!;
  while (!isOver(stateAt(line)) && stateAt(line).turn < 120) {
    for (let n = 0; n < 100; n++) {
      const move = choose(board, stateAt(line), 'care', random);
      if (move.type === 'end') break;
      line = makeMove(board, line, move)!;
    }
    line = makeMove(board, line, { type: 'end' })!;
  }
  expect(isOver(stateAt(line))).toBe(true);
  const firstBeat = line.moves;
  const lossAt = line.states.findIndex(state => lossesNext(board, state).length > 0);
  expect(lossAt).toBeGreaterThan(0);
  await page.route('**/*', route => {
    const request = route.request();
    return request.resourceType() === 'image' && !['localhost', '127.0.0.1'].includes(new URL(request.url()).hostname)
      ? route.fulfill({ contentType: 'image/png', body: 'unavailable' }) : route.continue();
  });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(saved => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    if (!localStorage.getItem('living-patch-game-story-campaign-v2')) localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify(saved));
  }, { ...newCampaign(campaign), isPlaying: true, games: { story_creek: { seed, rules: LONG_RULES, campaignKnownAtStart: [], moves: firstBeat.slice(0, lossAt) } } });
  const resume = async () => {
    await page.getByRole('button', { name: /Level 1: The first stream/ }).click();
    await page.getByRole('region', { name: 'Campaign map' }).getByRole('button', { name: /^Begin / }).click();
  };
  await page.goto('/#/play/story-map');
  await resume();
  const warning = page.getByRole('region', { name: 'Choose one' }).locator('details').filter({ hasText: 'If you end the turn now' });
  await warning.locator('summary').click();
  await expect(warning.locator('p')).toHaveText('If nothing changes, this is what the story will say:');
  await warning.locator('summary').click();
  for (const beat of [1, 2]) {
    if (beat === 2) {
      await page.evaluate(moves => {
        const key = 'living-patch-game-story-campaign-v2';
        const save = JSON.parse(localStorage.getItem(key)!);
        save.games.story_creek.moves = moves;
        localStorage.setItem(key, JSON.stringify(save));
      }, firstBeat);
      await page.reload();
      await resume();
      await page.getByRole('button', { name: 'Continue to Life returns' }).click();
      await page.setViewportSize({ width: 360, height: 640 });
    }
    const goals = page.getByRole('region', { name: 'Goals of this chapter' });
    const hand = page.getByRole('region', { name: 'Choose one' });
    await expect(hand.getByRole('button', { name: 'End turn' })).toBeVisible();
    await expect(hand.getByRole('button', { name: /^Wait:/ })).toHaveCount(0);
    const names = beat === 1
      ? ['At most 2 deer', '3 turns in which no weed stays', 'Grow a mix to hold the bank']
      : ['8 kinds of animals', '5 quiet turns'];
    await expect(goals.locator('li')).toHaveCount(names.length);
    for (const name of names) await expect(goals.getByText(name)).toBeVisible();
    for (const item of await goals.locator('li').all()) await expect(item).toContainText(/(?:\d+ of \d+|\d+ now|Done|Not yet|Missing:)/);
    await goals.getByRole('button', { name: 'What do these mean?' }).click();
    await expect(goals.getByRole('link')).toHaveCount(names.length);
    await expect(goals).not.toContainText('New arrivals do not.');
    await expect(goals).toContainText('end of the same turn');
    await expect(goals).not.toContainText('Finish with the land looked after');
    const land = page.getByRole('region', { name: 'Look after the land' });
    await expect(land.locator('div.snap-start').first()).toContainText(/volunteer/i);
    await land.locator('summary').filter({ hasText: 'Actions by chapter' }).click();
    await expect(land).not.toContainText(/Room for a pond|Dam the creek|Dig a pond|beaver/i);
    await expect(land.getByRole('region', { name: 'Actions by chapter', exact: true })).not.toContainText(/Mow a third|Fence a plant/);
    await expect(page.getByText('Tap a species to see its links, or to fence a plant.')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    if (process.env.PATCH_PICTURE_DIR) await page.screenshot({ path: `${process.env.PATCH_PICTURE_DIR}/first-patch-beat-${beat}.png`, fullPage: true });
  }
  const oldMoves = [{ type: 'end' }, { type: 'end' }, { type: 'end' }];
  await page.evaluate(saved => {
    localStorage.setItem('living-patch-game-story-campaign-v2', JSON.stringify(saved));
  }, { ...newCampaign(campaign), isPlaying: true, games: { story_creek: { seed, rules: 32, campaignKnownAtStart: [], moves: oldMoves } } });
  await page.reload();
  await resume();
  await expect(page.getByRole('button', { name: 'End turn' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Wait:/ })).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-story-campaign-v2')!).games.story_creek.moves)).toEqual(oldMoves);
});
