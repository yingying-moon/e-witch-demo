/* Service Worker：网络优先 + 离线兜底
   这样每次更新代码，玩家刷新就能拿到新版；
   没网的时候才用缓存，仍然能离线玩。 */
const CACHE = "eldoria-v4-fullstory";
const ASSETS = [
  "./",
  "./index.html",
  "./story.js",
  "./game.js",
  "./manifest.json",
  "./sprites/heroine.png",
  "./sprites/mage.png",
  "./sprites/villager_m.png",
  "./sprites/villager_f.png",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(e.request).then(cached => cached || caches.match("./index.html"))
      )
  );
});
