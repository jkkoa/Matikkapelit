/* Matikkapelit — Offline PWA Service Worker
 * Versioned Cache-First for precached static assets (zero per-navigation network storms)
 * Instant cached HTML + non-blocking background revalidation on document navigations
 */
const CACHE_NAME = 'matikkapelit-cache-v29';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  './shared/palette.css',
  './shared/style.css',
  './shared/math.css',
  './shared/games.js',
  './shared/scheduler.js',
  './shared/quantities.js',
  './shared/ui.js',
  './shared/hub-icons.js',
  './games/subitisaatio/',
  './games/subitisaatio/index.html',
  './games/subitisaatio/style.css',
  './games/subitisaatio/app.js',
  './games/lukumaarien-vertailu/',
  './games/lukumaarien-vertailu/index.html',
  './games/lukumaarien-vertailu/style.css',
  './games/lukumaarien-vertailu/app.js',
  './games/lukusuora/',
  './games/lukusuora/index.html',
  './games/lukusuora/style.css',
  './games/lukusuora/app.js',
  './games/lukujonot/',
  './games/lukujonot/index.html',
  './games/lukujonot/style.css',
  './games/lukujonot/app.js',
  './games/sarjoittaminen/',
  './games/sarjoittaminen/index.html',
  './games/sarjoittaminen/style.css',
  './games/sarjoittaminen/app.js'
];

const MEDIA_ASSETS = [
  './fonts/andika-regular.woff2',
  './fonts/andika-bold.woff2',
  './img/hands/hand-1.webp',
  './img/hands/hand-2.webp',
  './img/hands/hand-3.webp',
  './img/hands/hand-4.webp',
  './img/hands/hand-5.webp'
];

let cachePromise = null;
function getCache() {
  if (!cachePromise) {
    cachePromise = caches.open(CACHE_NAME);
  }
  return cachePromise;
}

self.addEventListener('install', event => {
  event.waitUntil(
    getCache().then(cache => cache.addAll([...CORE_ASSETS, ...MEDIA_ASSETS]))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isDocument = req.mode === 'navigate'
    || req.destination === 'document'
    || url.pathname.endsWith('/')
    || url.pathname.endsWith('.html');

  event.respondWith(
    getCache().then(async cache => {
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) {
        if (isDocument) {
          event.waitUntil(
            fetch(req).then(res => {
              if (res && res.ok) return cache.put(req, res.clone());
            }).catch(() => {})
          );
        }
        return cached;
      }

      const res = await fetch(req);
      if (res && res.ok) {
        event.waitUntil(cache.put(req, res.clone()));
      }
      return res;
    })
  );
});
