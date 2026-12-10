const APP_CACHE = 'codeshinobi-app-v8';
const MEDIA_CACHE = 'codeshinobi-media';

const APP_SHELL = ['/', '/manifest.webmanifest', '/icons/icon-192.png'];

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

let downloadingVideos = false;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function broadcastProgress(cached, total, status) {
  const clients = await self.clients.matchAll({ type: 'window' });
  for (const client of clients) {
    client.postMessage({ type: 'VIDEO_CACHE_PROGRESS', cached, total, status });
  }
}

async function downloadVideosInBatches(batchSize = 2) {
  if (downloadingVideos) return;
  downloadingVideos = true;
  const urls = DEMO_SLUGS.map((s) => `/demos/${s}.mp4`);
  const total = urls.length;

  try {
    const cache = await caches.open(MEDIA_CACHE);
    let cachedCount = 0;

    for (const url of urls) {
      if (await cache.match(url, { ignoreSearch: true })) {
        cachedCount += 1;
      }
    }
    await broadcastProgress(cachedCount, total, cachedCount === total ? 'done' : 'downloading');
    if (cachedCount === total) {
      downloadingVideos = false;
      return;
    }

    for (let i = 0; i < urls.length; i += batchSize) {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        await broadcastProgress(cachedCount, total, 'paused');
        downloadingVideos = false;
        return;
      }

      const batch = urls.slice(i, i + batchSize);
      await Promise.all(
        batch.map(async (url) => {
          try {
            const existing = await cache.match(url, { ignoreSearch: true });
            if (existing) return;
            const res = await fetch(url);
            if (res && res.status === 200) {
              await cache.put(url, res);
              cachedCount += 1;
            }
          } catch {
            // Pause gracefully on network error
          }
        })
      );

      await broadcastProgress(cachedCount, total, cachedCount >= total ? 'done' : 'downloading');
      await sleep(250);
    }
  } finally {
    downloadingVideos = false;
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(APP_CACHE)
      .then((cache) => cache.addAll(APP_SHELL))
      .catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  // Delete only old APP caches; never delete MEDIA_CACHE (codeshinobi-media)
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== APP_CACHE && k !== MEDIA_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'START_VIDEO_DOWNLOAD') {
    const batchSize = event.data.batchSize === 4 ? 4 : 2;
    event.waitUntil(downloadVideosInBatches(batchSize));
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/.well-known/')) return;

  // Gym demo thumbnails -> APP_CACHE; Gym demo videos -> long-lived MEDIA_CACHE
  if (url.pathname.startsWith('/demos/') && !url.pathname.startsWith('/demos/thumbs/')) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(async (cache) => {
        const cached = await cache.match(req, { ignoreSearch: true });
        if (cached) return cached;

        const networkRes = await fetch(req);
        const ct = networkRes?.headers?.get('content-type') || '';
        if (networkRes && networkRes.status === 200 && !ct.includes('text/html')) {
          cache.put(req, networkRes.clone());
        }
        return networkRes;
      })
    );
    return;
  }

  // App images, icons, anatomy, and hashed Vite JS/CSS -> versioned APP_CACHE (cache-first)
  const isAppAsset =
    url.pathname.startsWith('/demos/thumbs/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/muscle-anatomy.webp' ||
    url.pathname.startsWith('/assets/');

  if (isAppAsset) {
    event.respondWith(
      caches.open(APP_CACHE).then(async (cache) => {
        const cached = await cache.match(req, { ignoreSearch: true });
        if (cached) return cached;

        const networkRes = await fetch(req);
        const ct = networkRes?.headers?.get('content-type') || '';
        if (networkRes && networkRes.status === 200 && !ct.includes('text/html')) {
          cache.put(req, networkRes.clone());
        }
        return networkRes;
      })
    );
    return;
  }

  // Navigation / HTML: Network-first with offline cache fallback
  if (req.mode === 'navigate' || url.pathname === '/' || url.pathname === '/manifest.webmanifest') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(APP_CACHE).then((c) => c.put(req, copy));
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
