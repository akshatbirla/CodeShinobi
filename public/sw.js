const CACHE_NAME = 'codeshinobi-media-v5';

const CORE_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/muscle-anatomy.webp',
  '/images/main-bg.webp',
  '/images/gym-bg.webp',
  '/images/gym-logo.webp',
  '/images/avatar-bg.jpg',
  '/images/logo.png',
  '/images/exp-orb.png',
  '/images/katana.png',
  '/images/icon-avatar.webp',
  '/images/icon-progress.webp',
  '/images/icon-quest.webp',
  '/images/icon-streak.webp',
];

const DEMO_SLUGS = [
  'flat-barbell-bench-press',
  'incline-dumbbell-press',
  'incline-barbell-press',
  'flat-dumbbell-press',
  'pec-deck',
  'cable-fly',
  'pull-ups',
  'lat-pulldown',
  'seated-cable-row',
  'barbell-row',
  'single-arm-dumbbell-row',
  'shoulder-press',
  'dumbbell-lateral-raise',
  'rear-delt-fly',
  'face-pull',
  'dumbbell-shrugs',
  'barbell-curl',
  'incline-dumbbell-curl',
  'hammer-curl',
  'preacher-curl',
  'rope-tricep-pushdown',
  'overhead-rope-extension',
  'overhead-dumbbell-extension',
  'tricep-dips',
  'barbell-squat',
  'leg-press',
  'leg-extension',
  'seated-leg-curl',
  'leg-curl',
  'standing-calf-raise',
  'seated-calf-raise',
  'conventional-deadlift',
  'romanian-deadlift',
  'bulgarian-split-squat',
  'hip-thrust',
  'plank',
  'cable-rope-crunch',
  'reverse-crunch',
  'side-plank',
  'hanging-knee-raise',
  'hip-flexor-stretch',
  'glute-bridges',
  'dead-bugs',
  'bird-dogs',
  'pelvic-tilts',
];

async function precacheInBatches(urls, batchSize = 4) {
  const cache = await caches.open(CACHE_NAME);
  for (let i = 0; i < urls.length; i += batchSize) {
    const batch = urls.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (url) => {
        try {
          const existing = await cache.match(url, { ignoreSearch: true });
          if (existing) return;
          const res = await fetch(url);
          if (res && res.status === 200) {
            await cache.put(url, res);
          }
        } catch {
          // Ignore single-item failure when offline
        }
      })
    );
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(['/', '/manifest.webmanifest', '/icons/icon-192.png']))
      .catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
      await self.clients.claim();
      // Background download all core images + all 45 compressed gym videos (~3 MB total)
      const allUrls = [...CORE_ASSETS, ...DEMO_SLUGS.map((s) => `/demos/${s}.mp4`)];
      precacheInBatches(allUrls, 4);
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/.well-known/')) return;

  const isMedia =
    url.pathname.startsWith('/demos/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/muscle-anatomy.webp' ||
    url.pathname.startsWith('/assets/');

  if (isMedia) {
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
    return;
  }

  if (req.mode === 'navigate' || url.pathname === '/' || url.pathname === '/manifest.webmanifest') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(req);
          return cached || caches.match('/');
        })
    );
  }
});
