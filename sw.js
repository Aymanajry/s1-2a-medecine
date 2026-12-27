const CACHE = 's1-2a-v1';
const SHELL = ['./', 'index.html', 'manifest.json', 'files.json', 'data/courses.json', 'data/text.json', 'data/qcm.json', 'data/rappels.json', 'data/pdfs.json', 'pdf.js', 'c/view.css', 'c/view.js', 'icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (/\/(v\/[^/]+\.mp4|pdf\/[^/]+\.pdf)$/.test(new URL(r.url).pathname)) return; // vidéos et PDF : lecture directe (requêtes partielles), hors du cache
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    if (hit) { if (/\.(html|json|js|css)$|\/$/.test(new URL(r.url).pathname)) e.waitUntil(fetch(r).then(n => n.ok && c.put(r, n)).catch(() => {})); return hit; }
    try { const n = await fetch(r); if (n.ok) c.put(r, n.clone()); return n; }
    catch { return (r.mode === 'navigate' && await c.match('index.html')) || new Response('Hors ligne : contenu pas encore téléchargé', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }
  }));
});
