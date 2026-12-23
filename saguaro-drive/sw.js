// Keeps the page and the map tiles already seen, for the parts of the park with no phone signal.
const PAGE = 'saguaro-page-1', TILES = 'saguaro-tiles-1';
self.addEventListener('install', e => e.waitUntil(caches.open(PAGE).then(c => c.add('./')).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.mode === 'navigate') e.respondWith((async () => {
    const c = await caches.open(PAGE);
    try {
      const r = await fetch(e.request, {signal: AbortSignal.timeout(5000)});
      if (r.ok) await c.put('./', r.clone());
      return r;
    } catch { return (await c.match('./')) || Response.error(); }
  })());
  else if (u.hostname === 'tile.openstreetmap.org') e.respondWith((async () => {
    const c = await caches.open(TILES), old = await c.match(e.request);
    if (old) return old;
    const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r;
  })());
});
