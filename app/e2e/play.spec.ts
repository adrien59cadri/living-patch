import helper from './helper-game.json' with { type: 'json' };
import { test, expect } from './fixtures';
import { readFileSync } from 'node:fs';
import { buildIndexes } from '../src/data';
import type { LoadedPack } from '../src/data';
import { longGameIn } from '../src/lib/decks';
import { couldCome } from '../src/lib/ahead';
import { play, startGame } from '../src/lib/game';
import { isOver, nameOf } from '../src/lib/ground';
import { seededRandom } from '../src/lib/random';
import { formIcon, formLabel } from '../src/lib/labels';
import { FORMS } from '../../pack-tools/lib/vocabulary';
import { choose, end } from '../sim/audit/bot';
import type { Move } from '../src/lib/board';

const blockExternalImages = (page: import('@playwright/test').Page) => page.route('**/*', route => {
  const request = route.request();
  return request.resourceType() === 'image' && !['localhost', '127.0.0.1'].includes(new URL(request.url()).hostname)
    ? route.fulfill({ contentType: 'image/png', body: 'unavailable' }) : route.continue();
});

test.describe('for someone new', () => {
  test('the first game teaches the rules by playing, then opens the real one', async ({ page }) => {
    await page.goto('/#/play/today');
    const guide = page.getByRole('region', { name: 'Guided game' });
    const steps = [/^Add Common Cattail for/, /^Add Muskrat for/, 'End turn', /^Add American Mink for/, 'End turn', /^Reduce herd for/];
    for (const [i, name] of steps.entries()) {
      await expect(guide).toContainText(`step ${i + 1} of 6`);
      await page.getByRole('button', { name }).click();
    }
    await expect(guide).toContainText('The Black Willow is safe');
    await guide.getByRole('button', { name: "Play today's patch" }).click();
    await expect(page.getByText('Turn 1 of 16')).toBeVisible();
    await page.reload();
    await expect(page.getByText('Turn 1 of 16')).toBeVisible();
  });

  test('the deer in the first game can be answered with a fence too', async ({ page }) => {
    await page.goto('/#/play/today');
    for (const name of [/^Add Common Cattail for/, /^Add Muskrat for/, 'End turn', /^Add American Mink for/, 'End turn']) {
      await page.getByRole('button', { name }).click();
    }
    await page.getByRole('region', { name: 'Your patch' }).getByRole('button', { name: 'Black Willow' }).click();
    await page.getByRole('button', { name: /^Fence it/ }).click();
    await expect(page.getByRole('region', { name: 'Guided game' })).toContainText('A fence lasts all game');
  });

  test('the menu offers the campaign and Skirmish to someone new', async ({ page }) => {
    await page.goto('/#/play');
    await expect(page.getByRole('region', { name: 'Campaign' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Skirmish' })).toBeVisible();
    await page.getByRole('link', { name: /Today's patch/ }).click();
    await expect(page.getByRole('region', { name: 'Guided game' })).toContainText('Skirmish: your first patch');
  });

  test('it can be skipped, and opened again from the rules', async ({ page }) => {
    await page.goto('/#/play/today');
    await page.getByRole('button', { name: 'Skip' }).click();
    await expect(page.getByText('Turn 1 of 16')).toBeVisible();
    await page.getByRole('link', { name: 'How to play' }).click();
    await page.getByRole('link', { name: 'Play the guided game' }).click();
    await expect(page.getByRole('region', { name: 'Guided game' })).toBeVisible();
    await page.getByRole('button', { name: 'Skip' }).click();
    await expect(page.getByText('Turn 1 of 16')).toBeVisible();
  });
});

test.describe('for someone who has played before', () => {
test.beforeEach(({ page }) => page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}')));

test('a daily save that cannot replay is kept until restart is confirmed', async ({ page }) => {
  const key = 'living-patch-game-progress-v14';
  await blockExternalImages(page);
  await page.goto('/#/play/today');
  await expect(page.getByRole('button', { name: /^Wait:/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'End turn' }).click();
  await page.reload();
  await expect(page.getByText('Turn 2 of 16')).toBeVisible();
  const original = await page.evaluate(key => {
    const saved = JSON.parse(localStorage.getItem(key)!);
    const seed = Object.keys(saved.moves)[0];
    saved.moves[seed].push({ type: 'add', id: 'not-in-the-deal' });
    const text = JSON.stringify(saved);
    localStorage.setItem(key, text);
    return text;
  }, key);
  await page.reload();
  await expect(page.getByText('This saved game can’t be replayed.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'End turn' })).toHaveCount(0);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(original);
  await page.reload();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(original);
  await page.getByRole('button', { name: 'Keep a copy and start over' }).click();
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(`${key}-recovery-1`), key)).toBe(original);
});

test('opening a broken practice patch does not rewrite it while selecting its seed', async ({ page }) => {
  const key = 'living-patch-game-progress-v14';
  await page.goto('/#/play/practice');
  await page.getByRole('button', { name: 'End turn' }).click();
  const original = await page.evaluate(key => {
    const saved = JSON.parse(localStorage.getItem(key)!);
    const seed = Object.keys(saved.moves)[0];
    saved.moves[seed].push({ type: 'add', id: 'not-in-the-deal' });
    const text = JSON.stringify(saved, null, 2);
    localStorage.setItem(key, text);
    return text;
  }, key);
  await page.reload();
  await expect(page.getByText('This saved game can’t be replayed.')).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(original);
});

for (const [mode, path, slot] of [
  ['long', '/#/play/long/beaver_pond', 'beaver_pond'],
  ['world', '/#/play/world/northeast_pa/beaver_pond', 'beaver_pond/wild'],
] as const) {
  test(`an old ${mode} save survives startup and requires confirmation`, async ({ page }) => {
    const key = 'living-patch-game-long-v1';
    const original = JSON.stringify({ [slot]: { game: { seed: 'long-old', rules: 23, moves: [{ type: 'end' }] }, best: 4 } });
    await page.addInitScript(({ key, original }) => {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, original);
    }, { key, original });
    await page.goto(path);
    await expect(page.getByText('This saved game can’t be replayed.')).toBeVisible();
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(original);
    await page.reload();
    await expect(page.getByText('This saved game can’t be replayed.')).toBeVisible();
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(original);
    await page.getByRole('button', { name: 'Keep a copy and start over' }).click();
    await expect(page.getByRole('button', { name: 'End turn' })).toBeVisible();
    expect(await page.evaluate(key => localStorage.getItem(`${key}-recovery-1`), key)).toBe(original);
  });

  test(`${mode} saves resume when valid and preserve failed replays`, async ({ page }) => {
    const key = 'living-patch-game-long-v1';
    await page.goto('/#/');
    await page.evaluate(({ key, slot }) => {
      localStorage.setItem('living-patch-game-world-v1', JSON.stringify({ freshStart: true }));
      localStorage.setItem(key, JSON.stringify({ [slot]: { game: { seed: 'long-recovery', rules: 24, moves: [{ type: 'end' }] } } }));
    }, { key, slot });
    await page.goto(path);
    await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
    const original = await page.evaluate(({ key, slot }) => {
      const saved = JSON.parse(localStorage.getItem(key)!);
      saved[slot].game.moves.push({ type: 'add', id: 'not-in-the-deal' });
      const text = JSON.stringify(saved);
      localStorage.setItem(key, text);
      return text;
    }, { key, slot });
    await page.reload();
    await expect(page.getByText('This saved game can’t be replayed.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'New game' })).toHaveCount(0);
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(original);
    await page.getByRole('button', { name: 'Keep a copy and start over' }).click();
    await expect(page.getByRole('button', { name: 'End turn' })).toBeVisible();
    expect(await page.evaluate(key => localStorage.getItem(`${key}-recovery-1`), key)).toBe(original);
  });

  test(`${mode} resumes a rules 24 game after an additional turn`, async ({ page }) => {
    await page.route('**/*', route => {
      const request = route.request();
      if (request.resourceType() === 'image' && !['localhost', '127.0.0.1'].includes(new URL(request.url()).hostname)) {
        return route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg"/>' });
      }
      return route.continue();
    });
    const key = 'living-patch-game-long-v1';
    await page.goto('/#/');
    const original = await page.evaluate(({ key, slot }) => {
      localStorage.setItem('living-patch-game-world-v1', JSON.stringify({ freshStart: true }));
      const saved = JSON.stringify({ [slot]: { game: { seed: 'long-recovery', rules: 24, moves: [{ type: 'end' }] } } });
      localStorage.setItem(key, saved);
      return saved;
    }, { key, slot });
    await page.goto(path);
    await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(original);
    await page.getByRole('button', { name: 'End turn' }).click();
    const saved = await page.evaluate(key => localStorage.getItem(key), key);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(saved);
    expect(JSON.parse(saved!)[slot].game).toMatchObject({ rules: 24, seed: 'long-recovery', moves: [{ type: 'end' }, { type: 'end' }] });
  });
}

test('every move can be taken back and made again', async ({ page }) => {
  await page.goto('/#/play/today');
  const patch = page.getByRole('region', { name: 'Your patch' }).getByRole('button');
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();
  const before = await patch.count();
  await page.getByRole('button', { name: /^Add .* effort$/ }).first().click();
  await expect(patch).toHaveCount(before + 1);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();
  await expect(patch).toHaveCount(before);
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
  await page.getByRole('button', { name: 'Redo' }).click();
  await expect(patch).toHaveCount(before + 1);
  await page.getByRole('button', { name: 'End turn' }).click();
  await page.getByRole('button', { name: 'End turn' }).click();
  await expect(page.getByText('Turn 3 of 16')).toBeVisible();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Undo' }).click();
  await expect(patch).toHaveCount(before);
  await page.reload();
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();
});

test('move controls keep their order and keyboard behavior on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/#/play/today');
  await page.getByRole('button', { name: 'End turn' }).click();
  const controls = page.getByRole('group', { name: 'Moves' });
  await expect(controls.getByRole('button')).toHaveText(['↶ Undo', '↷ Redo', '▶ Watch replay']);
  const undo = controls.getByRole('button', { name: 'Undo' });
  const redo = controls.getByRole('button', { name: 'Redo' });
  await expect(redo).toBeDisabled();
  await undo.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Move taken back.')).toBeVisible();
  await expect(undo).toBeDisabled();
  await page.keyboard.press('Tab');
  await expect(redo).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Turn 2 of 16')).toBeVisible();
  await expect(redo).toBeDisabled();
});

test('a game can be watched again, and played on from any move', async ({ page }) => {
  await page.goto('/#/play/today');
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'End turn' }).click();
  await page.getByRole('button', { name: 'Watch replay' }).click();
  const replay = page.getByRole('region', { name: 'Replay' });
  await expect(page.getByRole('region', { name: 'Choose one' })).toBeHidden();
  // It plays by itself to the end
  await expect(replay.getByText('3 of 3 moves')).toBeVisible();
  await replay.getByRole('button', { name: 'Back to my game' }).click();
  await expect(page.getByText('Turn 4 of 16')).toBeVisible();

  await page.getByRole('button', { name: 'Watch replay' }).click();
  await replay.getByRole('button', { name: 'Pause' }).click();
  await replay.getByRole('slider', { name: 'Move' }).fill('1');
  await replay.getByRole('button', { name: 'Play on from here' }).click();
  await expect(page.getByText('Turn 2 of 16')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Choose one' })).toBeVisible();
});

test('several things can be done in a turn, and each says what it did', async ({ page }) => {
  await page.goto('/#/play/today');
  const move = page.getByRole('region', { name: 'Last move' });
  await expect(move).toBeHidden();
  const add = page.getByRole('button', { name: /^Add .* effort$/ }).first();
  const [, name, cost] = (await add.getAttribute('aria-label'))!.match(/^Add (.*) for (\d+) effort/)!;
  await add.click();
  await expect(move.getByText(`Turn 1: Added ${name}`)).toBeVisible();
  if (Number(cost) < 5) {
    await page.getByRole('button', { name: /^Swap all cards/ }).click();
    await expect(move.getByText('Turn 1: Swapped all cards')).toBeVisible();
  }
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();
  await page.getByRole('button', { name: 'End turn' }).click();
  await expect(move.getByRole('listitem').first()).toBeVisible();
  await move.getByText('Everything that happened').click();
  await expect(move.getByText('You gained 4 effort')).toBeVisible();
  await expect(page.getByText('Turn 2 of 16')).toBeVisible();

  await page.getByText(/^Game log: every turn/).click();
  for (const [button, text] of [['Copy full details', /Replay code: /], ['Copy short code', /Short code: pennypack\/day\//], ['Copy log', /^Build a Patch \d{4}/]] as const) {
    await page.getByRole('button', { name: button }).click();
    await expect(page.getByText('Copied. Paste it anywhere.')).toBeVisible();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toMatch(text);
  }
  await expect(page.getByRole('rowheader', { name: 'Food chains' })).toBeVisible();
  await page.reload();
  await expect(move.getByText('Turn 1: End of the turn')).toBeVisible();
});

test('the land can be looked after', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-03-01T12:00:00'));
  // An ordinary patch already opened before the goal rotation started.
  await page.addInitScript(() => localStorage.setItem('living-patch-game-progress-v14', JSON.stringify({
    day: '2027-03-01', seed: '2027-03-01', moves: { '2027-03-01': [] },
  })));
  await page.goto('/#/play/today');
  const land = page.getByRole('region', { name: 'Look after the land' });
  await expect(land.getByText('2 deer')).toBeVisible();
  await land.getByRole('button', { name: /^Reduce herd for 3 effort/ }).click();
  await expect(page.getByRole('region', { name: 'Last move' })).toContainText('0 deer left, too few to do harm');

  const endTurn = page.getByRole('button', { name: 'End turn' });
  const pull = land.getByRole('button', { name: /^Pull out for 2 effort/ });
  for (let turn = 1; turn <= 5 && await pull.count() === 0; turn++) {
    await endTurn.click();
    await expect(page.getByText(`Turn ${turn + 1} of 16`)).toBeVisible();
  }
  await pull.click();
  await expect(page.getByRole('region', { name: 'Last move' })).toContainText('is out');

  await land.getByRole('button', { name: /^Invite for 6 effort/ }).click();
  await expect(land.getByText('1 volunteer group')).toBeVisible();

  // Some plant in the patch is one that deer eat
  const plants = page.getByRole('region', { name: 'Your patch' }).getByRole('button');
  const fence = page.getByRole('button', { name: /^Fence it/ });
  for (let i = 0; i < await plants.count() && await fence.count() === 0; i++) await plants.nth(i).click();
  await fence.click();
  await expect(page.getByText(/^Deer can't reach .* any more$/).first()).toBeVisible();
});

test('a daily goal survives a reload and fits a phone', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-02T12:00:00'));
  await blockExternalImages(page);
  await page.goto('/#/play/today');
  const goal = page.getByText(/Daily goal · At most 2 deer/);
  for (const height of [740, 640]) {
    await page.setViewportSize({ width: 360, height });
    await expect(goal).toBeVisible();
    await goal.evaluate(el => el.scrollIntoView({ block: 'center' }));
    await expect(goal).toBeInViewport();
    if (process.env.GOAL_PICTURES) await page.screenshot({ path: `../docs/screenshots/task-127-goal-360x${height}.png` });
  }
  await page.getByRole('button', { name: 'End turn' }).click();
  await page.reload();
  await expect(page.getByText('Turn 2 of 16')).toBeVisible();
  await expect(goal).toBeVisible();
});

test('the wish of the day says what to do and how it is going', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-01T12:00:00'));
  await page.goto('/#/play/today');
  await expect(page.getByText(/^Wish: /)).toBeVisible();
  await expect(page.getByText(/\+10 at the end/)).toBeVisible();
});

test('a quiet icon opens what is real behind the game, with sources', async ({ page }) => {
  await page.goto('/#/play/today');
  await page.getByRole('button', { name: 'Learn more: Why deer matter' }).click();
  const sheet = page.getByRole('dialog', { name: 'Why deer matter' });
  await expect(sheet.getByText('In real life')).toBeVisible();
  await expect(sheet.getByRole('link', { name: 'Pennypack Trust story map' })).toBeVisible();
  await sheet.getByRole('button', { name: 'Back to the game' }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();

  await page.getByRole('link', { name: 'How to play' }).click();
  await page.getByRole('button', { name: 'Keystones and pillars' }).click();
  await expect(page.getByRole('dialog', { name: 'Keystones and pillars' })).toBeVisible();
});

test('points are shown after a move, not before', async ({ page }) => {
  await page.goto('/#/play/today');
  await expect(page.getByRole('region', { name: 'Choose one' })).not.toContainText('point');
});

test('a whole game can be played, and the best score is kept', async ({ page }) => {
  await page.goto('/#/species');
  await page.getByRole('link', { name: 'Play', exact: true }).click();
  await page.getByRole('link', { name: /^Today's patch/ }).click();
  await expect(page.getByRole('heading', { name: "Today's patch" })).toBeVisible();

  for (let turn = 1; turn <= 16; turn++) {
    await expect(page.getByText(`Turn ${turn} of 16`)).toBeVisible();
    const add = page.getByRole('button', { name: /^Add .* effort$/ });
    if (await add.count() > 0) await add.first().click();
    await page.getByRole('button', { name: 'End turn' }).click();
  }

  const result = page.getByRole('region', { name: 'Result' });
  const best = (await result.getByText(/Your best for this patch/).textContent())!.match(/patch: (\d+)/)![1];
  await expect(result.getByRole('img', { name: /of 3 stars/ })).toBeVisible();
  await expect(result.getByText('Next time:')).toBeVisible();
  await expect(result.getByText(/points were possible here/)).toBeVisible();
  await result.getByText('Game log: every turn').click();
  await expect(result.getByText('Turn 16', { exact: true })).toBeVisible();
  await result.getByRole('button', { name: 'Copy result' }).click();
  await expect(result.getByRole('status')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('region', { name: 'Result' })).toContainText(`best for this patch: ${best}`);
  await page.getByRole('button', { name: 'Try this patch again' }).click();
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();
  await expect(page.getByText(`best ${best}`)).toBeVisible();
});

test('a refresh keeps the game in progress, in practice too', async ({ page }) => {
  await page.goto('/#/play/today');
  const endTurn = page.getByRole('button', { name: 'End turn' });
  await endTurn.click();
  await endTurn.click();
  await page.reload();
  await expect(page.getByText('Turn 3 of 16')).toBeVisible();

  await page.getByRole('link', { name: 'Practice on a random patch' }).click();
  await endTurn.click();
  await page.reload();
  await expect(page.getByText('This is a practice patch.')).toBeVisible();
  await expect(page.getByText('Turn 2 of 16')).toBeVisible();
  await page.getByRole('link', { name: "Back to today's patch" }).click();
  await expect(page.getByText('Turn 3 of 16')).toBeVisible();
});

test('a page explains the goal, the ways to play and the rules', async ({ page }) => {
  await blockExternalImages(page);
  await page.goto('/#/play/today');
  await page.getByRole('link', { name: 'How to play' }).click();
  await expect(page.getByRole('region', { name: 'Game modes' })).toContainText('Turns advance one at a time when you choose End turn.');
  for (const title of ['The goal', 'Ways to play', 'Slower pace', 'Bring the creek back', 'A turn', 'How the land lives', 'Trouble and answers', 'Points']) {
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  }
  await page.getByRole('button', { name: 'Points', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Points', exact: true })).toBeInViewport();
  await page.getByRole('link', { name: 'Back to your patch' }).click();
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();
});

test('how to play puts the modes before optional trial details on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/#/play/how');
  const modes = page.getByRole('region', { name: 'Game modes' });
  await expect(modes).toContainText('Finish both creeks, then choose the meadow or fishing pond first.');
  const links = modes.getByRole('link');
  await expect(links).toHaveText(['Campaign', 'Skirmish', 'Archive']);
  await expect(links.nth(0)).toHaveAttribute('href', '#/play/story-map');
  await expect(links.nth(1)).toHaveAttribute('href', '#/play');
  await expect(links.nth(2)).toHaveAttribute('href', '#/play/world');
  const details = page.locator('details').filter({ hasText: 'Optional: details of the campaign and the experiments' });
  expect(await modes.evaluate((node, selector) => !!(node.compareDocumentPosition(document.querySelector(selector)!) & Node.DOCUMENT_POSITION_FOLLOWING), 'details')).toBe(true);
  await expect(details).not.toHaveAttribute('open', '');
  await expect(page.getByText('In the optional Valley without us trial')).toBeHidden();
  await details.locator('summary').click();
  await expect(page.getByText('In the optional Valley without us trial')).toBeVisible();
  await expect(page.getByText('On the Pennsylvania map, choose Oyster reef')).toBeVisible();
  await expect(modes.getByRole('link', { name: 'Archive' })).toBeVisible();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the score and the choices stay on screen, and a choice shows its links', async ({ page }) => {
    await page.goto('/#/play/today');
    const add = page.getByRole('button', { name: /^Add .* effort$/ }).first();
    const name = (await add.getAttribute('aria-label'))!.match(/^Add (.*) for/)![1];
    await expect(page.getByText('Turn 1 of 16')).toBeInViewport();
    await expect(add).toBeInViewport();
    await add.click();
    await expect(page.getByText(`Turn 1: Added ${name}`).first()).toBeInViewport();
    await expect(page.getByText('Turn 1 of 16')).toBeInViewport();

    const added = page.getByRole('region', { name: 'Your patch' }).getByRole('button', { name });
    await expect(added).toBeVisible();
    await added.click();
    await expect(added).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});

test('a species can be read about before adding it, for free', async ({ page }) => {
  await page.goto('/#/play/today');
  const card = page.getByRole('region', { name: 'Choose one' }).getByRole('listitem').filter({ has: page.getByRole('button', { name: /^Add / }) }).first();
  const name = (await card.getByRole('button', { name: /^Add / }).getAttribute('aria-label'))!.match(/^Add (.*) for/)![1];

  await card.getByText('Read more').click();
  const sheet = page.getByRole('dialog', { name: `About ${name}` });
  await expect(sheet.getByRole('heading', { name })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();

  await card.getByText('Read more').click();
  await sheet.getByRole('button', { name: /^Add to patch/ }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole('region', { name: 'Your patch' }).getByRole('button', { name })).toBeVisible();
});
});

test('the long game has no last turn, and is kept apart from the daily patch', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/long');
  const goals = page.getByRole('region', { name: 'Goals of this chapter' });
  await expect(goals.getByRole('listitem')).toHaveCount(3);
  await expect(goals.getByText('Chapter 1: Take root')).toBeVisible();
  for (let i = 0; i < 18; i++) await page.getByRole('button', { name: 'End turn' }).click();
  await expect(page.getByText('Turn 19', { exact: false }).first()).toBeVisible();
  await page.reload();
  await expect(page.getByText('Turn 19', { exact: false }).first()).toBeVisible();
  await page.getByRole('button', { name: 'New game' }).click();
  await page.getByRole('button', { name: 'Keep playing' }).click();
  await expect(page.getByText('Turn 19', { exact: false }).first()).toBeVisible();
  await page.getByRole('button', { name: 'New game' }).click();
  const seedNow = () => page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-long-v1')!).pennypack.game.seed as string);
  const seed = await seedNow();
  await page.getByRole('button', { name: /Restart this patch/ }).click();
  await expect(page.getByText('Turn 19', { exact: false })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Watch replay' })).toHaveCount(0);
  expect(await seedNow()).toBe(seed);
  await page.getByRole('button', { name: 'New game' }).click();
  await page.getByRole('button', { name: /New patch/ }).click();
  await expect.poll(seedNow).not.toBe(seed);
  await page.getByRole('link', { name: 'Play', exact: true }).first().click();
  await page.getByRole('link', { name: /^Today's patch/ }).click();
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();
});

test('the pond goal and its progress fit on a narrow phone', async ({ page }) => {
  const pack: LoadedPack = JSON.parse(readFileSync(new URL('../public/packs/0-base.json', import.meta.url), 'utf8'));
  const { species, symbiosis, decks } = buildIndexes([pack]);
  const deck = decks.find(d => d.id === 'beaver_pond')!;
  const seed = 'long-w1';
  const board = longGameIn(deck, species, symbiosis, seed)!;
  const random = seededRandom('beaver_pond/1');
  const moves: Move[] = [];
  let state = startGame(board);
  while (state.long!.chapter < 3 && state.turn < 90) {
    for (let move = choose(board, state, 'care', random); move.type !== 'end'; move = choose(board, state, 'care', random)) {
      moves.push(move);
      state = play(board, state, move);
    }
    moves.push(end);
    state = play(board, state, end);
    if (isOver(state)) {
      const move: Move = { type: 'goOn' };
      moves.push(move);
      state = play(board, state, move);
    }
  }
  expect(state.long!.chapter).toBe(3);
  await page.setViewportSize({ width: 360, height: 844 });
  await page.addInitScript(({ seed, moves, rules }) => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-game-place', '{"id":"beaver_pond"}');
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify({ beaver_pond: { game: { seed, rules, moves } } }));
  }, { seed, moves, rules: board.rules });
  await page.goto('/#/play/long');
  const goals = page.getByRole('region', { name: 'Goals of this chapter' });
  const goal = goals.getByRole('listitem').filter({ hasText: 'Keep the pond and 4 kinds that need water' });
  await expect(goal).toBeVisible();
  const [container, label, progress] = await Promise.all([
    goal.boundingBox(), goal.locator('span').nth(1).boundingBox(), goal.locator('span').nth(2).boundingBox(),
  ]);
  expect(container).not.toBeNull();
  expect(label).not.toBeNull();
  expect(progress).not.toBeNull();
  expect(label!.width).toBeGreaterThan(100);
  expect(label!.x + label!.width).toBeLessThanOrEqual(progress!.x);
  expect(progress!.x + progress!.width).toBeLessThanOrEqual(container!.x + container!.width);
});

test('a new broken-dam start describes the new goal', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-game-place', '{"id":"beaver_pond"}');
  });
  await page.goto('/#/play/long');
  await page.getByRole('button', { name: 'New game' }).click();
  await page.getByRole('radio', { name: 'After the dam broke' }).check();
  await expect(page.getByText('Bring back the beavers and the water.')).toBeVisible();
});

test('cards spell out their links, with the rest behind a button', async ({ page }) => {
  await page.goto('/#/play/today');
  await page.getByRole('button', { name: 'Skip' }).click();
  const hand = page.getByRole('region', { name: 'Choose one' });
  const more = hand.getByRole('button', { name: /^Show \d+ more links? of/ });
  // Links come with a fuller patch, so play until a card has several
  for (let turn = 0; turn < 10 && (await more.count()) === 0; turn++) {
    const add = hand.getByRole('button', { name: /^Add .* for \d+ effort/ });
    while ((await add.count()) > 0) await add.first().click();
    await hand.getByRole('button', { name: 'End turn' }).click();
  }
  const card = hand.getByRole('listitem').filter({ has: page.getByRole('button', { name: /^Show \d+ more links? of/ }) }).first();
  const links = card.getByRole('listitem');
  await expect(links).toHaveCount(1);
  // Once opened, the button says something else, so hold on to the card itself
  const opened = hand.locator('ul > li').filter({ has: page.getByRole('button', { name: /^Show fewer links of/ }) }).first();
  await card.getByRole('button', { name: /^Show \d+ more/ }).click();
  expect(await opened.getByRole('listitem').count()).toBeGreaterThan(1);
});

test('a score line can be shown alone in the patch', async ({ page }) => {
  await page.goto('/#/play/today');
  await page.getByRole('button', { name: 'Skip' }).click();
  const chain = page.getByRole('region', { name: 'Last move' }).getByRole('button', { name: /Food chain/ }).first();
  for (let i = 0; i < 40 && (await chain.count()) === 0; i++) {
    const add = page.getByRole('button', { name: /^Add .* for \d+ effort/ });
    await ((await add.count()) > 0 ? add.first() : page.getByRole('button', { name: 'End turn' })).click();
  }
  await expect(page.getByRole('region', { name: 'Your patch' })).toContainText('just earned');
  await chain.click();
  await expect(chain).toHaveAttribute('aria-pressed', 'true');
});

test('the patch can be seen in four ways', async ({ page }) => {
  await page.goto('/#/play/today');
  await page.getByRole('button', { name: 'Skip' }).click();
  const tabs = page.getByRole('group', { name: 'How to see your patch' });
  await page.getByRole('button', { name: /^Add .* for \d+ effort/ }).first().click();
  for (const [tab, region] of [['Land', 'Your patch as a landscape'], ['Graphs', 'Graphs of your patch'], ['Story', 'Story of your patch'], ['Web', 'Your patch']]) {
    await tabs.getByRole('button', { name: tab }).click();
    await expect(page.getByRole('region', { name: region, exact: true })).toBeVisible();
  }
});

test('animals come by themselves, in the third way to play', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  // Every place can be played, without opening it first
  await page.addInitScript(() => localStorage.setItem('living-patch-preferences', '{"allPlaces":true}'));
  await page.goto('/#/play/world/northeast_pa/pennypack');
  const nearby = page.getByRole('region', { name: 'Nearby' });
  await expect(nearby.getByRole('listitem')).toHaveCount(4);
  await nearby.getByRole('button').first().click();
  await expect(page.getByRole('dialog').getByRole('list', { name: 'Steps' }).getByRole('listitem')).toHaveCount(3);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'End turn' }).click();
  await expect(page.getByText('Turn 2', { exact: false }).first()).toBeVisible();
  await page.reload();
  await expect(page.getByText('Turn 2', { exact: false }).first()).toBeVisible();
  await expect(nearby).toBeVisible();
});

test('a grown patch shows which animals are here and which breed', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(game => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-game-long-v1', game);
  }, JSON.stringify(helper));
  await page.goto('/#/play/world/northeast_pa/pennypack');
  const settling = page.getByRole('region', { name: 'Settling in' });
  await expect(settling.getByText('breeding')).toBeVisible();
  const first = settling.getByRole('list', { name: 'Here, no young' }).getByRole('button').first();
  // Scrolling only just into view can leave it under a fixed bar
  await first.evaluate(button => window.scrollBy(0, button.getBoundingClientRect().top - 150));
  await first.click();
  await expect(page.getByRole('dialog').getByRole('list', { name: 'Steps' })).toContainText('Raising young');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('a wish explains itself when tapped', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('#/play/long');
  const wish = page.getByRole('button', { name: /Wish: / });
  // The deal is random, and tall cards can leave it under a fixed bar
  await wish.evaluate(button => window.scrollBy(0, button.getBoundingClientRect().top - 150));
  await wish.click();
  await expect(page.getByText(/Wishes are extra goals/)).toBeVisible();
});

test('the marsh can be chosen as a place', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('#/play/today');
  await page.getByRole('combobox').first().selectOption('tinicum');
  await expect(page.getByText(/in Philadelphia · \d+ species/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'End turn' })).toBeVisible();
});

