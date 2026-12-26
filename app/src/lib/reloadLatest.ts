/**
 * Loads the published app again, past anything the browser has stored. The life list, scores and
 * settings are kept elsewhere and are not touched. Fails when offline, leaving the stored copy.
 */
export async function reloadLatest(): Promise<void> {
  const base = import.meta.env.BASE_URL;
  // Never stored, so this only succeeds when the server can be reached
  const answer = await fetch(`${base}sw.js`, { cache: 'no-store' });
  if (!answer.ok && answer.status !== 404) throw new Error(`The server answered ${answer.status}`);

  const registration = await navigator.serviceWorker?.getRegistration(base);
  if (registration) {
    await registration.update();
    const next = registration.installing ?? registration.waiting;
    if (next && await installed(next)) {
      // The page reloads once it has taken over (see UpdateBanner)
      next.postMessage('skip-waiting');
      return;
    }
    // Same version: fetch every stored file again, in case one is damaged
    for (const name of await caches.keys()) {
      if (!name.startsWith('living-patch-app-')) continue;
      const cache = await caches.open(name);
      await Promise.all((await cache.keys()).map(stored => cache.add(new Request(stored.url, { cache: 'reload' }))));
    }
  }
  await fetch(base, { cache: 'reload' });
  location.reload();
}

/** True once the worker is ready to take over, false if it failed to install. */
function installed(worker: ServiceWorker): Promise<boolean> {
  return new Promise(resolve => {
    const look = () => {
      if (worker.state === 'installing') return;
      worker.removeEventListener('statechange', look);
      resolve(worker.state !== 'redundant');
    };
    worker.addEventListener('statechange', look);
    look();
  });
}
