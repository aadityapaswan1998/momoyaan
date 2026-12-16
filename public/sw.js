const CACHE_NAME = 'momoyaan-shell-v2';
const APP_ROOT = new URL('./', self.location).href;
const PRECACHE_URLS = [
  './index.html',
  './manifest.webmanifest',
  './favicon.svg',
  './apple-touch-icon.png',
  './momoyaan-icon-192.png',
  './momoyaan-icon-512.png',
  './momoyaan-maskable-icon-512.png',
  './momoyaan-logo.jpg',
].map((path) => new URL(path, self.location).href);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const response = await fetch(APP_ROOT, { cache: 'reload' });
    if (!response.ok) throw new Error(`App shell request failed with ${response.status}.`);

    const html = await response.clone().text();
    const appAssets = Array.from(
      html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g),
      (match) => new URL(match[1], APP_ROOT),
    )
      .filter((url) => url.origin === self.location.origin)
      .map((url) => url.href);
    const cache = await caches.open(CACHE_NAME);

    await cache.put(APP_ROOT, response);
    await cache.addAll([...PRECACHE_URLS, ...appAssets]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames
        .filter((name) => name.startsWith('momoyaan-shell-') && name !== CACHE_NAME)
        .map((name) => caches.delete(name)),
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const requestUrl = new URL(request.url);

  if (
    request.method !== 'GET' ||
    requestUrl.origin !== self.location.origin ||
    !requestUrl.href.startsWith(APP_ROOT) ||
    requestUrl.pathname.endsWith('.pdf')
  ) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(APP_ROOT, response.clone());
        }
        return response;
      } catch {
        const cachedPage = await caches.match(APP_ROOT, { ignoreVary: true });
        if (cachedPage) return cachedPage;
        throw new Error('Momoyaan is unavailable offline and has no cached app shell.');
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cachedResponse = await caches.match(request, { ignoreVary: true });
    if (cachedResponse) return cachedResponse;

    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  })());
});
