const CACHE_NAME = 'codeshinobi-media-v3';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isCacheableMedia =
    url.pathname.startsWith('/demos/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/muscle-anatomy.webp';

  if (!isCacheableMedia) return;

  // Cache-first for static videos, avatars, and anatomy images
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) return cached;

      const networkRes = await fetch(req);
      if (networkRes && networkRes.status === 200) {
        cache.put(req, networkRes.clone());
      }
      return networkRes;
    })
  );
});
