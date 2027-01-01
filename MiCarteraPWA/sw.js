const CACHE_NAME = "micartera-pwa-v23";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=21",
  "./firebase-sync.js?v=8",
  "./salud-financiera.js?v=23",
  "./app.js?v=23",
  "./manifest.webmanifest",
  "./icons/icon-192.png?v=19",
  "./icons/icon-512.png?v=19",
  "./icons/apple-touch-icon.png?v=19"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./index.html")))
  );
});
