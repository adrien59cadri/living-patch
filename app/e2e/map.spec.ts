import helper from './helper-game.json' with { type: 'json' };
import beaver from './beaver-helper-game.json' with { type: 'json' };
import { test, expect } from './fixtures';

/** Every place can be played, without opening it first */
const ALL_PLACES = () => localStorage.setItem('living-patch-preferences', '{"allPlaces":true}');
const GAMES = { 'meadow/wild': { game: { seed: 'long-abcde', rules: 24, moves: [{ type: 'end' }] }, best: 3 }, 'tinicum/wild': { game: { seed: 'long-bcdef', rules: 24, moves: [{ type: 'end' }] } } };

test('map names and states are not covered at 360 px', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-preferences', '{"showDevelopment":true,"allPlaces":true}');
    localStorage.setItem('living-patch-packs-v2', JSON.stringify({ state: { enabledPackIds: ['0-base', 'france-base'] }, version: 0 }));
  });
  await page.setViewportSize({ width: 360, height: 740 });
  for (const map of ['/northeast_pa', '/northeast_pa?map=pennypack-creek', '/northeast_pa?map=delaware-philadelphia', '/france']) {
    await page.goto(`/#/play/world${map}`);
    const drawing = page.locator('div.relative.mx-auto > svg').first();
    await expect(drawing).toBeAttached();
    const overlaps = await drawing.evaluate(svg => {
      const buttons = Array.from(svg.parentElement!.children).filter((el): el is HTMLButtonElement => el instanceof HTMLButtonElement);
      const stops = buttons.filter(button => !button.hasAttribute('aria-label'));
      const badges = buttons.filter(button => button.hasAttribute('aria-label'));
      const intersects = (a: DOMRect, b: DOMRect) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      return stops.flatMap(stop => Array.from(stop.children).slice(1, 3).flatMap(label => {
        const obstacles = [...badges, ...stops.filter(other => other !== stop).flatMap(other => Array.from(other.children).slice(0, 3))];
        return obstacles.filter(other => intersects(label.getBoundingClientRect(), other.getBoundingClientRect()))
          .map(other => `${label.textContent} overlaps ${other.getAttribute('aria-label') ?? other.textContent}`);
      }));
    });
    expect(overlaps, map).toEqual([]);
  }
});

test('the worn-out field opens from the map with its fallow start', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-preferences', '{"showDevelopment":true,"allPlaces":true}');
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
  });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/play/world/northeast_pa');
  await expect(page.getByRole('button', { name: 'What can cross between Meadow and Worn-out farm field' })).toBeVisible();
  await expect(page.getByText('An invented connection between the Meadow and the worn-out field.')).toBeVisible();
  await page.getByRole('button', { name: /^🚧 Worn-out farm field/ }).click();
  await expect(page).toHaveURL(/\/worn_field$/);
  await expect(page.getByText('Leave it to come back').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('offscreen card descriptions do not widen the page', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-game-world-v1', '{"freshStart":true}');
    localStorage.setItem('living-patch-preferences', '{"showDevelopment":true,"allPlaces":true}');
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify({
      'worn_field/wild': { game: { seed: 'long-test0~fallow', moves: [], rules: 29 } },
    }));
  });
  await page.goto('/#/play/world/northeast_pa/worn_field');
  const hand = page.getByRole('region', { name: 'Choose one' });
  await expect(hand.getByText('See steps').first()).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('the Pennypack mouth opens from the map with its bank start', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('living-patch-preferences', '{"showDevelopment":true,"allPlaces":true}');
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
  });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/play/world/northeast_pa');
  await expect(page.getByRole('note').filter({ hasText: 'Pennypack mouth' })).toContainText('In development');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.getByRole('button', { name: /^🚧 Pennypack mouth/ }).click();
  await expect(page).toHaveURL(/\/pennypack_mouth$/);
  await expect(page.getByText('The bank that washes away').first()).toBeVisible();
  await expect(page.getByText(/Waste leakage and the rock vanes are not simulated/)).toBeVisible();
  await page.getByRole('button', { name: 'New game' }).click();
  await expect(page.getByRole('radio', { name: /Under dying mulberries/ })).toHaveCount(0);
  await page.goto('/#/play/long/pennypack_mouth');
  await page.getByRole('button', { name: 'New game' }).click();
  await page.getByRole('radio', { name: 'Under dying mulberries' }).check();
  await page.getByRole('button', { name: /New patch/ }).click();
  await expect(page.getByText('Chapter 1: Under dying mulberries')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Chapter 1: Under dying mulberries')).toBeVisible();
});