test('a place can be picked on the map, and the meadow is mown', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  // Every place can be played, without opening it first
  await page.addInitScript(() => localStorage.setItem('living-patch-preferences', '{"allPlaces":true}'));
  await page.goto('#/play');
  await page.getByRole('link', { name: /^Map of/ }).first().click();
  await page.getByRole('button', { name: /^Meadow/ }).click();
  await expect(page).toHaveURL(/#\/play\/world\/northeast_pa\/meadow$/);
  const land = page.getByRole('region', { name: 'Look after the land' });
  await expect(land.getByText('Open meadow')).toBeVisible();
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'End turn' }).click();
  await expect(land.getByText('Meadow with shrubs')).toBeVisible();
  const mow = land.getByRole('button', { name: /Mow a third/ });
  // The deal is random, and tall cards can leave the button under a fixed bar
  // Just under the score bar, above the cards
  await mow.evaluate(button => window.scrollBy(0, button.getBoundingClientRect().top - 150));
  await mow.click();
  await expect(land.getByText('Open meadow')).toBeVisible();
});

test('the way back to the game stays in view on the rules page', async ({ page }) => {
  await page.goto('#/play/how');
  const back = page.getByRole('link', { name: 'Back to your patch' });
  await expect(back).toBeInViewport();
  await page.getByRole('region', { name: 'Trouble and answers' }).scrollIntoViewIfNeeded();
  await expect(back).toBeInViewport();
});

