// Neptus Food service worker.
// Pages: network first, falling back to the last copy saved on this phone,
// so stock levels and order lists can still be read without connection.
// Static files (scripts, styles, fonts, images): cache first.
// Changes (form posts) always need the network; nothing is queued offline.

const VERSION = "v1";
const PAGES = `pages-${VERSION}`;
const ASSETS = `assets-${VERSION}`;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key !== PAGES && key !== ASSETS) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    /\.(?:png|webp|svg|ico|woff2?)$/.test(url.pathname);

  if (isAsset) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(ASSETS).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
    return;
  }

  if (req.mode === "navigate") {
    // Reaching the login screen (after logout) forgets saved pages, so the
    // next person on a shared phone can't read the previous account's stock.
    if (/^\/[a-z]{2}\/login/.test(url.pathname)) {
      event.waitUntil(caches.delete(PAGES));
      return;
    }
    event.respondWith(
      fetch(req)
        .then((res) => {
          // Keep only real pages, not redirects to the login screen
          if (res.ok && !res.redirected) {
            const copy = res.clone();
            caches.open(PAGES).then((c) => c.put(url.pathname, copy));
          }
          return res;
        })
        .catch(async () => {
          const hit = await caches.match(url.pathname, { cacheName: PAGES });
          if (hit) return hit;
          const locale = url.pathname.split("/")[1] || "fr";
          return (
            (await caches.match(`/${locale}/dashboard`, { cacheName: PAGES })) ||
            new Response(
              "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><body style='font-family:sans-serif;background:#0d1d42;color:#fff;display:grid;place-items:center;height:100vh;margin:0;text-align:center'><div><p style='font-size:48px;margin:0'>📶</p><p>Hors ligne · Offline · غير متصل</p></div>",
              { headers: { "Content-Type": "text/html; charset=utf-8" } },
            )
          );
        }),
    );
  }
});
