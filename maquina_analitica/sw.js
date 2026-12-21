/* Service worker de La Máquina Analítica (versión DarkGoldenRod)
   - Páginas: primero la red (para recibir cambios) y, sin conexión, la copia guardada.
   - Python (Pyodide) y tipografías: se guardan la primera vez y después salen del móvil. */
const CACHE = 'maquina-analitica-DarkGoldenRod';
const PAGINAS = ["maquina_analitica.html","examen.html","../laberinto_python.html","taller_python.html","tribunal_boole.html","telar_lovelace.html","bletchley_turing.html","mark2_hopper.html","manifest.webmanifest","icono-192.png","icono-512.png"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PAGINAS)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('maquina-analitica-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const ES_RECURSO = u => /cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com|\/pyodide\//.test(u);
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (ES_RECURSO(req.url)){
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req, { ignoreVary:true });
      if (hit) return hit;
      const r = await fetch(req);
      if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone());
      return r;
    }));
    return;
  }
  if (new URL(req.url).origin === location.origin){
    e.respondWith(fetch(req).then(r => { if (r.ok){ const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; })
      .catch(() => caches.match(req, { ignoreSearch:true })));
  }
});
