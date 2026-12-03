// Önce ağdan dener, internet yoksa son kaydedilen sürümü açar.
// Böylece notlar sonradan değişirse güncel hali gelir.
const CACHE = "surpriz-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys()
    .then(adlar => Promise.all(adlar.filter(a => a !== CACHE).map(a => caches.delete(a))))
    .then(() => self.clients.claim())
));

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r)
      .then(res => {
        if (res.ok) { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); }
        return res;
      })
      .catch(() => caches.match(r, { ignoreSearch: true }))
  );
});
