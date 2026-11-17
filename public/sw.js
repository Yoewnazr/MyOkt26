/* MyOkt26 Service Worker
 * Lightweight, dependency-free offline shell. Strategy:
 *   - App-shell assets (navigation requests & document/HTML) → network-first,
 *     falling back to /offline.html when the network is unavailable.
 *   - Static assets (_next/static, icons) → cache-first with a background
 *     network refresh (stale-while-revalidate).
 * Deliberately does NOT cache dynamic API/data routes, so it never interferes
 * with Next.js App Router caching or authenticated data.
 */

const CACHE_NAME = "myokt26-shell-v1";
const OFFLINE_URL = "/offline.html";

const PRECACHE = [OFFLINE_URL, "/manifest.json", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Only handle same-origin GET requests; ignore auth/data API calls.
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // Never intercept Supabase or API calls — let them hit the network.
  if (url.pathname.startsWith("/rest/") || url.pathname.startsWith("/auth/")) {
    return;
  }

  const isNavigation = request.mode === "navigate";

  if (isNavigation) {
    event.respondWith(
      fetch(request).catch(() => caches.match(OFFLINE_URL))
    );
    return;
  }

  // Static assets: cache-first with background refresh.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
