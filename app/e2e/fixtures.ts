import { test as base, expect } from '@playwright/test';

/**
 * What every test gets. These are automatic fixtures, as hooks in a shared file run only for the first test file
 * that a worker loads.
 */
export const test = base.extend<{ ownClipboard: void; noErrors: void }>({
  /** The real clipboard is shared by all tests at once and by the person at the computer, and can refuse */
  ownClipboard: [async ({ context }, use) => {
    await context.addInitScript(() => {
      let kept = '';
      const clipboard = { writeText: async (text: string) => { kept = text; }, readText: async () => kept };
      Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true });
    });
    await use();
  }, { auto: true }],

  /** A test fails when its page reports an error, whatever it was looking at */
  noErrors: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on('console', msg => { if (msg.type() === 'error') errors.push(`[console.error] ${msg.text()}`); });
    page.on('pageerror', error => errors.push(`[uncaught exception] ${error.message || String(error)}`));
    await use();
    expect(errors, 'No errors in the console').toEqual([]);
  }, { auto: true }],
});

export { expect };