test('the map shows what can cross between two places', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/play/world/northeast_pa');
  await page.getByRole('button', { name: 'What can cross between Lower Pennypack and Tinicum Marsh' }).click();
  const between = page.getByRole('region', { name: 'Between Lower Pennypack and Tinicum Marsh' });
  await expect(between).toContainText('Lower Pennypack → Tinicum Marsh');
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
  await page.addInitScript(() => localStorage.setItem('living-patch-game-long-v1', JSON.stringify({
    'pennypack/wild': { game: { seed: 'long-abcde', rules: 25, moves: [{ type: 'end' }] } },
  })));
  await page.goto('/#/play/world/northeast_pa');
  const sign = page.getByRole('button', { name: /^What can cross between .*Tinicum/ });
  await expect(sign).toHaveAccessibleName(/stream blocked/);
  await sign.click();
  await expect(page.getByText(/Old mill dams block the stream/)).toBeVisible();
  await expect(page.getByText(/Or build an eel ladder for 10/)).toBeVisible();
  await page.evaluate(() => localStorage.setItem('living-patch-game-world-v1', '{"freshStart":true,"ladders":["tinicum"]}'));
  await page.reload();
  await expect(page.getByText('Rivers reconnected: 0 of 2, and 1 with a ladder')).toBeVisible();
  await expect(sign).toHaveAccessibleName(/stream blocked/);
  await sign.click();
  await expect(page.getByText(/You built an eel ladder/)).toBeVisible();
  await page.evaluate(() => {
    localStorage.setItem('living-patch-game-world-v1', '{"freshStart":true,"opened":["tinicum"]}');
    localStorage.setItem('living-patch-game-mode', '{"mode":"wild"}');
    localStorage.setItem('living-patch-game-place', '{"id":"tinicum"}');
  });
  await page.reload();
  await expect(sign).not.toHaveAccessibleName(/stream blocked/);
  await expect(page.getByText('Rivers reconnected: 1 of 2')).toBeVisible();
  await expect(page.locator('[data-river="blocked"]')).toHaveCount(0);
  await page.goto('/#/play/world/northeast_pa/tinicum');
  const nearby = page.getByRole('region', { name: 'Nearby' });
  await expect(nearby.getByRole('button', { name: /American Eel/ })).toBeVisible();
  await expect(nearby.getByText('🐟 from the river')).toBeVisible();
});

