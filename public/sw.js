/* CarWo Mieter-App – Service Worker
 * Navigations: Network-First (+ Offline-Fallback)
 * Statische Assets: Cache-First
 * YouTube & Supabase: Bypass (kein Cache)
 */
const CACHE_NAME = "carwo-shell-v3";
const OFFLINE_URL = "/offline";

const PRECACHE_URLS = [
  "/",
  "/login",
  "/dashboard",
  "/dashboard/videos",
  "/dashboard/vehicle",
  "/dashboard/service",
  "/offline",
  "/manifest.webmanifest",
  "/icon-192x192.png",
  "/icon-512x512.png",
  "/apple-touch-icon.png",
  "/carwo-icon.png",
  "/carwo-logo-weiss.png",
  "/karte-standort.png",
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

self.addEventListener("push", (event) => {
  let payload = { title: "CarWo", body: "Neue Nachricht von CarWo", url: "/dashboard" };
  try {
    if (event.data) {
      const parsed = event.data.json();
      payload = {
        title: parsed.title || payload.title,
        body: parsed.body || payload.body,
        url: parsed.url || payload.url,
      };
    }
  } catch {
    try {
      const text = event.data && event.data.text ? event.data.text() : "";
      if (text) payload.body = text;
    } catch {
      /* ignore */
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: "/icon-192x192.png",
      badge: "/icon-192x192.png",
      data: { url: payload.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl =
    (event.notification.data && event.notification.data.url) || "/dashboard";

  event.waitUntil(
    (async () => {
      const absolute = new URL(targetUrl, self.location.origin).href;
      const clientsList = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      for (const client of clientsList) {
        if ("focus" in client) {
          await client.focus();
          if ("navigate" in client) {
            try {
              await client.navigate(absolute);
            } catch {
              /* ignore */
            }
          }
          return;
        }
      }

      if (self.clients.openWindow) {
        await self.clients.openWindow(absolute);
      }
    })(),
  );
});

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
