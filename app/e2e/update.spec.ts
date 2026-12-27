import { createServer } from 'node:http';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';

test.use({ serviceWorkers: 'allow' });

const TYPES: Record<string, string> = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
};

/** Serves the built app. Changing `release` publishes a new version of it. */
let server: Server;
let release: string;
let url: string;

test.beforeEach(async ({ context }) => {
  release = 'first';
  server = createServer(async (request, response) => {
    const path = new URL(request.url!, 'http://localhost').pathname;
    const file = path.endsWith('/') ? `${path}index.html` : path;
    try {
      let body: string | Buffer = await readFile(join(process.cwd(), 'dist', file));
      if (file === '/sw.js') body = body.toString().replace(/const VERSION = '.*'/, `const VERSION = '${release}'`);
      response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>(resolve => { server.listen(0, resolve); });
  url = `http://localhost:${(server.address() as AddressInfo).port}/#/species`;
  await context.route(/https:\/\/(upload|thumb)\.wikimedia\.org\//, route => route.fulfill({ status: 200, body: '' }));
});
test.afterEach(() => { server.closeAllConnections(); server.close(); });

const versions = (page: Page) => page.evaluate(async () => (await caches.keys()).filter(name => name.includes('-app-')).sort());
async function visit(page: Page) {
  await page.goto(url);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  expect(await versions(page)).toEqual(['living-patch-app-first']);
}

test('a new version takes over by itself when the app is opened', async ({ page }) => {
  await visit(page);
  release = 'second';
  await page.reload();
  // The page reloads itself, which can interrupt a look at it
  await expect.poll(() => versions(page).catch(() => [])).toEqual(['living-patch-app-second']);
  await expect(page.getByText('Pileated Woodpecker', { exact: true })).toBeVisible();
  await expect(page.getByText('A new version is ready.')).toBeHidden();
});

test('a new version waits for a tap once the page is in use', async ({ page }) => {
  await visit(page);
  await page.getByText(/\d+ species/).click();
  release = 'second';
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.getByText('A new version is ready.')).toBeVisible();
  await page.getByRole('button', { name: 'Update' }).click();
  await expect.poll(() => versions(page).catch(() => [])).toEqual(['living-patch-app-second']);
});

test('a new version does not reload another open page', async ({ page, context }) => {
  await visit(page);
  const other = await context.newPage();
  await other.goto(url);
  release = 'second';
  await page.reload();
  await expect(page.getByText('A new version is ready.')).toBeVisible();
  await page.waitForTimeout(500);
  expect((await versions(page)).length).toBe(2);
});

test('a copy from before the app updated itself is replaced, with other pages open too', async ({ page, context }) => {
  await visit(page);
  // What such a copy lacks
  await page.evaluate(() => caches.delete('living-patch-updates-itself'));
  const other = await context.newPage();
  await other.goto(url);
  release = 'second';
  await page.reload();
  await expect.poll(() => versions(page).catch(() => [])).toEqual(['living-patch-app-second']);
  await expect(other.getByText('Pileated Woodpecker', { exact: true })).toBeVisible();
});

test('the settings page reloads into the newest version', async ({ page, context }) => {
  await visit(page);
  const other = await context.newPage();
  await other.goto(url);
  await page.getByRole('link', { name: 'Settings' }).click();
  release = 'second';
  await page.getByRole('button', { name: 'Reload app' }).click();
  await expect.poll(() => versions(page).catch(() => [])).toEqual(['living-patch-app-second']);
});

test('reloading keeps the stored copy and the life list', async ({ page }) => {
  await visit(page);
  await page.evaluate(() => localStorage.setItem('kept', 'yes'));
  await page.getByRole('link', { name: 'Settings' }).click();
  // As offline, without the browser's own console message
  await page.evaluate(() => {
    const real = window.fetch;
    window.fetch = () => { window.fetch = real; return Promise.reject(new TypeError('offline')); };
  });
  await page.getByRole('button', { name: 'Reload app' }).click();
  await expect(page.getByText(/reach the server/)).toBeVisible();
  const loaded = page.waitForEvent('load');
  await page.getByRole('button', { name: 'Reload app' }).click();
  await loaded;
  expect(await versions(page)).toEqual(['living-patch-app-first']);
  expect(await page.evaluate(() => localStorage.getItem('kept'))).toBe('yes');
});