test('new maps keep the birds and put the Darby dams at Tinicum', async ({ page }) => {
  await page.addInitScript(ALL_PLACES);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/play/world/northeast_pa');
  const sign = page.getByRole('button', { name: /^What can cross between .*Tinicum/ });
  await expect(sign).not.toHaveAccessibleName(/stream blocked/);
  await sign.click();
  const between = page.getByRole('region', { name: 'Between Lower Pennypack and Tinicum Marsh' });
  await expect(between).toContainText('birds');
  await expect(between).not.toContainText('Old mill dams');
  await page.goto('/#/play/world/northeast_pa?place=tinicum');
  await page.reload();
  const place = page.getByRole('region', { name: 'Tinicum Marsh', exact: true });
  await expect(place).toContainText('Old Darby Creek mill dams');
  await expect(place).toContainText('No change to fish in the marsh');
  await expect(place.getByRole('link', { name: /Source/ })).toHaveAttribute('href', 'https://response.restoration.noaa.gov/node/1216');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('the map says what to learn first, and a corridor takes the road out of the way', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/play/world/northeast_pa');
  const tree = page.getByRole('region', { name: 'Tech tree' });
  await expect(tree.getByRole('button', { name: /: locked$/ })).toHaveCount(3);
  await tree.getByRole('button', { name: /^Open streams/ }).click();
  await expect(tree.getByText(/From chapter 2 in Tinicum Marsh/)).toBeVisible();
  const sign = page.getByRole('button', { name: /^What can cross between Meadow and Lower Pennypack/ });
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

test('a map patch starts without a question, with the help of a neighbor if there is one', async ({ page }) => {
  await page.addInitScript(ALL_PLACES);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/world/northeast_pa');
  await page.getByRole('button', { name: /^Tinicum Marsh/ }).click();
  await expect(page).toHaveURL(/#\/play\/world\/northeast_pa\/tinicum$/);
  await expect(page.getByRole('radio', { name: 'The usual start' })).toHaveCount(0);
  await page.getByRole('button', { name: 'New game' }).click();
  await expect(page.getByRole('button', { name: /New patch/ })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'The usual start' })).toHaveCount(0);
  // A long game at Pennypack that is past its first chapter
  await page.evaluate(games => localStorage.setItem('living-patch-game-long-v1', games), JSON.stringify(helper));
  await page.goto('/#/play/world/northeast_pa/meadow');
  // An address starts there too, and the game says who helps
  const note = page.getByRole('region', { name: 'Your patches next door help', exact: true });
  await expect(note).toContainText('From your Pennypack Creek valley (woods)');
  await page.goto('/#/play/world/northeast_pa');
  await page.reload();
  await page.getByRole('button', { name: /^Meadow/ }).click();
  await expect(page).toHaveURL(/\/meadow$/);
  await expect(note).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.getByRole('button', { name: 'End turn' }).click();
  await expect(note).toHaveCount(0);
  const helpOf = () => page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-long-v1')!)['meadow/wild'].game.help);
  const help = await helpOf();
  expect(help.place).toBe('pennypack');
  expect(help.from).toBeUndefined();
  expect(help.species.length + help.seeds.length + (help.stock?.length ?? 0)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'New game' }).click();
  await expect(page.getByRole('radio', { name: 'The usual start' })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Your patches next door help a new patch' })).toContainText('Pennypack Creek valley (woods)');
  await page.getByRole('button', { name: /New patch/ }).click();
  expect((await helpOf()).place).toBe('pennypack');
  await page.goto('/#/play/world/northeast_pa');
  await page.getByRole('button', { name: /^Pennypack Creek valley \(woods\)/ }).click();
  await expect(page.getByText('Chapter 3').first()).toBeVisible();
});

test('all neighbors help a new map patch together, without a question', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(ALL_PLACES);
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/world/northeast_pa');
  await expect(page.getByRole('button', { name: /^Meadow/ })).toBeVisible();
  await page.evaluate(({ games, game }) => localStorage.setItem('living-patch-game-long-v1', JSON.stringify({
    ...games, 'beaver_pond/wild': { game },
  })), { games: helper, game: beaver });
  await page.goto('/#/play/world/northeast_pa?place=meadow');
  await page.reload();
  const place = page.getByRole('region', { name: 'Meadow', exact: true });
  const offer = place.getByRole('region', { name: 'Your patches next door help here' });
  await expect(offer.getByRole('listitem')).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await place.getByRole('button', { name: 'Play here' }).click();
  await expect(page).toHaveURL(/\/meadow$/);
  const note = page.getByRole('region', { name: 'Your patches next door help', exact: true });
  await expect(note).toContainText('From your Beaver pond');
  await expect(note).toContainText('From your Pennypack Creek valley');
  await page.getByRole('button', { name: 'End turn' }).click();
  const { help } = await page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-long-v1')!)['meadow/wild'].game);
  expect(help.from.map((giver: { place: string }) => giver.place).sort()).toEqual(['beaver_pond', 'pennypack']);
  // It is kept with the game
  await page.reload();
  await expect(page.getByRole('region', { name: 'Nearby' })).toBeVisible();
});

test('a direct slower-pace trial keeps its choice when a neighbor can help', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(games => {
    localStorage.setItem('living-patch-game-guide', '{"done":true}');
    localStorage.setItem('living-patch-preferences', '{"allPlaces":true,"betaSlow":true}');
    localStorage.setItem('living-patch-game-world-v1', '{"freshStart":true}');
    localStorage.setItem('living-patch-game-long-v1', JSON.stringify(games));
  }, helper);
  await page.goto('/#/play/world/northeast_pa/meadow?trial=betaSlow');
  await expect(page.getByRole('checkbox', { name: /Slower pace/ })).toBeChecked();
  await page.getByRole('button', { name: /New patch/ }).click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-long-v1')!)['meadow/wild'].game);
  expect(saved.seed).toMatch(/^slow-/);
  expect(saved.help.place).toBe('pennypack');
});

