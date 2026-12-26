/* ÇRS Acil & Pediatri Konsültasyon Cep Atlası — Çevrimdışı PWA Service Worker
   Yalnızca kendi statik varlıklarını önbelleğe alır; hiçbir hasta/form verisi tutmaz. */
const CACHE_PREFIX = 'crs-acil-konsultasyon-';
const CACHE_NAME = CACHE_PREFIX + 'v2026-12-guvenlik-5';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './rehber.css',
  './rehber.js',
  './manifest.webmanifest',
  './favicon.svg',
  './kapak.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (!PRECACHE_ASSETS.some(path => new URL(path, self.registration.scope).href === url.href)) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(cache => cache.match(event.request)).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
});
