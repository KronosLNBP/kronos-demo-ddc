// Service worker de KronosMedicine: modo sin conexión (pedido de Manuel, 27 dic 2026).
// 1) Guarda lo que el alumno ya abrió (páginas, cursos, estilos, scripts, imágenes) para que, si se va la conexión,
//    pueda seguir avanzando un rato con lo que ya cargó.
// 2) Los cursos descargados con el botón "Descargar para estudiar sin conexión" viven en la caché "kronos-cursos"
//    (la llena assets/js/offline.js desde la página) y se sirven desde aquí.
// No guarda videos (pesan mucho y se piden por partes) ni las llamadas a Firebase (sesión y base de datos).
const VERSION = 'kronos-v1';
const RUNTIME = VERSION + '-runtime';
const CURSOS = 'kronos-cursos';
const CDN = ['www.gstatic.com', 'cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('kronos-v') && !k.startsWith(VERSION)).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

const esVideo = (url, req) => /\.(mp4|webm|mov|m4a|mp3)$/i.test(url.pathname) || req.headers.has('range');

async function guardar(req, res) {
  if (!res || !(res.ok || res.type === 'opaque')) return;
  try { const c = await caches.open(RUNTIME); await c.put(req, res); } catch (e) { /* cuota llena */ }
}

async function desdeCache(req, ignorarQuery) {
  return (await caches.match(req)) || (ignorarQuery ? await caches.match(req, { ignoreSearch: true }) : undefined);
}

// Primero la red (con límite de espera) y, si falla o tarda, la copia guardada.
async function redPrimero(req, ignorarQuery) {
  const red = fetch(req).then((res) => { guardar(req, res.clone()); return res; });
  const limite = new Promise((ok) => setTimeout(ok, 4000, null));
  try {
    const res = await Promise.race([red, limite]);
    if (res) return res;
    const copia = await desdeCache(req, ignorarQuery);
    return copia || await red;
  } catch (e) {
    const copia = await desdeCache(req, ignorarQuery);
    if (copia) return copia;
    if (req.mode === 'navigate') return (await caches.match('index.html', { ignoreSearch: true })) || Response.error();
    return Response.error();
  }
}

// Primero la copia guardada (archivos que no cambian: librerías con versión, imágenes, PDF).
async function cachePrimero(req) {
  const copia = await caches.match(req);
  if (copia) return copia;
  const res = await fetch(req);
  guardar(req, res.clone());
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const mismo = url.origin === self.location.origin;
  if (!mismo && !CDN.includes(url.hostname)) return; // Firebase (sesión, Firestore), Stripe, etc.: siempre por red
  if (esVideo(url, req)) return;
  if (!mismo) { e.respondWith(cachePrimero(req)); return; }
  if (req.mode === 'navigate' || /\.html$/i.test(url.pathname) || url.pathname.endsWith('/')) { e.respondWith(redPrimero(req, true)); return; }
  if (/\.(json|js|css)$/i.test(url.pathname)) { e.respondWith(redPrimero(req, false)); return; }
  if (/\.(png|jpe?g|webp|gif|svg|pdf|woff2?|ico)$/i.test(url.pathname)) { e.respondWith(cachePrimero(req)); return; }
});
