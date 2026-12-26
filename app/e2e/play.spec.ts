import { test, expect } from './fixtures';

test.describe('for someone new', () => {
  test('the first game teaches the rules in three turns, then opens the real one', async ({ page }) => {
    await page.goto('/#/play');
    const guide = page.getByRole('region', { name: 'Guided game' });
    for (const [i, name] of ['Common Cattail', 'Muskrat', 'American Mink'].entries()) {
      await expect(guide).toContainText(`step ${i + 1} of 3`);
      await expect(page.getByRole('button', { name: /^Add .* points?$/ })).toHaveCount(1);
      await page.getByRole('button', { name: new RegExp(`^Add ${name} for`) }).click();
    }
    await expect(guide).toContainText('A food chain of three!');
    await guide.getByRole('button', { name: "Play today's patch" }).click();
    await expect(page.getByText('Turn 1 of 14')).toBeVisible();
    await page.reload();
    await expect(page.getByText('Turn 1 of 14')).toBeVisible();
  });

  test('it can be skipped, and opened again from the rules', async ({ page }) => {
    await page.goto('/#/play');
    await page.getByRole('button', { name: 'Skip' }).click();
    await expect(page.getByText('Turn 1 of 14')).toBeVisible();
    await page.getByText('How to play').click();
    await page.getByRole('button', { name: 'Play the guided game' }).click();
    await expect(page.getByRole('region', { name: 'Guided game' })).toBeVisible();
  });
});