test('what is still in the pile can be looked at from the cards', async ({ page }) => {
  const pack: LoadedPack = JSON.parse(readFileSync(new URL('../public/packs/0-base.json', import.meta.url), 'utf8'));
  const { species, symbiosis, decks } = buildIndexes([pack]);
  const seed = 'long-w1';
  const board = longGameIn(decks.find(d => d.id === 'pennypack')!, species, symbiosis, seed)!;
  const state = startGame(board);
  const ahead = couldCome(board, state);
  const withHelper = ahead.close.find(entry => entry.needs.some(need => need.some(id => state.row.includes(id))))!;
  const helper = withHelper.needs.flat().find(id => state.row.includes(id))!;
  expect(ahead.far.length).toBeGreaterThan(0);
  await page.setViewportSize({ width: 360, height: 740 });
  await blockExternalImages(page);
  await page.addInitScript(({ seed, rules }) => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-game-place', '{"id":"pennypack"}');
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify({ pennypack: { game: { seed, rules, moves: [] } } }));
  }, { seed, rules: board.rules });
  await page.goto('#/play/long');
  await page.getByRole('button', { name: /What could come/ }).click();
  const panel = page.getByRole('region', { name: 'What could come' });
  const close = panel.getByRole('heading', { name: 'One step away' }).locator('+ ul');
  const far = panel.getByRole('heading', { name: 'Further off' }).locator('+ ul');
  await expect(close.getByRole('listitem')).toHaveCount(ahead.close.length);
  await expect(far.getByRole('listitem')).toHaveCount(ahead.far.length);
  const kinds = ahead.far.map(id => {
    const form = board.speciesById.get(id)!.form;
    return (FORMS as Record<string, { group: string }>)[form]?.group ?? form;
  }).sort((a, b) => a.localeCompare(b));
  await expect(far.getByRole('listitem')).toHaveText(kinds.map(kind => `${formIcon(kind)} ${formLabel(kind)}`));
  await expect(panel).toContainText(`${ahead.ready} more could be added now`);
  await expect(panel.locator('img, a')).toHaveCount(0);
  await expect(far.getByRole('button')).toHaveCount(0);
  for (const id of [...ahead.close.map(entry => entry.id), ...ahead.far]) {
    await expect(panel).not.toContainText(nameOf(board, id));
  }
  const hint = close.getByRole('button').filter({ hasText: nameOf(board, helper) }).first();
  await expect(hint).toContainText('add ');
  await hint.click();
  await expect(hint).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Helps a waiting species').first()).toBeVisible();
  await expect(page.getByText('Marked on your cards.')).toBeVisible();
  await hint.click();
  await expect(page.getByText('Helps a waiting species')).toHaveCount(0);
});

