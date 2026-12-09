const V = "planner-v1";
const FONTS = V + "-fonts";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && k !== FONTS).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    // Network first so updates arrive; cached copy when offline.
    e.respondWith(
      fetch(r)
        .then((res) => {
          const copy = res.clone();
          caches.open(V).then((c) => c.put(r, copy));
          return res;
        })
        .catch(() => caches.match(r).then((m) => m || caches.match("./index.html")))
    );
  } else if (u.host === "fonts.googleapis.com" || u.host === "fonts.gstatic.com") {
    e.respondWith(
      caches.match(r).then(
        (m) =>
          m ||
          fetch(r).then((res) => {
            const copy = res.clone();
            caches.open(FONTS).then((c) => c.put(r, copy));
            return res;
          })
      )
    );
  }
});
