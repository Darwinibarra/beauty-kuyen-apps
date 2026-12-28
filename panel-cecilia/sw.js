// Service worker minimo: permite instalar la app y abrirla sin conexion (solo la interfaz;
// los reportes siempre necesitan que cargues un Excel manualmente).
const CACHE_NAME = 'panel-cecilia-shell-v10';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

// Red primero: la app siempre toma la version publicada mas reciente; el cache solo se usa sin conexion.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(resp => {
      // solo cachea copias de nuestro propio origen; las librerias de CDN (xlsx, Chart.js, jsPDF)
      // siempre se piden frescas a la red para no quedar con versiones desactualizadas
      if (resp.ok && e.request.url.startsWith(self.location.origin)) {
        const clone = resp.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, clone));
      }
      return resp;
    }).catch(() => caches.match(e.request))
  );
});
