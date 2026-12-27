/* Téléchargement des PDF. data/pdfs.json : {id: [taille en Mo, adresse du même PDF dans la version Claude]}
   - ordinateur, Android : téléchargement classique
   - iPhone, iPad : feuille de partage (« Enregistrer dans Fichiers »), car l'application installée ignore les téléchargements
   - version Claude : enregistrement par Claude (capacité « downloads ») */
const PSITE = 'https://aymanajry.github.io/s1-2a-medecine/', PCL = !/(github\.io|localhost|^127\..*)$/.test(location.hostname);
const PIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
let PDFS; const loadPdf = async () => PDFS ||= await fetch('data/pdfs.json').then(r => r.json()).catch(() => ({}));
const pmo = x => String(x).replace('.', ',') + ' Mo', pname = c => c.t.replace(/[\\/:*?"<>|]+/g, ' -').replace(/\s+/g, ' ').trim() + '.pdf';
async function pget(c){ const r = await fetch(PCL ? PDFS[c.id][1] : `pdf/${c.id}.pdf`); if (!r.ok) throw Error('réseau'); return r.blob(); }
let psay; function pmsg(t, href){ // message en bas de l'écran
  if (!psay) { psay = document.createElement('div'); psay.setAttribute('role', 'status'); psay.style.cssText = 'position:fixed;left:12px;right:12px;bottom:16px;z-index:99;max-width:520px;margin:auto;padding:14px 16px;border-radius:12px;background:#12121a;color:#f6ead2;border:1px solid #d9b45a;font-size:15px;line-height:1.4'; psay.onclick = () => psay.hidden = true; document.body.append(psay); }
  psay.textContent = t; psay.hidden = false; if (href) { const a = document.createElement('a'); a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = ' Ouvrir sur le site'; a.style.color = '#f0d48a'; psay.append(a); }
  clearTimeout(pmsg.t); if (!href) pmsg.t = setTimeout(() => psay.hidden = true, 8000);
}
function pbtn(cls, lab, aria, make, name, page){ // make(dire) → Blob
  const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = lab; b.setAttribute('aria-label', aria);
  let file = null, busy = false;
  const share = async () => { try { await navigator.share({files: [file]}); file = null; b.textContent = lab; } catch (e) { if (e.name === 'AbortError') { file = null; b.textContent = lab; } else { b.textContent = 'Enregistrer'; pmsg('Le PDF est prêt : touche « Enregistrer », puis « Enregistrer dans Fichiers ».'); } } };
  b.onclick = async () => {
    if (busy) return; if (file) return share();
    busy = true; b.textContent = 'Préparation…';
    try {
      const data = await make(t => b.textContent = t);
      if (PCL) {
        const d = await Promise.race([window.claude?.use?.('downloads'), new Promise(r => setTimeout(r, 15000, null))]);
        if (!d) pmsg('Le téléchargement n’est pas disponible dans cette fenêtre.', page);
        else await d.save({filename: name, data});
        b.textContent = lab;
      } else {
        const f = new File([data], name, {type: name.endsWith('.zip') ? 'application/zip' : 'application/pdf'});
        if (PIOS && navigator.canShare?.({files: [f]})) { file = f; await share(); }
        else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); b.textContent = lab; }
      }
    } catch (e) { b.textContent = lab; if (e?.code !== 'declined') pmsg(e?.code === 'rate_limited' ? 'Une demande est déjà ouverte : réponds-y, puis réessaie.' : 'Le téléchargement n’a pas abouti.', page); }
    busy = false;
  };
  return b;
}
const pone = (c, cls, lab) => pbtn(cls, lab, `Télécharger ${c.t} en PDF, ${pmo(PDFS[c.id][0])}`, () => pget(c), pname(c), `${PSITE}pdf/${c.id}.pdf`);
function crc32(u){ const T = crc32.t ||= Uint32Array.from({length: 256}, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n; }); let c = -1; for (let i = 0; i < u.length; i++) c = T[(c ^ u[i]) & 255] ^ c >>> 8; return ~c >>> 0; }
async function zipPdf(cs, say){ // archive sans compression : les PDF sont déjà compressés
  const parts = [], dir = []; let off = 0, i = 0;
  const head = (f, end) => { const b = new DataView(new ArrayBuffer(end ? 46 : 30)); b.setUint32(0, end ? 0x02014b50 : 0x04034b50, true); let o = 4; if (end) { b.setUint16(o, 20, true); o += 2; }
    [[20,2],[0x800,2],[0,2],[0,2],[33,2],[f.crc,4],[f.n,4],[f.n,4],[f.nm.length,2]].forEach(([v, l]) => { l === 2 ? b.setUint16(o, v, true) : b.setUint32(o, v, true); o += l; }); if (end) b.setUint32(42, f.off, true); return b.buffer; };
  for (const c of cs) { say(`Préparation… ${++i} / ${cs.length}`); const p = await pget(c), u = new Uint8Array(await p.arrayBuffer());
    const f = {nm: new TextEncoder().encode(String(i).padStart(2, '0') + ' ' + pname(c)), crc: crc32(u), n: u.length, off};
    parts.push(head(f), f.nm, p); off += 30 + f.nm.length + f.n; dir.push(f); }
  const st = off; dir.forEach(f => { parts.push(head(f, 1), f.nm); off += 46 + f.nm.length; });
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, dir.length, true); e.setUint16(10, dir.length, true); e.setUint32(12, off - st, true); e.setUint32(16, st, true); parts.push(e.buffer);
  return new Blob(parts, {type: 'application/zip'});
}
async function subjPdf(k, all, nom){ // page d'une matière
  await loadPdf(); const cs = all.filter(c => PDFS[c.id]), q = document.getElementById('subjq'); if (!cs.length || !q || location.hash !== '#m-' + k) return;
  document.querySelectorAll('.row').forEach(r => { const h = r.querySelector('h3 a')?.getAttribute('href').slice(3), c = cs.find(x => x.id === h); if (c) r.querySelector('.acts').append(pone(c, 'btn', '⤓ PDF')); });
  const n = Math.round(cs.reduce((t, c) => t + PDFS[c.id][0], 0)), b = pbtn('btn', `⤓ Tous les PDF (${n} Mo)`, 'Télécharger tous les PDF de la matière', say => zipPdf(cs, say), nom + ' - PDF.zip', `${PSITE}#m-${k}`);
  b.style.marginTop = '8px'; q.after(' ', b);
}
async function pdfCourse(c){ // page d'un cours
  await loadPdf(); const z = document.querySelector('.cbar .status');
  if (PDFS[c.id] && z && !z.querySelector('.pdfl') && document.querySelector('.cbar h1')?.textContent === c.t) z.append(pone(c, 'tg pdfl', `⤓ PDF · ${pmo(PDFS[c.id][0])}`));
}
