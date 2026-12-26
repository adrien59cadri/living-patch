import { test, expect } from './fixtures';

test.describe('for someone new', () => {
  test('the first game teaches the rules by playing, then opens the real one', async ({ page }) => {
    await page.goto('/#/play');
    const guide = page.getByRole('region', { name: 'Guided game' });
    const steps = [/^Add Common Cattail for/, 'End turn', 'End turn', /^Add Muskrat for/, /^Add American Mink for/, /^Reduce herd for/];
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
    await page.goto('/#/play');
    for (const name of [/^Add Common Cattail for/, 'End turn', 'End turn', /^Add Muskrat for/, /^Add American Mink for/]) {
      await page.getByRole('button', { name }).click();
    }
    await page.getByRole('region', { name: 'Your patch' }).getByRole('button', { name: 'Black Willow' }).click();
    await page.getByRole('button', { name: /^Fence it/ }).click();
    await expect(page.getByRole('region', { name: 'Guided game' })).toContainText('A fence lasts all game');
  });

  test('it can be skipped, and opened again from the rules', async ({ page }) => {
    await page.goto('/#/play');
    await page.getByRole('button', { name: 'Skip' }).click();
    await expect(page.getByText('Turn 1 of 16')).toBeVisible();
    await page.getByText('How to play').click();
    await page.getByRole('button', { name: 'Play the guided game' }).click();
    await expect(page.getByRole('region', { name: 'Guided game' })).toBeVisible();
  });
});

