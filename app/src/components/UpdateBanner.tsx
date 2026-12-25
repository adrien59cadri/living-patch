import { useEffect, useState } from 'react';

/** Says when a newer version of the app has been downloaded, and switches to it on request. */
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

    const watch = (registration: ServiceWorkerRegistration) => {
      const offer = () => {
        if (registration.waiting && container.controller) setWaiting(registration.waiting);
      };
      offer();
      const follow = () => registration.installing?.addEventListener('statechange', offer);
      follow();
      registration.addEventListener('updatefound', follow);
    };
    container.ready.then(watch);

    return () => container.removeEventListener('controllerchange', reload);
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
