/* Matikkapelit — Offline PWA Service Worker (Instant Stale-While-Revalidate) */
const CACHE_NAME = 'matikkapelit-cache-v12';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  './fonts/andika-regular.woff2',
  './fonts/andika-bold.woff2',
  './img/planets/subitisaatio.webp',
  './img/planets/lukumaarien-vertailu.webp',
  './img/rocket.webp',
  './img/hands/hand-1.webp',
  './img/hands/hand-2.webp',
  './img/hands/hand-3.webp',
  './img/hands/hand-4.webp',
  './img/hands/hand-5.webp',
  './img/croc/croc-open.webp',
  './img/croc/croc-equal.webp',
  './shared/palette.css',
  './shared/style.css',
  './shared/games.js',
  './shared/scheduler.js',
  './shared/quantities.js',
  './shared/ui.js',
  './games/subitisaatio/',
  './games/subitisaatio/index.html',
  './games/subitisaatio/style.css',
  './games/subitisaatio/app.js',
  './games/lukumaarien-vertailu/',
  './games/lukumaarien-vertailu/index.html',
  './games/lukumaarien-vertailu/style.css',
  './games/lukumaarien-vertailu/app.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS))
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

  // Serve immediately from cache for snappy iPad menu transitions, refresh in background
  event.respondWith(
    caches.open(CACHE_NAME).then(async cache => {
      const cached = await cache.match(req);
      const networkPromise = fetch(req).then(res => {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      }).catch(() => cached);
      return cached || networkPromise;
    })
  );
});
