const CACHE = 's1-2a-v1';
const SHELL = ['./', 'index.html', 'manifest.json', 'files.json', 'data/courses.json', 'data/text.json', 'data/qcm.json', 'data/rappels.json', 'data/pdfs.json', 'data/marges.json', 'pdf.js', 'c/view.css', 'c/view.js', 'icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
/* Mises à jour dès la première ouverture : au lancement, on lit files.json sur le réseau (3 s au plus).
   Si sa version a changé, les fichiers listés dans « chg » sont « périmés » : le réseau passe d'abord, le cache sert de secours. */
const ETAT = 'maj.json', wait = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(n, ms))]);
const nom = u => new URL(u).pathname.slice(new URL(self.registration.scope).pathname.length) || 'index.html';
const lire = async c => { try { return await (await c.match(ETAT)).json(); } catch { return { v: 0, p: [] }; } };
const ecrire = (c, e) => c.put(ETAT, new Response(JSON.stringify(e)));
let file = Promise.resolve(); const tour = f => file = file.then(f, f); // une écriture de l'état à la fois
async function verifier(c) {
  const r = await fetch('files.json', { cache: 'no-store' }); if (!r.ok) return;
  const copie = r.clone(), F = await r.json();
  await tour(async () => {
    const e = await lire(c); if (e.v === F.v) return;
    const p = new Set(e.p); for (const [k, l] of Object.entries(F.chg || {})) if (+k > e.v) l.forEach(x => p.add(x));
    await c.put('files.json', copie); await ecrire(c, { v: F.v, p: [...p] });
  });
}
async function neuf(c, r, n) { // copie fraîche, puis le fichier n'est plus périmé
  const x = await fetch(r.url, { cache: 'reload' }); if (!x.ok) throw 0;
  await c.put(r, x.clone()); await tour(async () => { const e = await lire(c); if (e.p.includes(n)) await ecrire(c, { v: e.v, p: e.p.filter(y => y !== n) }); });
  return x;
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.cache === 'no-store') return; // vérification de version : toujours le réseau
  const n = nom(r.url);
  if (/^(v\/[^/]+\.mp4|pdf\/[^/]+\.pdf)$/.test(n)) return; // vidéos et PDF : lecture directe (requêtes partielles), hors du cache
  e.respondWith(caches.open(CACHE).then(async c => {
    if (r.destination === 'document') { const t = verifier(c); e.waitUntil(t.catch(() => {})); await wait(t, 3000).catch(() => {}); }
    const hit = await c.match(r, { ignoreSearch: true });
    if (hit) {
      if ((await lire(c)).p.includes(n)) { const t = neuf(c, r, n); e.waitUntil(t.catch(() => {})); try { return await wait(t, 8000); } catch { return hit; } }
      if (/\.(html|json|js|css)$|\/$/.test(new URL(r.url).pathname)) e.waitUntil(fetch(r).then(x => x.ok && c.put(r, x)).catch(() => {}));
      return hit;
    }
    try { const x = await fetch(r); if (x.ok) c.put(r, x.clone()); return x; }
    catch { return (r.mode === 'navigate' && await c.match('index.html')) || new Response('Hors ligne : contenu pas encore téléchargé', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }
  }));
});