test.describe('for someone who has played before', () => {
test.beforeEach(({ page }) => page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}')));

test('the last turn can be taken back, once', async ({ page }) => {
  await page.goto('/#/play');
  const patch = page.getByRole('region', { name: 'Your patch' }).getByRole('button');
  await expect(page.getByText('Turn 1 of 14')).toBeVisible();
  const before = await patch.count();
  await page.getByRole('button', { name: /^Add .* points?$/ }).first().click();
  await expect(patch).toHaveCount(before + 1);
  await page.getByRole('button', { name: 'Undo turn' }).click();
  await expect(page.getByText('Turn 1 of 14')).toBeVisible();
  await expect(patch).toHaveCount(before);
  await expect(page.getByRole('button', { name: 'Undo turn' })).toBeHidden();
  await page.reload();
  await expect(page.getByText('Turn 1 of 14')).toBeVisible();
});

test('every turn says what it did to the score', async ({ page }) => {
  await page.goto('/#/play');
  const turn = page.getByRole('region', { name: 'Last turn' });
  await expect(turn).toBeHidden();
  await page.getByRole('button', { name: 'Wait' }).click();
  await expect(turn.getByText('Turn 1: Waited')).toBeVisible();
  await expect(turn.getByText('No points', { exact: true })).toBeVisible();
  const add = page.getByRole('button', { name: /^Add .* points?$/ }).first();
  const [, name, points] = (await add.getAttribute('aria-label'))!.match(/^Add (.*) for (\d+) points?$/)!;
  await add.click();
  await expect(turn.getByText(`Turn 2: Added ${name}`)).toBeVisible();
  await expect(turn.getByText(points === '0' ? 'No points' : new RegExp(`^\\+${points} points?$`))).toBeVisible();

  await page.getByText(/^Where your \d+ points? come from$/).click();
  await expect(page.getByRole('rowheader', { name: 'Food chains' })).toBeVisible();
  await page.reload();
  await expect(turn.getByText(`Turn 2: Added ${name}`)).toBeVisible();
});

test('a setback can be stopped for effort', async ({ page }) => {
  // Three days in a row cover woods, meadow and creek, and at least one can be protected against
  for (const day of ['2027-03-01', '2027-03-02', '2027-03-03']) {
    await page.clock.setFixedTime(new Date(`${day}T12:00:00`));
    await page.goto('/#/play');
    await page.reload();
    const wait = page.getByRole('button', { name: 'Wait' });
    for (let turn = 1; turn <= 6; turn++) {
      await expect(page.getByText(`Turn ${turn} of 14`)).toBeVisible();
      await wait.click();
    }
    const protect = page.getByRole('button', { name: /· 3 effort$/ });
    if (await protect.count() === 0) continue;
    await protect.click();
    await expect(page.getByText(/will do no harm/).first()).toBeVisible();
    await expect(protect).toBeHidden();
    return;
  }
  throw new Error('No day offered protection');
});

test('a whole game can be played, and the best score is kept', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Build a Patch' })).toBeVisible();

  for (let turn = 1; turn <= 14; turn++) {
    await expect(page.getByText(`Turn ${turn} of 14`)).toBeVisible();
    const add = page.getByRole('button', { name: /^Add .* points?$/ });
    if (await add.count() > 0) await add.first().click();
    else await page.getByRole('button', { name: /Swap all/ }).click();
  }

  const result = page.getByRole('region', { name: 'Result' });
  const best = (await result.getByText(/Your best for this patch/).textContent())!.match(/patch: (\d+)/)![1];
  await expect(result.getByRole('img', { name: /of 3 stars/ })).toBeVisible();
  await expect(result.getByText('Next time:')).toBeVisible();
  await result.getByText('See every turn').click();
  await expect(result.getByText(/^Turn 14: /)).toBeVisible();
  await result.getByRole('button', { name: 'Copy result' }).click();
  await expect(result.getByRole('status')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('region', { name: 'Result' })).toContainText(`best for this patch: ${best}`);
  await page.getByRole('button', { name: 'Try this patch again' }).click();
  await expect(page.getByText('Turn 1 of 14')).toBeVisible();
  await expect(page.getByText(`best ${best}`)).toBeVisible();
});

test('a refresh keeps the game in progress, in practice too', async ({ page }) => {
  await page.goto('/#/play');
  const swap = page.getByRole('button', { name: /Swap all/ });
  await swap.click();
  await swap.click();
  await page.reload();
  await expect(page.getByText('Turn 3 of 14')).toBeVisible();

  await page.getByRole('button', { name: 'Practice on a random patch' }).click();
  await swap.click();
  await page.reload();
  await expect(page.getByText('This is a practice patch.')).toBeVisible();
  await expect(page.getByText('Turn 2 of 14')).toBeVisible();
  await page.getByRole('button', { name: "Back to today's patch" }).click();
  await expect(page.getByText('Turn 3 of 14')).toBeVisible();
});

test('the rules can be opened on the Play page', async ({ page }) => {
  await page.goto('/#/play');
  const rules = page.getByText('Two things to plan for');
  await expect(rules).toBeHidden();
  await page.getByText('How to play').click();
  await expect(rules).toBeVisible();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the score and the choices stay on screen, and a choice shows its links', async ({ page }) => {
    await page.goto('/#/play');
    const add = page.getByRole('button', { name: /^Add .* points?$/ }).first();
    const name = (await add.getAttribute('aria-label'))!.match(/^Add (.*) for/)![1];
    await expect(page.getByText('Turn 1 of 14')).toBeInViewport();
    await expect(add).toBeInViewport();
    await add.click();
    await expect(page.getByText('Turn 2 of 14')).toBeInViewport();

    const added = page.getByRole('region', { name: 'Your patch' }).getByRole('button', { name });
    await expect(added).toBeVisible();
    await added.click();
    await expect(added).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});

test('a species can be read about before adding it, without using a turn', async ({ page }) => {
  await page.goto('/#/play');
  const card = page.getByRole('region', { name: 'Choose one' }).getByRole('listitem').filter({ has: page.getByRole('button', { name: /^Add / }) }).first();
  const name = (await card.getByRole('button', { name: /^Add / }).getAttribute('aria-label'))!.match(/^Add (.*) for/)![1];

  await card.getByText('Read more').click();
  const sheet = page.getByRole('dialog', { name: `About ${name}` });
  await expect(sheet.getByRole('heading', { name })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(page.getByText('Turn 1 of 14')).toBeVisible();

  await card.getByText('Read more').click();
  await sheet.getByRole('button', { name: /^Add to patch/ }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByText('Turn 2 of 14')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Your patch' }).getByRole('button', { name })).toBeVisible();
});
});
