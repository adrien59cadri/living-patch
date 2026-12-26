import { useEffect, useState } from 'react';

/**
 * Switches to a newer version of the app once it has been downloaded: by itself while the page has
 * not been touched yet, so nothing is lost, and otherwise when asked. Phones keep pages open for
 * weeks, so each return to the page also checks for a newer version.
 */
export function UpdateBanner() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    const container = 'serviceWorker' in navigator ? navigator.serviceWorker : undefined;
    if (!container) return;

    // The first visit also changes controller, and needs no reload
    let controlled = !!container.controller;
    const reload = () => {
      if (controlled) window.location.reload();
      controlled = true;
    };
    container.addEventListener('controllerchange', reload);

    let touched = false;
    const touch = () => { touched = true; };
    const touches = ['pointerdown', 'keydown'] as const;
    touches.forEach(type => window.addEventListener(type, touch, { once: true, capture: true }));

    let current: ServiceWorkerRegistration | undefined;
    const check = () => {
      // Fails when offline, which is fine
      if (document.visibilityState === 'visible') current?.update().catch(() => {});
    };
    document.addEventListener('visibilitychange', check);

    const watch = (registration: ServiceWorkerRegistration) => {
      current = registration;
      const offer = () => {
        if (!registration.waiting || !container.controller) return;
        setWaiting(registration.waiting);
        if (!touched) registration.waiting.postMessage('skip-waiting-if-only-page');
      };
      offer();
      const follow = () => registration.installing?.addEventListener('statechange', offer);
      follow();
      registration.addEventListener('updatefound', follow);
    };
    container.ready.then(watch);

    return () => {
      container.removeEventListener('controllerchange', reload);
      document.removeEventListener('visibilitychange', check);
      touches.forEach(type => window.removeEventListener(type, touch, { capture: true }));
    };
  }, []);

  if (!waiting) return null;
  return (
    <div role="status" className="max-w-3xl mx-auto px-4 pt-3">
      <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
        <span>A new version is ready.</span>
        <button onClick={() => waiting.postMessage('skip-waiting')} className="font-semibold text-emerald-700 hover:text-emerald-900">
          Update
        </button>
      </div>
    </div>
  );
}