test('single patches retain their starts, and an existing map start continues', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/long/pennypack');
  await expect(page.getByRole('button', { name: 'New game' })).toBeVisible();
  await page.evaluate(games => localStorage.setItem('living-patch-game-long-v1', JSON.stringify(games)), helper);
  await page.reload();
  await page.getByRole('button', { name: 'New game' }).click();
  await expect(page.getByRole('region', { name: /Your patches next door/ })).toHaveCount(0);
  await expect(page.getByRole('radio', { name: 'The usual start' })).toBeChecked();
  await page.getByRole('radio', { name: 'Too many deer' }).check();
  await expect(page.getByText(/129 deer per square mile/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.getByRole('button', { name: /New patch/ }).click();
  await expect(page.getByText('Chapter 1: Too many deer')).toBeVisible();
  await expect(page.getByText('At most 2 deer')).toBeVisible();
  expect((await page.evaluate(() => JSON.parse(localStorage.getItem('living-patch-game-long-v1')!).pennypack.game)).help).toBeUndefined();
  await page.reload();
  await expect(page.getByText('Chapter 1: Too many deer')).toBeVisible();
  await page.getByRole('button', { name: 'New game' }).click();
  await page.getByRole('radio', { name: 'After a flood' }).check();
  await page.getByRole('button', { name: /New patch/ }).click();
  await expect(page.getByText('Chapter 1: After a flood')).toBeVisible();
  await page.evaluate(() => localStorage.setItem('living-patch-game-long-v1', JSON.stringify({
    'pennypack/wild': { game: { seed: 'long-p3100~deer', rules: 24, moves: [{ type: 'end' }] } },
  })));
  await page.goto('/#/play/world/northeast_pa');
  await page.getByRole('button', { name: /^Pennypack Creek valley \(woods\)/ }).click();
  await expect(page.getByText('Chapter 1: Too many deer')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Chapter 1: Too many deer')).toBeVisible();
});

test('a new game on the map begins at the creek, and an older one keeps its land', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.addInitScript(ALL_PLACES);
  await page.goto('/#/play/world/northeast_pa');
  await page.getByRole('button', { name: /^Lower Pennypack/ }).click();
  await expect(page.getByRole('heading', { name: 'Lower Pennypack', level: 1 })).toBeVisible();
  await expect(page.getByText('Chapter 1: After a flood')).toBeVisible();
  await page.getByRole('button', { name: 'New game' }).click();
  await page.getByRole('button', { name: /New patch/ }).click();
  await expect(page.getByText('Chapter 1: After a flood')).toBeVisible();
  await page.evaluate(games => localStorage.setItem('living-patch-game-long-v1', games), JSON.stringify(helper));
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Pennypack Creek valley (woods)', level: 1 })).toBeVisible();
  await page.goto('/#/play/world/northeast_pa');
  await expect(page.getByRole('button', { name: /^Pennypack Creek valley \(woods\)/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('the woods up the creek open later, and begin with too many deer', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/world/northeast_pa');
  await page.getByRole('button', { name: /^Upper Pennypack/ }).click();
  const woods = page.getByRole('region', { name: 'Upper Pennypack', exact: true });
  await expect(woods.getByText('In Backyard wood:')).toBeVisible();
  await expect(woods.getByRole('button', { name: /Play here|Start/ })).toHaveCount(0);
  // A patch by the creek can help once the woods are open
  await page.addInitScript(ALL_PLACES);
  await page.evaluate(games => localStorage.setItem('living-patch-game-long-v1', games), JSON.stringify(helper));
  await page.reload();
  await page.getByRole('button', { name: /^Upper Pennypack/ }).click();
  await expect(page.getByRole('region', { name: 'Your patches next door help', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Upper Pennypack', level: 1 })).toBeVisible();
  await expect(page.getByText('Chapter 1: Too many deer')).toBeVisible();
  // It has the life of the valley, so single patches don't list it again
  await page.goto('/#/play/long');
  await expect(page.getByLabel('Place').getByRole('option', { name: 'Pennypack Creek valley' })).toHaveCount(1);
  await expect(page.getByLabel('Place').getByRole('option', { name: 'Upper Pennypack' })).toHaveCount(0);
});

test('a map begins with a few places, and what is done in one opens others', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem('living-patch-game-guide', '{"done":true}'));
  await page.goto('/#/play/world/northeast_pa');
  const choice = page.getByRole('region', { name: 'Where to begin' });
  await expect(choice.getByRole('button')).toHaveCount(2);
  await expect(choice.getByRole('button', { name: /^Go to Beaver pond/ })).toContainText('beavers that do the work');
  await expect(choice.getByRole('button', { name: /^Go to Backyard wood/ })).toBeVisible();
  await page.getByRole('button', { name: /^Tinicum Marsh/ }).click();
  const marsh = page.getByRole('region', { name: 'Tinicum Marsh', exact: true });
  await expect(marsh).toBeInViewport();
  await expect(marsh.getByText('0 of 3')).toBeVisible();
  await expect(marsh.getByRole('button', { name: /Play here|Start/ })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  // Its address leads back to the map
  await page.goto('/#/play/world/northeast_pa/tinicum');
  await expect(page).toHaveURL(/northeast_pa$/);
  // The first move closes the other beginning, until chapter 1 is done
  await choice.getByRole('button', { name: /^Go to Beaver pond/ }).click();
  await expect(page.getByRole('region', { name: 'Places this patch opens' })).toContainText('Backyard wood: Finish chapter 1');
  await page.getByRole('button', { name: 'End turn' }).click();
  await page.goto('/#/play/world/northeast_pa');
  await expect(page.getByRole('button', { name: /^Backyard wood/ })).toContainText('Not open yet');
  await page.goto('/#/play/world');
  await expect(page.getByText('1 of 6 places started · 5 not open yet')).toBeVisible();
  // A game past its first chapter, in a world begun under this rule
  await page.evaluate(games => localStorage.setItem('living-patch-game-long-v1', games), JSON.stringify(helper));
  await page.goto('/#/play/world/northeast_pa');
  await page.reload();
  await expect(page.getByRole('region', { name: 'Where next' }).getByRole('button', { name: /^Go to Backyard wood/ })).toBeVisible();
  await page.getByRole('button', { name: /^Pennypack Creek valley \(woods\)/ }).click();
  await expect(page.getByRole('region', { name: 'Places this patch opens' })).toContainText(/Tinicum Marsh/);
  await page.goto('/#/settings');
  await page.getByRole('button', { name: 'All places open: off' }).click();
  await page.goto('/#/play/world/northeast_pa');
  await expect(page.getByText(/in any order/)).toBeVisible();
  await expect(page.getByText('Not open yet')).toHaveCount(0);
});
