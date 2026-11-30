// Cache only the game shell and bundled assets for this installation.
const CACHE_PREFIX = 'letter-weather:' + self.registration.scope + ':';
const CACHE = CACHE_PREFIX + '105';
const FILES = ['./', './index.html', './css/style.css', './js/data.js', './js/save.js', './js/audio.js', './js/scene.js', './js/game.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './fonts/dela-gothic-one.woff2', './fonts/zen-kaku-gothic-new-500.woff2', './fonts/zen-kaku-gothic-new-700.woff2', './fonts/zen-kaku-gothic-new-900.woff2', './privacy.html', './support.html'];
const ASSETS = new Set(FILES.map(file => new URL(file, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
    .map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !ASSETS.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') {
        await cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    } catch {
      const cached = await cache.match(request);
      if (cached) return cached;
      return Response.error();
    }
  })());
});
