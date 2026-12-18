/* GymTrack service worker – offline-ondersteuning */
const CACHE = "gymtrack-v3";
const SCOPE = new URL(self.registration.scope).pathname; // bijv. "/" of "/gymtrack/"
const PAGES = ["", "bibliotheek/", "schemas/", "training/", "voortgang/", "profiel/", "planning/", "schemas/bekijk/", "schemas/bewerk/"];
const PRECACHE = [...PAGES.map((p) => SCOPE + p), SCOPE + "manifest.webmanifest", SCOPE + "icons/icon-192.png", SCOPE + "icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => Promise.allSettled(PRECACHE.map((u) => cache.add(u)))).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes("/_next/webpack-hmr") || url.pathname.includes("__nextjs")) return;

  const immutable = url.pathname.includes("/_next/static/") && !url.pathname.includes("/development/") && self.location.hostname !== "localhost";

  if (immutable) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  // Network-first met cache-fallback
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(req, { ignoreSearch: true });
        if (hit) return hit;
        if (req.mode === "navigate") {
          const shell = await caches.match(SCOPE);
          if (shell) return shell;
        }
        return new Response("Offline", { status: 503, statusText: "Offline" });
      })
  );
});

// Tik op een melding: bestaand venster focussen en naar de juiste pagina gaan
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || SCOPE, self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url.startsWith(self.location.origin + SCOPE) && "focus" in c) {
          return c.focus().then((w) => (w && "navigate" in w ? w.navigate(target) : w));
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
