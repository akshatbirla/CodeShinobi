import { GYM_EXERCISES } from '../data/gymData';

export const MEDIA_CACHE_NAME = 'codeshinobi-media';
export const TOTAL_GYM_VIDEOS = GYM_EXERCISES.length;

interface NetworkInformationLike {
  saveData?: boolean;
  type?: string;
  effectiveType?: string;
}

export function isUnmeteredWifi(): boolean {
  const nav = navigator as Navigator & { connection?: NetworkInformationLike };
  const conn = nav.connection;
  if (!conn) return true;
  if (conn.saveData) return false;
  if (conn.type === 'cellular') return false;
  if (
    conn.effectiveType === '2g' ||
    conn.effectiveType === '3g' ||
    conn.effectiveType === 'slow-2g'
  ) {
    return false;
  }
  return true;
}

export async function getCachedGymVideoCount(): Promise<number> {
  if (typeof caches === 'undefined') return 0;
  try {
    const cache = await caches.open(MEDIA_CACHE_NAME);
    let count = 0;
    for (const ex of GYM_EXERCISES) {
      const match = await cache.match(`/demos/${ex.slug}.mp4`, { ignoreSearch: true });
      if (match) count += 1;
    }
    return count;
  } catch {
    return 0;
  }
}

export async function triggerGymVideoDownload(
  onProgress?: (cached: number, total: number, status: 'downloading' | 'paused' | 'done') => void
) {
  const batchSize = window.innerWidth >= 768 ? 4 : 2;
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: 'START_VIDEO_DOWNLOAD',
      batchSize,
    });
    return;
  }

  // Fallback if SW isn't controlling yet: download directly into MEDIA_CACHE_NAME
  if (typeof caches === 'undefined') return;
  const cache = await caches.open(MEDIA_CACHE_NAME);
  const urls = GYM_EXERCISES.map((ex) => `/demos/${ex.slug}.mp4`);
  let cachedCount = await getCachedGymVideoCount();
  onProgress?.(cachedCount, urls.length, cachedCount === urls.length ? 'done' : 'downloading');
  if (cachedCount === urls.length) return;

  for (let i = 0; i < urls.length; i += batchSize) {
    if (!navigator.onLine) {
      onProgress?.(cachedCount, urls.length, 'paused');
      return;
    }
    const batch = urls.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (url) => {
        try {
          const existing = await cache.match(url, { ignoreSearch: true });
          if (existing) return;
          const res = await fetch(url);
          if (res.ok) {
            await cache.put(url, res);
            cachedCount += 1;
          }
        } catch {
          // Ignore network error
        }
      })
    );
    onProgress?.(cachedCount, urls.length, cachedCount >= urls.length ? 'done' : 'downloading');
    await new Promise((r) => setTimeout(r, 250));
  }
}
