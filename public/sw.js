/* CarWo Mieter-App – Service Worker
 * Navigations: Network-First (+ Offline-Fallback)
 * Statische Assets: Cache-First
 * YouTube & Supabase: Bypass (kein Cache)
 */
const CACHE_NAME = "carwo-shell-v2";
const OFFLINE_URL = "/offline";

const PRECACHE_URLS = [
  "/",
  "/login",
  "/dashboard",
  "/offline",
  "/manifest.webmanifest",
  "/icon-192x192.png",
  "/icon-512x512.png",
  "/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
      .catch(() => undefined),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) return caches.delete(key);
            return undefined;
          }),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function shouldBypass(url) {
  const host = url.hostname;
  if (
    host.includes("youtube.com") ||
    host.includes("youtu.be") ||
    host.includes("ytimg.com") ||
    host.includes("googlevideo.com")
  ) {
    return true;
  }
  if (host.includes("supabase.co") || host.includes("supabase.in")) {
    return true;
  }
  return false;
}

function isNavigationRequest(request) {
  if (request.mode === "navigate") return true;
  const accept = request.headers.get("accept") || "";
  return accept.includes("text/html");
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Externe Streams / API nie vom SW abfangen
  if (shouldBypass(url)) return;

  // Nur same-origin
  if (url.origin !== self.location.origin) return;

  // HTML / Navigations: Network-First
  if (isNavigationRequest(request)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || caches.match(OFFLINE_URL);
        }),
    );
    return;
  }

  // Statische Assets: Cache-First
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;

      return fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(OFFLINE_URL));
    }),
  );
});
