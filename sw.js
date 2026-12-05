/* Matikkapelit — Offline PWA Service Worker
 * Core app shell: Stale-While-Revalidate
 * Media (/img/ and /fonts/): Precached and served Cache-First
 */
const CACHE_NAME = 'matikkapelit-cache-v17';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  './shared/palette.css',
  './shared/style.css',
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
  './games/lukusuora/app.js'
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

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll([...CORE_ASSETS, ...MEDIA_ASSETS]))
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

  const isMedia = /\/(img|fonts)\//.test(url.pathname);

  if (isMedia) {
    // Cache-First for static illustrations and fonts
    event.respondWith(
      caches.open(CACHE_NAME).then(async cache => {
        const cached = await cache.match(req);
        if (cached) return cached;
        const res = await fetch(req);
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      })
    );
  } else {
    // Stale-While-Revalidate for core app shell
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
  }
});
