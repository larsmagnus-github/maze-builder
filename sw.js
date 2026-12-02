const CACHE = "maze-maker-v21";
const ASSETS = [
  "./",
  "index.html",
  "about.html",
  "css/about.css",
  "css/common.css",
  "css/core.css",
  "css/densities.css",
  "css/themes/dark/bg0.png",
  "css/themes/dark/dark.css",
  "css/themes/evol-blue/evol-blue.css",
  "css/themes/evol-blue/spirals.png",
  "css/themes/light/bg0.png",
  "css/themes/light/light.css",
  "css/maze.css",
  "favicon.png",
  "icon-192.png",
  "icon-512.png",
  "maze.png",
  "img/maze-square.png",
  "img/maze-circle.png",
  "img/maze-triangle.png",
  "img/maze-hexagon.png",
  "img/maze-star.png",
  "img/maze-heart.png",
  "js/omg.js",
  "js/maze.js",
  "js/tiles.js",
  "img/tiles/christmas/end.svg",
  "img/tiles/christmas/straight.svg",
  "img/tiles/christmas/corner.svg",
  "img/tiles/christmas/tee.svg",
  "img/tiles/christmas/cross.svg",
  "img/tiles/christmas/tree1.svg",
  "img/tiles/christmas/tree2.svg",
  "img/tiles/christmas/mound.svg",
  "img/tiles/christmas/gift.svg",
  "img/tiles/christmas/snowman.svg",
  "img/tiles/christmas/candy.svg",
  "img/tiles/christmas/gingerbread.svg",
  "img/tiles/christmas/bell.svg",
  "img/tiles/christmas/star.svg",
  "img/tiles/christmas/lantern.svg",
  "img/tiles/christmas/stocking.svg",
  "img/tiles/christmas/wreath.svg",
  "img/tiles/christmas/bauble.svg",
  "img/tiles/christmas/goal-sled.svg",
  "img/tiles/christmas/goal-boots.svg",
  "img/tiles/christmas/goal-hat.svg",
  "img/tiles/christmas/goal-compass.svg",
  "img/tiles/christmas/goal-map.svg",
  "img/tiles/christmas/hero-nisse.svg",
  "img/tiles/christmas/hero-elf.svg",
  "img/tiles/christmas/hero-tomte.svg",
  "img/tiles/christmas/hero-nissa.svg",
  "img/tiles/christmas/hero-frost.svg",
  "manifest.json",
];

self.addEventListener("install", (e) => {
  // "reload" bypasses the HTTP cache, so an update never caches stale files
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: "reload" })))),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  const cacheable =
    url.origin === location.origin ||
    url.hostname === "fonts.googleapis.com" ||
    url.hostname === "fonts.gstatic.com";
  if (e.request.method !== "GET" || !cacheable) return;
  // pages: the network first, so an update shows up at once; the saved copy
  // only when offline
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return res;
        })
        .catch(() =>
          caches
            .match(e.request, { ignoreSearch: true })
            .then((cached) => cached || caches.match("index.html")),
        ),
    );
    return;
  }
  // everything else: the saved copy first, the network for what is missing
  e.respondWith(
    caches.match(e.request).then(
      (cached) =>
        cached ||
        fetch(e.request)
          .then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(e.request, copy));
            }
            return res;
          })
          .catch(() => undefined),
    ),
  );
});
