'use client';

import { useEffect } from 'react';

export function RegisterSW() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    if (process.env.NODE_ENV !== 'production') {
      const appScope = new URL('/', window.location.origin).href;
      Promise.all([
        navigator.serviceWorker.getRegistrations().then((registrations) =>
          Promise.all(registrations.filter((registration) => registration.scope === appScope).map((registration) => registration.unregister())),
        ),
        caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('krikbuzz-shell-')).map((key) => caches.delete(key)))),
      ]).catch((error: unknown) => {
        console.error('Failed to clear the app service worker in development.', error);
      });
      return;
    }

    const register = () => {
      navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {
        /* PWA enhancement only; the app works without it */
      });
    };
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }, []);

  return null;
}
