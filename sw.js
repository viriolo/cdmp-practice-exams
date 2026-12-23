// Keeps a copy of the app on the device so it opens without internet.
// It tries the network first, so updates arrive as soon as you are online.
const CACHE = 'cdmp-practice';
const FILES = ['./', 'index.html', 'style.css', 'questions.js', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), old = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!old) return net;
    // On a slow connection, use the saved copy after 2.5 seconds
    return Promise.race([net.catch(() => old), new Promise(ok => setTimeout(ok, 2500, old))]);
  })());
});
