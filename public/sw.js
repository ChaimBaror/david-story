/* Sipurei Dod service worker — careful caching.
 * Policy mirrors src/lib/pwa.ts cacheStrategyFor():
 * - /api/ and /admin: network only (fresh/private)
 * - navigations: network-first, cache + /offline fallback
 * - /_next/static + icons: cache-first (content-hashed)
 * - media (images/audio): stale-while-revalidate, capped
 * Cross-origin requests are left alone entirely.
 */
const VERSION = "v1";
const SHELL_CACHE = `sipurei-shell-${VERSION}`;
const RUNTIME_CACHE = `sipurei-runtime-${VERSION}`;
const MEDIA_CACHE = `sipurei-media-${VERSION}`;
const MEDIA_LIMIT = 300;
const PRECACHE = ["/offline", "/icons/192", "/icons/512"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(PRECACHE)),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => ![SHELL_CACHE, RUNTIME_CACHE, MEDIA_CACHE].includes(key))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function trimCache(name, limit) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (const key of keys.slice(0, Math.max(0, keys.length - limit))) {
    await cache.delete(key);
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || caches.match("/offline");
        }),
    );
    return;
  }

  const isStatic =
    url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/");
  const isMedia = /\.(?:svg|png|jpg|jpeg|webp|mp3|b64|woff2?)$/i.test(url.pathname);

  if (isStatic) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            const copy = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
            return response;
          }),
      ),
    );
    return;
  }

  if (isMedia) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((response) => {
            if (response.ok) {
              cache.put(request, response.clone());
              trimCache(MEDIA_CACHE, MEDIA_LIMIT);
            }
            return response;
          })
          .catch(() => cached);
        return cached || network;
      }),
    );
  }
});
