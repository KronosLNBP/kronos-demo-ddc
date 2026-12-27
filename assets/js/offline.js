// Modo sin conexión (pedido de Manuel, 27 dic 2026), parecido a Duolingo o YouTube Premium:
// - Registra el service worker (sw.js), que guarda lo que ya abriste para seguir un rato sin conexión.
// - window.KronosOffline permite descargar un curso completo (texto, flash cards, exámenes, infografías y PDF)
//   para estudiarlo sin internet. El avance se guarda en este dispositivo y se sube a tu cuenta al volver la conexión.
// - Muestra un aviso discreto cuando se pierde o se recupera la conexión.
(function () {
  'use strict';
  var CACHE = 'kronos-cursos';
  var LISTA = 'kronos-descargas';
  var soportado = 'serviceWorker' in navigator && 'caches' in window;

  if (soportado) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function (e) { console.warn('Sin modo sin conexión:', e); });
    });
  }

  function leer() { try { return JSON.parse(localStorage.getItem(LISTA) || '{}') || {}; } catch (e) { return {}; } }
  function escribir(v) { try { localStorage.setItem(LISTA, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } }

  // Aviso de conexión
  var aviso = null, quitarAviso = null;
  function avisar(texto) {
    if (!document.body) return;
    if (!aviso) { aviso = document.createElement('div'); aviso.className = 'offline-aviso'; aviso.setAttribute('role', 'status'); document.body.appendChild(aviso); }
    aviso.textContent = texto; aviso.hidden = false;
    clearTimeout(quitarAviso); quitarAviso = setTimeout(function () { if (aviso) aviso.hidden = true; }, 6000);
  }
  window.addEventListener('offline', function () { avisar('📴 Sin conexión: puedes seguir con lo que ya cargó o con tus cursos descargados. Tu avance se guarda en este dispositivo.'); });
  window.addEventListener('online', function () { avisar('📶 Conexión recuperada: tu avance se está sincronizando.'); window.dispatchEvent(new CustomEvent('kronos-online')); });

  // Archivos que necesita la página del curso para funcionar sin red (los que ya cargó: estilos, scripts, Firebase…).
  function recursosDeLaPagina() {
    var urls = [];
    try {
      performance.getEntriesByType('resource').forEach(function (r) {
        var u = new URL(r.name);
        var ok = u.origin === location.origin || ['www.gstatic.com', 'cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com'].indexOf(u.hostname) >= 0;
        if (ok && !/\.(mp4|webm|mov|mp3|m4a)$/i.test(u.pathname) && !/googleapis\.com\/(google\.firestore|identitytoolkit)/.test(r.name)) urls.push(r.name);
      });
    } catch (e) { /* sin performance API */ }
    return urls;
  }

  function urlsDelCurso(id, data) {
    var u = ['curso.html?id=' + encodeURIComponent(id), 'content/' + id + '.json', 'content/plataforma.json', 'content/glosario.json', 'assets/img/logo.png'];
    (data.infografias || []).forEach(function (i) { if (i.imagen) u.push(i.imagen); });
    Object.keys(data.descargas || {}).forEach(function (k) { (data.descargas[k] || []).forEach(function (d) { if (d.archivo) u.push(d.archivo); }); });
    return u.concat(recursosDeLaPagina()).map(function (x) { return new URL(x, location.href).href; })
      .filter(function (x, i, a) { return a.indexOf(x) === i; });
  }

  async function descargar(id, data, progreso) {
    if (!soportado) throw new Error('Este navegador no permite descargar cursos.');
    var cache = await caches.open(CACHE);
    var urls = urlsDelCurso(id, data), bytes = 0, hechos = 0, fallos = 0;
    for (var i = 0; i < urls.length; i++) {
      try {
        var res = await fetch(urls[i], { cache: 'reload', mode: new URL(urls[i]).origin === location.origin ? 'same-origin' : 'cors' });
        if (!res.ok) throw new Error(res.status);
        var copia = res.clone();
        var b = await res.blob(); bytes += b.size;
        await cache.put(urls[i], copia);
        hechos++;
      } catch (e) { fallos++; }
      if (progreso) progreso(Math.round(((i + 1) / urls.length) * 100));
    }
    if (!hechos) throw new Error('No se pudo descargar. Revisa tu conexión.');
    var l = leer(); l[id] = { titulo: data.titulo, fecha: new Date().toISOString(), bytes: bytes, urls: urls, fallos: fallos }; escribir(l);
    return l[id];
  }

  async function quitar(id) {
    var l = leer(); var d = l[id]; delete l[id]; escribir(l);
    if (!d || !soportado) return;
    var cache = await caches.open(CACHE);
    // Solo se borran los archivos que no use otro curso descargado.
    var enUso = {}; Object.keys(l).forEach(function (k) { (l[k].urls || []).forEach(function (u) { enUso[u] = 1; }); });
    await Promise.all((d.urls || []).filter(function (u) { return !enUso[u]; }).map(function (u) { return cache.delete(u); }));
  }

  // Guarda en segundo plano las infografías del curso abierto, para seguir un rato si se corta la conexión.
  async function precargar(data) {
    if (!soportado || !navigator.onLine) return;
    try {
      var c = await caches.open('kronos-v1-runtime');
      await Promise.all((data.infografias || []).map(function (i) { return c.match(i.imagen).then(function (m) { return m || c.add(i.imagen); }); }));
    } catch (e) { /* sin espacio o sin red */ }
  }

  window.KronosOffline = {
    soportado: soportado,
    descargado: function (id) { return !!leer()[id]; },
    info: function (id) { return leer()[id] || null; },
    descargar: descargar,
    quitar: quitar,
    precargar: precargar,
  };
})();