test.describe('for someone who has played before', () => {
test.beforeEach(({ page }) => page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}')));

test('the last move can be taken back, once', async ({ page }) => {
  await page.goto('/#/play');
  const patch = page.getByRole('region', { name: 'Your patch' }).getByRole('button');
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();
  const before = await patch.count();
  await page.getByRole('button', { name: /^Add .* effort$/ }).first().click();
  await expect(patch).toHaveCount(before + 1);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();
  await expect(patch).toHaveCount(before);
  await expect(page.getByRole('button', { name: 'Undo' })).toBeHidden();
  await page.reload();
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();
});

test('several things can be done in a turn, and each says what it did', async ({ page }) => {
  await page.goto('/#/play');
  const move = page.getByRole('region', { name: 'Last move' });
  await expect(move).toBeHidden();
  const add = page.getByRole('button', { name: /^Add .* effort$/ }).first();
  const [, name, cost] = (await add.getAttribute('aria-label'))!.match(/^Add (.*) for (\d+) effort/)!;
  await add.click();
  await expect(move.getByText(`Turn 1: Added ${name}`)).toBeVisible();
  if (Number(cost) < 5) {
    await page.getByRole('button', { name: /^New cards/ }).click();
    await expect(move.getByText('Turn 1: Took new cards')).toBeVisible();
  }
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();
  await page.getByRole('button', { name: 'End turn' }).click();
  await expect(move.getByText('You gained 4 effort')).toBeVisible();
  await expect(page.getByText('Turn 2 of 16')).toBeVisible();

  await page.getByText(/^Game log: every turn/).click();
  await page.getByRole('button', { name: 'Copy log' }).click();
  await expect(page.getByText(/Copied\. Paste it anywhere|Build a Patch \d{4}/)).toBeVisible();
  await expect(page.getByRole('rowheader', { name: 'Food chains' })).toBeVisible();
  await page.reload();
  await expect(move.getByText('Turn 1: End of the turn')).toBeVisible();
});

test('the land can be looked after', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-03-01T12:00:00'));
  await page.goto('/#/play');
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

test('the wish of the day says what to do and how it is going', async ({ page }) => {
  await page.goto('/#/play');
  await expect(page.getByText(/^Wish: /)).toBeVisible();
  await expect(page.getByText(/\+10 at the end/)).toBeVisible();
});

test('a quiet icon opens what is real behind the game, with sources', async ({ page }) => {
  await page.goto('/#/play');
  await page.getByRole('button', { name: 'Learn more: Why deer matter' }).click();
  const sheet = page.getByRole('dialog', { name: 'Why deer matter' });
  await expect(sheet.getByText('In real life')).toBeVisible();
  await expect(sheet.getByRole('link', { name: 'Pennypack Trust story map' })).toBeVisible();
  await sheet.getByRole('button', { name: 'Back to the game' }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();

  await page.getByText('How to play').click();
  await page.getByRole('button', { name: 'Keystones and pillars' }).click();
  await expect(page.getByRole('dialog', { name: 'Keystones and pillars' })).toBeVisible();
});

test('points are shown after a move, not before', async ({ page }) => {
  await page.goto('/#/play');
  await expect(page.getByRole('region', { name: 'Choose one' })).not.toContainText('point');
});

test('a whole game can be played, and the best score is kept', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Build a Patch' })).toBeVisible();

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
  await page.goto('/#/play');
  const endTurn = page.getByRole('button', { name: 'End turn' });
  await endTurn.click();
  await endTurn.click();
  await page.reload();
  await expect(page.getByText('Turn 3 of 16')).toBeVisible();

  await page.getByRole('button', { name: 'Practice on a random patch' }).click();
  await endTurn.click();
  await page.reload();
  await expect(page.getByText('This is a practice patch.')).toBeVisible();
  await expect(page.getByText('Turn 2 of 16')).toBeVisible();
  await page.getByRole('button', { name: "Back to today's patch" }).click();
  await expect(page.getByText('Turn 3 of 16')).toBeVisible();
});

test('the rules can be opened on the Play page', async ({ page }) => {
  await page.goto('/#/play');
  const rules = page.getByText('Look after the land', { exact: true });
  await expect(rules).toBeHidden();
  await page.getByText('How to play').click();
  await expect(rules).toBeVisible();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the score and the choices stay on screen, and a choice shows its links', async ({ page }) => {
    await page.goto('/#/play');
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
  await page.goto('/#/play');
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

test('a game can be shared as a code and watched step by step, undos included', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play');
  const add = page.getByRole('button', { name: /^Add .* effort$/ });
  await add.first().click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await add.first().click();
  // What was done outlives a refresh
  await page.reload();
  const endTurn = page.getByRole('button', { name: 'End turn' });
  for (let turn = 2; turn <= 16; turn++) {
    await endTurn.click();
    await expect(page.getByText(`Turn ${turn} of 16`)).toBeVisible();
  }
  await endTurn.click();
  const share = page.getByRole('region', { name: 'Share this game' });
  await share.getByRole('button', { name: 'Confusing' }).click();
  await share.getByRole('button', { name: 'Copy the game code' }).click();
  await expect(share.getByRole('status')).toContainText('Copied');
  const code = await page.evaluate(() => navigator.clipboard.readText());

  await page.getByText('Watch a shared game').click();
  await page.getByLabel('Paste its code').fill(code);
  await page.getByRole('button', { name: 'Watch it' }).click();
  const shared = page.getByRole('region', { name: 'Shared game' });
  await expect(shared.getByText('step 0 of 19')).toBeVisible();
  await expect(shared.getByText('Confusing')).toBeVisible();
  await shared.getByRole('button', { name: 'Next' }).click();
  await shared.getByRole('button', { name: 'Next' }).click();
  await expect(shared.getByText('Took the last move back.')).toBeVisible();
  await shared.getByLabel('Step').fill('19');
  await expect(shared.getByText('Finished', { exact: false })).toBeVisible();
  await shared.getByRole('button', { name: 'Back to my game' }).click();
  await expect(share).toBeVisible();
});

test('the warning before a turn ends says what goes and why', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play');
  const warning = page.getByText(/^If you end the turn now/);
  for (let turn = 2; turn <= 14 && await warning.count() === 0; turn++) {
    const add = page.getByRole('button', { name: /^Add .* effort$/ });
    if (await add.count() > 0) await add.first().click();
    if (await warning.count() > 0) break;
    await page.getByRole('button', { name: 'End turn' }).click();
    await expect(page.getByText(`Turn ${turn} of 16`)).toBeVisible();
  }
  await warning.click();
  await expect(page.getByText(/^(Deer will eat|.* will grow over|.* will take) .*\.$/).first()).toBeVisible();
  await page.getByRole('region', { name: 'Your patch' }).getByRole('button', { name: /deer will eat it this turn|being smothered|at risk from/ }).first().click();
  await expect(page.getByRole('region', { name: 'Why it could go' }).getByText('What helps:').first()).toBeVisible();
});

test('easy and hard change the effort, and each keeps its own game', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play');
  await page.getByRole('button', { name: 'End turn' }).click();
  await page.getByRole('button', { name: /^Hard/ }).click();
  await expect(page.getByText('Turn 1 of 16')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Effort 4 +3 a turn' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: /^Hard/ })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: /^Easy/ }).click();
  await expect(page.getByRole('heading', { name: 'Effort 8 +6 a turn' })).toBeVisible();
  await page.getByRole('button', { name: /^Normal/ }).click();
  await expect(page.getByText('Turn 2 of 16')).toBeVisible();
});

test('a species shows how strong it is, and a new plant says when it can feed others', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play');
  const patch = page.getByRole('region', { name: 'Your patch' });
  await patch.getByRole('button', { name: /strength 2 of 3/ }).first().click();
  await expect(page.getByText('Rooted', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /^Add .* for 1 effort$/ }).first().click();
  await patch.getByRole('button', { name: /strength 1 of 3/ }).first().click();
  await expect(page.getByText(/Rooted after 2 turns in peace/)).toBeVisible();
});
