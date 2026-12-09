// Service worker for QrNotes. Caches only the static assets (/static/...), so that the
// app shell loads quickly and installs as a PWA. Pages, API calls and note data are never
// cached: they require a login and must always come from the server.
// Bump CACHE when the caching strategy changes; old caches are removed on activate.
const CACHE = 'qrnotes-static-v1';
const STATIC_PREFIX = '/static/';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key !== CACHE) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(STATIC_PREFIX)) return;

  // Stale-while-revalidate: answer from cache at once, refresh the copy in the background.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request);
      const network = fetch(request)
        .then((response) => {
          if (response.ok && response.type === 'basic') {
            cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => cached);
      return cached ?? network;
    })(),
  );
});
