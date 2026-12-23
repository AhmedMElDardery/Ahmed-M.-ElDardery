const CACHE_NAME = 'cv-cache-v4';
const urlsToCache = [
  './',
  './index.html',
  './ats-cv.html',
  './manifest.json',
  './css/style.css?v=3',
  './css/fonts-ar.css',
  './css/fonts-en.css',
  './js/script.js?v=3',
  './assets/favicon.png',
  './assets/images/profile.jpg',
  './assets/fonts/intro-demo-black-caps.woff'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request).catch(async () => {
      const cached = await caches.match(event.request, { ignoreSearch: true });
      if (cached) return cached;
      if (event.request.mode === 'navigate') {
        const fallback = await caches.match('./index.html');
        if (fallback) return fallback;
      }
      return Response.error();
    })
  );
});
