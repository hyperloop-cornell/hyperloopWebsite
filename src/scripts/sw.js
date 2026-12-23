// Pages come from the network, with the saved copy as the offline fallback. Versioned files (?v=…) never
// change, so they come from the cache. PRECACHE is filled in by the build.
const PAGES = "hl-pages";
const ASSETS = "hl-assets";

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== PAGES && key !== ASSETS) await caches.delete(key);
    await self.clients.claim();
  })());
});

async function saveAsset(request, response) {
  const cache = await caches.open(ASSETS);
  await cache.delete(request, { ignoreSearch: true }); // older versions of the same file
  await cache.put(request, response);
}

async function page(e) {
  const cache = await caches.open(PAGES);
  try {
    const response = await fetch(e.request);
    if (response.ok) e.waitUntil(cache.put(e.request, response.clone()));
    return response;
  } catch (err) {
    const saved = await cache.match(e.request, { ignoreSearch: true });
    if (saved) return saved;
    throw err;
  }
}

async function asset(e) {
  const saved = await caches.match(e.request, { cacheName: ASSETS });
  if (saved) return saved;
  const response = await fetch(e.request);
  if (response.ok) e.waitUntil(saveAsset(e.request, response.clone()));
  return response;
}

self.addEventListener("fetch", e => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin || request.headers.has("range")) return;
  if (request.mode === "navigate") e.respondWith(page(e));
  else if (url.searchParams.has("v") && !/\.(mp4|pdf)$/.test(url.pathname)) e.respondWith(asset(e));
});

self.addEventListener("message", e => {
  if (e.data !== "precache") return;
  e.waitUntil(Promise.all(PRECACHE.map(async url => {
    const isPage = !url.includes("?v=");
    const cache = await caches.open(isPage ? PAGES : ASSETS);
    if (await cache.match(url)) return;
    const response = await fetch(url).catch(() => null);
    if (!response?.ok) return;
    if (isPage) await cache.put(url, response);
    else await saveAsset(url, response);
  })));
});
