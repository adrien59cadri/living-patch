// `npm run picture -- <address> <file>`: a picture of a page of the built app, as a phone shows it. Build the app first.
// `-- /play/today today.png --place backyard_wood --width 360 --full`. The first game that teaches the rules is skipped.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** What the app finds saved, so that it opens where we want */
export const savedFor = (place, development = false) => ({
  'living-patch-game-guide': { done: true },
  ...(place && { 'living-patch-game-place': { id: place } }),
  ...(development && { 'living-patch-preferences': { showDevelopment: true, allPlaces: true } }),
});

async function main() {
  const { values, positionals: [address, file] } = parseArgs({ allowPositionals: true, options: {
    place: { type: 'string' }, width: { type: 'string', default: '390' }, full: { type: 'boolean', default: false },
    development: { type: 'boolean', default: false },
  } });
  if (!address?.startsWith('/') || !file) throw new Error('Say which page and where to put the picture: npm run picture -- /play/today today.png');
  if (!existsSync('app/dist/index.html')) throw new Error('Build the app first: npm run build');
  const { chromium } = createRequire(resolve('app/package.json'))('@playwright/test');
  const port = 4199;
  const server = spawn(process.execPath, [resolve('app/node_modules/vite/bin/vite.js'), 'preview', '--port', String(port), '--strictPort'], { cwd: 'app', stdio: ['ignore', 'pipe', 'inherit'] });
  const path = '/opt/pw-browsers/chromium';
  let browser;
  try {
    await new Promise((done, fail) => {
      server.stdout.on('data', d => { if (String(d).includes(String(port))) done(); });
      server.on('exit', () => fail(new Error('The app did not start')));
    });
    browser = await chromium.launch(existsSync(path) ? { executablePath: path } : {});
    const page = await browser.newPage({ viewport: { width: Number(values.width), height: 844 }, deviceScaleFactor: 2 });
    await page.addInitScript(saved => Object.entries(saved).forEach(([key, value]) => localStorage.setItem(key, JSON.stringify(value))), savedFor(values.place, values.development));
    await page.goto(`http://localhost:${port}/#${address}`);
    await page.getByRole('heading', { level: 1 }).first().waitFor();
    await page.getByText(/^(Loading|Preparing)/).first().waitFor({ state: 'detached', timeout: 60000 });
    await page.screenshot({ path: file, fullPage: values.full });
    console.log(`${await page.getByRole('heading', { level: 1 }).first().innerText()}: ${file}`);
  } finally {
    await browser?.close();
    server.kill();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
