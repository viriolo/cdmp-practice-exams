// Versioned app-shell cache: install as a unit and retain offline practice.
const CACHE = 'cdmp-practice-v8';
const FILES = ['./', 'index.html', 'style.css', 'questions.js', 'mock-questions.js', 'lessons.js', 'choice-notes.js', 'mock-d.js', 'book-cases.js','book-guide.js','study-engine.js', 'tutor.js', 'pattern-cases.js', 'concept-links.js', 'book-patterns.js','concept-map.js', 'patterns.js','coverage.js', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name !== CACHE && name.startsWith('cdmp-practice')) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const path = new URL(e.request.url).pathname;
  const files = FILES.map(f => new URL(f, self.registration.scope).pathname);
  if (!files.includes(path) && e.request.mode !== 'navigate') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const old = await cache.match(e.request, { ignoreSearch: true });
    return old || (e.request.mode === 'navigate' && await cache.match('./')) || fetch(e.request);
  })());
});
