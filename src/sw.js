/**
 * Custom service worker (no Workbox runtime) for the Makdama PWA.
 *
 * Why hand-rolled instead of generateSW: the project path contains an
 * apostrophe (`where's my mony`), which breaks Workbox's generated service
 * worker (it embeds absolute node_modules paths as JS string literals). A
 * dependency-free SW has no such imports, so it builds regardless of path.
 *
 * `self.__WB_MANIFEST` is replaced at build time (injectManifest) with the
 * precache list of hashed app-shell assets.
 */
/* eslint-env serviceworker */

const CACHE = 'makdama-v1';
const PRECACHE = (self.__WB_MANIFEST || []).map((e) => e.url);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

function cacheFirst(request) {
  return caches.match(request).then(
    (hit) =>
      hit ||
      fetch(request).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return res;
      })
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // SPA navigations → serve the cached app shell so the app opens offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() =>
        caches.match('/index.html').then((r) => r || caches.match('/'))
      )
    );
    return;
  }

  // Same-origin assets, and Google Fonts → cache-first.
  const sameOrigin = url.origin === self.location.origin;
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.host);
  if (sameOrigin || isFont) {
    event.respondWith(cacheFirst(request).catch(() => caches.match(request)));
  }
});
