const CACHE = "chew-therapy-v3-ee9b62d964bf";
const ASSETS = [
  "./",
  "index.html",
  "style.css",
  "js/data.js",
  "js/audio.js",
  "js/main.js",
  "icon.png",
  "icon-dark.png",
  "manifest.webmanifest",
];
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(ASSETS))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request).then(
      (hit) =>
        hit ||
        fetch(e.request)
          .then((res) => {
            if (res && res.ok && (res.type === "basic" || res.type === "default")) {
              const copy = res.clone();
              caches
                .open(CACHE)
                .then((c) => c.put(e.request, copy))
                .catch(() => {});
            }
            return res;
          })
          .catch(() => caches.match("index.html")),
    ),
  );
});
