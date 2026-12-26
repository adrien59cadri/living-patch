/**
 * Offline support. Built by the plugin in vite.config.ts, which fills in the two placeholders.
 *
 * The whole app and every pack are stored on the first visit. Photos come from Wikimedia, so
 * each one is stored the first time it is seen. A new version takes over when the visitor opens
 * the app and has not touched it yet, asks for it (see UpdateBanner for both), or closes every tab
 * of the old one. Every open page then reloads, so a page never mixes files from two builds.
 *
 * Copies published before the app could do this wait until every tab is closed, which on a phone
 * may never happen. The first worker of this kind takes over from them by itself, once.
 *
 * If a release without this file is ever published (a rollback), the worker notices that it is
 * gone and removes itself, so visitors are not stuck on the withdrawn version.
 */
const VERSION = '__VERSION__';
const FILES = __FILES__;

const APP_CACHE = `living-patch-app-${VERSION}`;
const PHOTO_CACHE = 'living-patch-photos-v1';
const MAX_PHOTOS = 400;
/** Stored once a worker of this kind is in charge, so the one-time takeover is not repeated */
const MARKER = 'living-patch-updates-itself';
let replacingOldKind = false;
const PHOTO_HOSTS = ['upload.wikimedia.org', 'thumb.wikimedia.org'];

const scope = self.registration.scope;
const appUrls = new Set(FILES.map(file => new URL(file, scope).href));

self.addEventListener('install', event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(APP_CACHE);
      await cache.addAll([...appUrls].map(url => new Request(url, { cache: 'reload' })));
      replacingOldKind = !!self.registration.active && !(await caches.has(MARKER));
      if (replacingOldKind) await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter(n => n.startsWith('living-patch-app-') && n !== APP_CACHE).map(n => caches.delete(n)),
      );
      await self.clients.claim();
      await caches.open(MARKER);
      if (replacingOldKind) {
        // Old pages don't reload by themselves. Not awaited: loading a page waits for this to end
        const pages = await self.clients.matchAll({ type: 'window' });
        pages.forEach(page => page.navigate(page.url).catch(() => {}));
      }
    })(),
  );
});

self.addEventListener('message', event => {
  if (event.data === 'skip-waiting') self.skipWaiting();
  // Another open page may have something half typed in it, and would be reloaded too
  if (event.data === 'skip-waiting-if-only-page') {
    event.waitUntil(
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(pages => {
        if (pages.filter(page => page.url.startsWith(scope)).length <= 1) return self.skipWaiting();
      }),
    );
  }
});

async function photo(url) {
  const cache = await caches.open(PHOTO_CACHE);
  const stored = await cache.match(url);
  if (stored) return stored;

  // CORS mode keeps the response readable, so failures are not stored and size is counted fairly.
  const response = await fetch(url, { mode: 'cors', credentials: 'omit' });
  if (response.ok) {
    try {
      await cache.put(url, response.clone());
      const keys = await cache.keys();
      await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_PHOTOS)).map(k => cache.delete(k)));
    } catch {
      // Storage is full: still show the photo.
    }
  }
  return response;
}

async function appFile(request, cacheKey) {
  const cache = await caches.open(APP_CACHE);
  return (await cache.match(cacheKey)) ?? fetch(request);
}

async function removeIfWithdrawn() {
  try {
    const response = await fetch(self.location.href, { cache: 'no-store' });
    if (response.status !== 404 && response.status !== 410) return;
    await self.registration.unregister();
    await caches.delete(APP_CACHE);
  } catch {
    // Offline: keep serving the stored copy.
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (PHOTO_HOSTS.includes(url.hostname)) {
    event.respondWith(photo(url.href));
  } else if (request.mode === 'navigate' && url.href.split(/[?#]/)[0] === scope) {
    event.respondWith(appFile(request, new URL('index.html', scope).href));
    event.waitUntil(removeIfWithdrawn());
  } else if (appUrls.has(url.href)) {
    event.respondWith(appFile(request, url.href));
  }
});