test('the menu shows campaign, skirmish and the archive, and keeps the way back', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  // Every place can be played, without opening it first
  await page.addInitScript(() => localStorage.setItem('living-patch-preferences', '{"allPlaces":true}'));
  await page.goto('/#/play');
  await expect(page.getByRole('link', { name: /^Go on/ })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Campaign' }).getByRole('link', { name: /^Story campaign/ })).toHaveAttribute('href', '#/play/story-map');
  const skirmish = page.getByRole('region', { name: 'Skirmish' });
  await expect(skirmish.getByRole('link', { name: /^Today's patch/ })).toHaveAttribute('href', '#/play/today');
  await expect(skirmish.getByRole('link', { name: /^Long game/ })).toHaveAttribute('href', '#/play/long');
  await expect(skirmish.getByRole('link', { name: /^Practice/ })).toHaveAttribute('href', '#/play/practice');
  const archive = page.getByRole('region', { name: 'Archive' });
  await expect(archive).toContainText('no longer developed');
  await expect(archive).toContainText(/0 of \d+ places started/);
  await expect(archive.getByRole('link', { name: /^World overview/ })).toHaveAttribute('href', '#/play/world');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  // The old address of the map still works
  await page.goto('/#/play/map');
  await page.getByRole('button', { name: /^Lower Pennypack/ }).click();
  await expect(page.getByRole('heading', { name: 'Lower Pennypack', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'End turn' }).click();
  const up = page.getByRole('navigation', { name: 'Where you are' });
  await up.getByRole('link', { name: 'Eastern Pennsylvania' }).click();
  await expect(page.getByRole('heading', { name: 'Map of places' })).toBeVisible();
  await up.getByRole('link', { name: 'Play' }).click();
  await expect(page.getByRole('region', { name: 'Archive' })).toContainText(/1 of \d+ places started/);
  await page.getByRole('link', { name: /^Today's patch/ }).click();
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();
  await up.getByRole('link', { name: 'Play' }).click();
  await page.getByRole('link', { name: 'Go on: Lower Pennypack, turn 2' }).click();
  await expect(page).toHaveURL(/#\/play\/world\/northeast_pa\/pennypack$/);
});

test('skirmish and archive choices open their existing addresses on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  for (const [name, path] of [
    [/^Today's patch/, /#\/play\/today$/],
    [/^Long game/, /#\/play\/long$/],
    [/^Practice/, /#\/play\/practice$/],
    [/^World overview/, /#\/play\/world$/],
  ] as const) {
    await page.goto('/#/play');
    await page.getByRole('link', { name }).click();
    await expect(page).toHaveURL(path);
  }
});

test('a flood distinguishes fresh and established plants on a phone', async ({ page }) => {
  await blockExternalImages(page);
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-game-place', '{"id":"pennypack"}');
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify({ pennypack: { game: {
      seed: 'long-w1~flood', rules: 38, moves: [{ type: 'add', id: 'plant_goldenrod' }],
    } } }));
  });
  await page.goto('#/play/long');
  const forecast = page.getByText(/If flooded now/);
  for (const height of [740, 640]) {
    await page.setViewportSize({ width: 360, height });
    await expect(forecast).toContainText(/Thinned: .*Lost: .*goldenrod/i);
    await forecast.evaluate(el => el.scrollIntoView({ block: 'center' }));
    await expect(forecast).toBeInViewport();
    expect(await forecast.evaluate(el => el.scrollHeight <= el.clientHeight)).toBe(true);
    if (process.env.FLOOD_PICTURES) await page.screenshot({ path: `../docs/screenshots/task-200-flood-360x${height}.png` });
  }
});
