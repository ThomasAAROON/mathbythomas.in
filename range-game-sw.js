// Service worker for the Nifty Range Challenge page only (scope /range-game).
// Network first: a fresh page (new monthly data) when online, the last saved copy when offline.
const CACHE = "range-game-v1";
const FILES = ["/range-game.html", "/range-icon-192.png", "/range-icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    const copy = res.clone();
    if (res.ok) caches.open(CACHE).then(c => c.put(r.url.split("?")[0], copy));
    return res;
  }).catch(() => caches.match(r.url.split("?")[0]).then(m => m || caches.match("/range-game.html"))));
});
