// Página de curso de KronosMedicine.
// curso.html?id=<curso> carga content/<curso>.json. Secciones por hash: #inicio, #clases/m3, #resumenes/imagen, #flashcards/Clínica…

const params = new URLSearchParams(location.search);
const CURSO = (params.get('id') || 'ddc').replace(/[^a-z0-9-]/gi, '');
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

const TIPOS = {
  video: { ico: '🎥', nombre: 'Video', color: '#7c8cff' },
  podcast: { ico: '🎧', nombre: 'Podcast', color: '#b794f4' },
  lectura: { ico: '📄', nombre: 'Lectura', color: '#4fd1c5' },
  flashcards: { ico: '🃏', nombre: 'Flash cards', color: '#f6ad55' },
  infografia: { ico: '🧭', nombre: 'Infografía', color: '#63b3ed' },
  examen: { ico: '⏱️', nombre: 'Examen', color: '#f687b3' },
};

let DATA;

/* ---------- Avance guardado en este navegador ---------- */
const KEY = `kronos-${CURSO}-hecho`;
let hecho = new Set();
try { hecho = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { /* sin almacenamiento */ }
function guardar() {
  try { localStorage.setItem(KEY, JSON.stringify([...hecho])); } catch (e) { /* sin almacenamiento */ }
  if (window.KronosCuenta) window.KronosCuenta.guardarProgreso([...hecho]);
}

// Avance guardado en la cuenta (Firebase): se suma al de este navegador.
let progresoNube = null;
window.addEventListener('kronos-user', (e) => { progresoNube = e.detail.progreso || []; aplicarNube(); });
function aplicarNube() {
  if (!progresoNube || !DATA) return;
  const antes = hecho.size;
  progresoNube.forEach((id) => hecho.add(id));
  hecho.forEach((id) => { const li = document.querySelector(`.act[data-id="${id}"]`); if (li) li.classList.add('is-done'); });
  actualizarAvance();
  if (hecho.size !== antes || progresoNube.length !== hecho.size) guardar();
  progresoNube = null;
}

// Glosario: términos médicos enlazados a glosario.html (si no carga, el curso funciona igual).
const G = (html) => (window.KronosGlosario ? window.KronosGlosario.marcar(html) : html);
Promise.all([
  fetch(`content/${CURSO}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
  window.KronosGlosario ? window.KronosGlosario.cargar() : null,
])
  .then(([data]) => init(data))
  .catch(() => { $('crumb').textContent = 'No se pudo cargar el curso.'; });

function init(data) {
  DATA = data;
  try { const ab = JSON.parse(localStorage.getItem('kronos-cursos-abiertos') || '[]'); if (!ab.includes(CURSO)) localStorage.setItem('kronos-cursos-abiertos', JSON.stringify([...ab, CURSO])); } catch (e) { /* sin almacenamiento */ }
  document.title = `${data.titulo} | KronosMedicine`;
  $('crumb').innerHTML = `<a href="catalogo.html">Catálogo</a> · ${data.especialidad === data.titulo ? '' : `${esc(data.especialidad)} · `}${esc(data.titulo)}`;
  $('drawerTitulo').textContent = data.titulo;

  renderMenu();
  renderInicio();
  renderRuta();
  renderPodcast();
  renderResumen();
  setupElevador();
  setTimeout(setupAvanceAutomatico, 0);
  renderInfografias();
  renderDescargas();
  setupFlashcards();
  setupGym();
  setupExamen();
  setupDrawer();
  setupEscuchar();
  setupOffline();
  registrarActividad(null);
  actualizarAvance();

  window.addEventListener('hashchange', mostrarSeccion);
  mostrarSeccion();
  aplicarNube();
}

/* ---------- Navegación ---------- */
function renderMenu() {
  $('menu').innerHTML = DATA.secciones.map((s, i) => `
    <li><a href="#${esc(s.id)}" data-id="${esc(s.id)}"><span class="num">${i + 1}</span><span class="ico">${esc(s.icono)}</span>${esc(s.titulo)}</a></li>`).join('');
  $('menu').addEventListener('click', (e) => { if (e.target.closest('a')) cerrarDrawer(); });
}
function setupDrawer() {
  $('burger').addEventListener('click', () => (document.body.classList.contains('menu-open') ? cerrarDrawer() : abrirDrawer()));
  $('scrim').addEventListener('click', cerrarDrawer);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarDrawer(); });
}
function abrirDrawer() { document.body.classList.add('menu-open'); $('scrim').hidden = false; $('burger').setAttribute('aria-expanded', 'true'); }
function cerrarDrawer() { document.body.classList.remove('menu-open'); $('scrim').hidden = true; $('burger').setAttribute('aria-expanded', 'false'); }

// Modo sin conexión: descargar el curso y sincronizar el avance al volver la red (assets/js/offline.js).
function setupOffline() {
  const O = window.KronosOffline;
  const box = $('offlineBox');
  if (!O || !box || !O.soportado) return;
  O.precargar(DATA);
  const mb = (b) => `${(b / 1048576).toFixed(1).replace('.', ',')} MB`;
  const pintar = () => {
    const info = O.info(CURSO);
    box.innerHTML = info
      ? `<span aria-hidden="true">✅</span><div><strong>Curso descargado</strong><span class="muted">Puedes estudiarlo sin conexión (${mb(info.bytes)}). Los videos necesitan internet.</span></div>
         <button class="btn sm ghost" type="button" id="offActualizar">Actualizar</button><button class="btn sm ghost" type="button" id="offQuitar">Quitar descarga</button>`
      : `<span aria-hidden="true">📥</span><div><strong>Estudia sin conexión</strong><span class="muted">Descarga el curso (texto, flash cards, exámenes, infografías y PDF). Tu avance se guarda aquí y se sincroniza al volver la red.</span></div>
         <button class="btn sm" type="button" id="offBajar">Descargar curso</button>`;
    box.hidden = false;
    const bajar = async (btn) => {
      btn.disabled = true;
      try { await O.descargar(CURSO, DATA, (p) => { btn.textContent = `Descargando… ${p}%`; }); pintar(); }
      catch (e) { btn.disabled = false; btn.textContent = 'Reintentar'; box.querySelector('.muted').textContent = e.message || 'No se pudo descargar.'; }
    };
    if ($('offBajar')) $('offBajar').onclick = (e) => bajar(e.currentTarget);
    if ($('offActualizar')) $('offActualizar').onclick = (e) => bajar(e.currentTarget);
    if ($('offQuitar')) $('offQuitar').onclick = async () => { await O.quitar(CURSO); pintar(); };
  };
  pintar();
  // Al volver la conexión, sube a la cuenta lo que se avanzó sin red.
  window.addEventListener('kronos-online', () => guardar());
}

// La Dra. Torres lee en voz alta la explicación de la sección (voz del dispositivo, en español).
function setupEscuchar() {
  const b = $('escucharIntro');
  if (!window.speechSynthesis) return;
  b.addEventListener('click', () => {
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); b.textContent = '🔊 Escuchar'; return; }
    const u = new SpeechSynthesisUtterance($('seccionIntro').textContent);
    const voces = speechSynthesis.getVoices();
    u.voice = voces.find((v) => /es[-_]MX/i.test(v.lang)) || voces.find((v) => /^es/i.test(v.lang)) || null;
    u.lang = (u.voice && u.voice.lang) || 'es-MX';
    u.onend = u.onerror = () => { b.textContent = '🔊 Escuchar'; };
    b.textContent = '⏹ Detener';
    speechSynthesis.speak(u);
  });
}

let seccionActual = null;
let seccionPrevia = null;
function mostrarSeccion() {
  const [id, param] = decodeURIComponent(location.hash.slice(1)).split('/');
  const secs = DATA.secciones;
  const idx = Math.max(0, secs.findIndex((s) => s.id === id));
  const s = secs[idx];

  document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === s.id));
  document.querySelectorAll('#menu a').forEach((a) => a.classList.toggle('active', a.dataset.id === s.id));

  $('seccionTitulo').textContent = s.id === 'inicio' ? DATA.titulo : s.titulo;
  if (seccionActual !== s.id) {
    $('seccionIntro').textContent = s.intro || '';
    $('seccionVideo').innerHTML = s.video
      ? `<video src="${esc(s.video)}" poster="${esc(s.poster || '')}" controls preload="metadata" playsinline title="Dra. Torres: ${esc(s.titulo)}"></video>` : '';
    $('explainer').hidden = !s.intro;
    $('explainer').classList.toggle('no-video', !s.video);
    if (window.speechSynthesis) { speechSynthesis.cancel(); $('escucharIntro').textContent = '🔊 Escuchar'; }
    $('escucharIntro').hidden = !(s.intro && window.speechSynthesis);
  }
  seccionActual = s.id;

  // Barra de abajo (estilo Platzi): en qué parte del curso vas y cómo avanzar.
  const ir = (h) => () => { location.hash = h; };
  let titulo, sub, ant = idx > 0 ? ir(secs[idx - 1].id) : null, sig = idx < secs.length - 1 ? ir(secs[idx + 1].id) : null, sigTxt = 'Siguiente';
  if (s.id === 'clases') {
    const vista = vistaRuta(param);
    const mods = DATA.modulos; const mi = mods.findIndex((m) => m.id === vista);
    if (vista === 'intro') { titulo = 'Ruta de estudio'; sub = `${mods.length} módulos`; sig = ir('clases/modulos'); sigTxt = 'Ver módulos'; }
    else if (vista === 'modulos') { titulo = 'Módulos del curso'; sub = `Elige uno o empieza por el 1`; ant = ir('clases'); sig = ir(`clases/${mods[0].id}`); sigTxt = 'Módulo 1'; }
    else {
      titulo = mods[mi].titulo; sub = `Módulo ${mi + 1} de ${mods.length}`;
      ant = ir(mi > 0 ? `clases/${mods[mi - 1].id}` : 'clases/modulos');
      sig = mi < mods.length - 1 ? ir(`clases/${mods[mi + 1].id}`) : (idx < secs.length - 1 ? ir(secs[idx + 1].id) : null);
      sigTxt = mi < mods.length - 1 ? 'Siguiente módulo' : `Ir a ${secs[idx + 1] ? secs[idx + 1].titulo : ''}`;
    }
  } else {
    titulo = s.id === 'inicio' ? DATA.titulo : s.titulo;
    sub = `Sección ${idx + 1} de ${secs.length}`;
    if (secs[idx + 1]) sigTxt = secs[idx + 1].titulo;
  }
  $('ubiTitulo').textContent = titulo; $('ubiSub').textContent = sub;
  // El nombre del curso va aparte para ocultarlo en celular y dejar espacio al título.
  const ubiCurso = document.createElement('span'); ubiCurso.className = 'ubi-curso'; ubiCurso.textContent = ` · ${DATA.titulo}`; $('ubiSub').appendChild(ubiCurso);
  $('ubiAnt').disabled = !ant; $('ubiAnt').onclick = ant;
  $('ubiSig').disabled = !sig; $('ubiSig').onclick = sig; $('ubiSigTxt').textContent = sigTxt; $('ubiSig').setAttribute('aria-label', sigTxt);
  $('ubiModulos').hidden = s.id !== 'clases';

  const mismaSeccion = seccionPrevia === s.id;
  seccionPrevia = s.id;
  if (s.id === 'flashcards' && param !== undefined) {
    filtrarFlashcards(param);
    // Elegir un tema no mueve la página: solo se asegura de que la tarjeta quede a la vista.
    if (mismaSeccion) { const r = $('card').getBoundingClientRect(); if (r.top < 120 || r.bottom > innerHeight - 80) $('card').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  }
  if (s.id === 'clases') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const destino = param && document.getElementById(`${s.id}-${param}`);
  if (destino) {
    if (destino.tagName === 'DETAILS') destino.open = true;
    destino.classList.add('flash');
    setTimeout(() => destino.classList.remove('flash'), 1600);
    setTimeout(() => destino.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  } else if (!mismaSeccion) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

/* ---------- Inicio ---------- */
function renderVideos3d() {
  fetch('content/plataforma.json').then((r) => r.json()).then((d) => {
    // Videos cortos de "Cómo estudiar": van junto a su paso (campo "paso" en plataforma.json).
    (d.videos3d || []).filter((v) => v.paso).forEach((v) => {
      const li = document.querySelectorAll('.pasos-estudio li')[v.paso - 1];
      if (!li || li.querySelector('.paso-video')) return;
      li.insertAdjacentHTML('beforeend', `<button type="button" class="paso-video" aria-expanded="false">▶ Ver video</button>
        <div class="paso-caja" hidden><video class="paso-reproductor" src="${esc(v.video)}" poster="${esc(v.poster)}" controls preload="none" playsinline title="${esc(v.titulo)}"></video></div>`);
      // El video va dentro de su propia caja: así la marca de agua del alumno se queda dentro del video y se oculta con él.
      const b = li.querySelector('.paso-video'); const caja = li.querySelector('.paso-caja'); const vid = caja.querySelector('video');
      b.addEventListener('click', () => {
        const abrir = caja.hidden;
        caja.hidden = !abrir; b.setAttribute('aria-expanded', String(abrir)); b.textContent = abrir ? '✕ Cerrar video' : '▶ Ver video';
        if (abrir) vid.play().catch(() => {}); else vid.pause();
      });
      vid.addEventListener('error', () => { b.remove(); caja.remove(); });
    });
    const lista = (d.videos3d || []).filter((v) => v.curso === CURSO);
    if (!lista.length) return;
    $('v3dLista').innerHTML = lista.map((v) => `
      <figure class="v3d-item">
        <video src="${esc(v.video)}" poster="${esc(v.poster)}" controls preload="none" playsinline></video>
        <figcaption><small>${esc(v.especialidad)}</small>${esc(v.titulo)}</figcaption>
      </figure>`).join('');
    // Si el archivo del video no está en el servidor, se avisa en lugar de dejar el reproductor vacío.
    $('v3dLista').querySelectorAll('video').forEach((el) => el.addEventListener('error', () => {
      el.outerHTML = `<img src="${esc(el.getAttribute('poster'))}" alt="" style="display:block;width:100%"><p class="muted center" role="status">Este video no está disponible por ahora.</p>`;
    }));
    $('v3dCurso').hidden = false;
  }).catch(() => {});
}

function renderInicio() {
  renderVideos3d();
  const acts = DATA.modulos.flatMap((m) => m.actividades);
  $('subtitulo').textContent = DATA.subtitulo;
  const hrs = (min) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return h ? `${h} h${m ? ' ' + m + ' min' : ''}` : `${m} min`; };
  $('mixTitulo').textContent = `Así se reparte tu tiempo (${hrs(DATA.duracionMin)})`;
  $('meta').innerHTML = [
    ['⏳', hrs(DATA.duracionMin)],
    ['🗂️', `${DATA.modulos.length} módulos`],
    ['✅', `${acts.length} actividades`],
    ['🎯', DATA.nivel],
  ].map(([i, t]) => `<li><span>${i}</span>${esc(t)}</li>`).join('');
  $('palabras').innerHTML = DATA.palabrasClave.map((p) => `<li>${esc(p)}</li>`).join('');

  const porTipo = {};
  acts.forEach((a) => { porTipo[a.tipo] = (porTipo[a.tipo] || 0) + a.minutos; });
  const orden = Object.entries(porTipo).sort((a, b) => b[1] - a[1]);
  const total = DATA.duracionMin;
  $('mix').innerHTML = `
    <div class="mix-bar">${orden.map(([t, m]) => `<span style="width:${(m / total) * 100}%;background:${TIPOS[t].color}" title="${esc(TIPOS[t].nombre)}: ${m} min"></span>`).join('')}</div>
    <ul class="mix-legend">${orden.map(([t, m]) => `
      <li><span class="dot" style="background:${TIPOS[t].color}"></span>${TIPOS[t].ico} ${esc(TIPOS[t].nombre)}<strong>${m} min</strong></li>`).join('')}
    </ul>`;
}

/* ---------- Ruta de estudio ---------- */
function enlaceActividad(a) {
  switch (a.tipo) {
    case 'lectura': return `#resumenes/${a.destino}`;
    case 'infografia': return `#diagramas/${a.destino}`;
    case 'podcast': return `#podcast/${a.destino}`;
    case 'flashcards': return `#flashcards/${a.destino}`;
    case 'examen': return '#examenes';
    default: return '';
  }
}

function renderRuta() {
  // La ruta tiene tres vistas (al estilo de Platzi):
  //  #clases           → explicación de la Dra. Torres y botón "Siguiente"
  //  #clases/modulos   → módulos numerados con su barra de avance
  //  #clases/m3        → un solo módulo con sus actividades; la barra de abajo dice en cuál vas
  const n = DATA.modulos.length;
  $('ruta').innerHTML = `
    <div class="ruta-vista" data-vista="intro">
      <div class="ruta-intro-cta">
        <p class="muted">${n} módulos · ${DATA.modulos.reduce((t, m) => t + m.actividades.length, 0)} actividades. Míralos en orden y marca cada actividad al terminarla.</p>
        <a class="btn" href="#clases/modulos">Siguiente: ver los módulos →</a>
      </div>
    </div>
    <div class="ruta-vista" data-vista="modulos" hidden>
      <ol class="mod-lista">${DATA.modulos.map((m, mi) => `
        <li><a href="#clases/${esc(m.id)}" class="mod-item">
          <span class="mod-num">${mi + 1}</span>
          <span class="mod-title"><strong>${esc(m.titulo)}</strong><span class="muted">${m.minutos} min · ${m.actividades.length} actividades</span>
            <span class="mod-barra"><i id="bar-${esc(m.id)}"></i></span></span>
          <span class="mod-pct" id="pct-${esc(m.id)}">0%</span>
        </a></li>`).join('')}</ol>
    </div>
    ${DATA.modulos.map((m, mi) => `
    <section class="ruta-vista module abierto" data-vista="${esc(m.id)}" id="clases-${esc(m.id)}" hidden>
      <div class="mod-cab">
        <span class="mod-num">${mi + 1}</span>
        <span class="mod-title"><strong>${esc(m.titulo)}</strong><span class="muted">Módulo ${mi + 1} de ${n} · ${m.minutos} min · ${m.actividades.length} actividades</span>
          <span class="mod-barra"><i id="bar2-${esc(m.id)}"></i></span></span>
        <span class="mod-done" id="done-${esc(m.id)}"></span>
      </div>
      <div class="mod-body">
        ${m.capsula ? `<div class="capsula"><video src="${esc(m.capsula)}" poster="${esc(m.capsulaPoster || '')}" controls preload="none" playsinline></video><p class="muted">🎬 Cápsula animada del módulo ${mi + 1}</p></div>` : ''}
        <div class="mod-cols">
          <div><h4>Objetivos</h4><ul>${m.objetivos.map((o) => `<li>${esc(o)}</li>`).join('')}</ul></div>
          <div><h4>Temas</h4><ul>${m.temas.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
        </div>
        <ol class="acts">${m.actividades.map((a, ai) => {
          const id = `${m.id}-${ai}`;
          const link = enlaceActividad(a);
          const disp = disponible(m, a);
          return `
          <li class="act ${hecho.has(id) ? 'is-done' : ''} ${disp ? '' : 'en-produccion'}" data-id="${id}">
            <span class="act-estado" aria-hidden="true"></span>
            <span class="act-ico" style="background:${TIPOS[a.tipo].color}">${TIPOS[a.tipo].ico}</span>
            <span class="act-title">${esc(a.titulo)}<span class="muted">${esc(TIPOS[a.tipo].nombre)} · ${a.minutos} min${disp ? '' : ' · en producción (no cuenta para tu avance)'}</span></span>
            ${link ? `<a class="btn sm ghost" href="${link}">Abrir</a>` : `<button class="btn sm ghost" type="button" data-video="${esc(m.id)}">Ver</button>`}
          </li>`;
        }).join('')}</ol>
        <p class="acts-nota muted">Cada actividad se completa sola al estudiarla: leer el resumen, ver la infografía, repasar las flash cards del tema o aprobar el examen.</p>
        <div class="salto"><button class="btn sm ghost" type="button" data-salto="${esc(m.id)}">⏩ ¿Ya dominas este módulo? Sáltalo con un examen</button><div id="salto-${esc(m.id)}"></div></div>
        <div class="mod-video" id="video-${esc(m.id)}" hidden>
          ${m.video ? `<video src="${esc(m.video)}" controls preload="none" playsinline data-clase="${esc(m.id)}"></video>`
            : `<div class="placeholder wide">🎬 La clase completa está en producción por el área de Videos.<br><span class="muted">${m.capsula ? 'Mientras tanto, mira la cápsula animada al inicio del módulo.' : 'El guion de este módulo ya está listo.'}</span></div>`}
        </div>
      </div>
    </section>`).join('')}`;

  $('ruta').addEventListener('click', (e) => {
    const b = e.target.closest('[data-video]');
    if (b) { const v = $(`video-${b.dataset.video}`); v.hidden = !v.hidden; }
    const sx = e.target.closest('[data-salto]');
    if (sx) examenSalto(DATA.modulos.find((m) => m.id === sx.dataset.salto));
  });
  // La clase en video cuenta al verla casi completa (90 %).
  $('ruta').addEventListener('timeupdate', (e) => {
    const v = e.target;
    if (!v.dataset || !v.dataset.clase || !v.duration || v.currentTime / v.duration < 0.9) return;
    const m = DATA.modulos.find((x) => x.id === v.dataset.clase);
    m.actividades.forEach((a, ai) => { if (a.tipo === 'video') marcar(`${m.id}-${ai}`, true); });
  }, true);
}

// Una actividad cuenta para el avance solo si su contenido ya existe (las clases en video y los
// podcast "en producción" no cuentan hasta que se publiquen). Misma regla en estado-cursos.js y certificado.html.
function disponible(m, a) {
  if (a.tipo === 'video') return !!m.video;
  if (a.tipo === 'podcast') { const p = (DATA.podcast || []).find((x) => x.id === a.destino); return !!(p && p.audio); }
  return true;
}

// Última actividad del alumno en el curso (para ordenar "Mis cursos activos" y mostrar el módulo reciente).
function registrarActividad(moduloId) {
  const act = (() => { try { return JSON.parse(localStorage.getItem('kronos-actividad') || '{}') || {}; } catch (e) { return {}; } })();
  const prev = act[CURSO] || {};
  act[CURSO] = { ts: Date.now(), modulo: moduloId || prev.modulo || null };
  try { localStorage.setItem('kronos-actividad', JSON.stringify(act)); } catch (e) { /* sin almacenamiento */ }
  if (window.KronosCuenta && window.KronosCuenta.guardarActividad) window.KronosCuenta.guardarActividad(act[CURSO]);
}

// "¿Ya lo dominas?": examen del módulo para saltarlo (estilo "saltar aquí"). Solo así se completa un módulo sin estudiarlo.
function examenSalto(m) {
  const box = $(`salto-${m.id}`);
  const preguntas = DATA.examen.preguntas.filter((p) => p.modulo === m.id);
  if (!preguntas.length) { box.innerHTML = '<p class="muted">Este módulo aún no tiene preguntas para saltarlo.</p>'; return; }
  box.innerHTML = `<div class="salto-caja"><p><strong>Examen para saltar el módulo:</strong> contesta bien las ${preguntas.length} preguntas y el módulo queda completo.</p>
    ${preguntas.map((p, n) => `<div class="q"><p class="q-meta">Pregunta ${n + 1} de ${preguntas.length}</p><p class="caso">${esc(p.caso)}</p><p class="q-preg">${esc(p.pregunta)}</p>
      ${p.opciones.map((o, k) => `<label class="opt"><input type="radio" name="salto-${m.id}-${n}" value="${k}"><span class="letra">${String.fromCharCode(65 + k)}</span>${esc(o)}</label>`).join('')}</div>`).join('')}
    <button class="btn" type="button" data-calificar>Calificar</button> <button class="link" type="button" data-cancelar>Cancelar</button><div class="salto-res"></div></div>`;
  box.querySelector('[data-cancelar]').onclick = () => { box.innerHTML = ''; };
  box.querySelector('[data-calificar]').onclick = () => {
    const bien = preguntas.filter((p, n) => { const r = box.querySelector(`input[name="salto-${m.id}-${n}"]:checked`); return r && Number(r.value) === p.correcta; }).length;
    const res = box.querySelector('.salto-res');
    if (bien === preguntas.length) {
      m.actividades.forEach((a, ai) => { if (disponible(m, a)) hecho.add(`${m.id}-${ai}`); });
      guardar(); registrarActividad(m.id);
      document.querySelectorAll(`#clases-${m.id} .act`).forEach((li) => { if (hecho.has(li.dataset.id)) li.classList.add('is-done'); });
      actualizarAvance();
      res.innerHTML = '<p class="salto-ok">✅ ¡Lo dominas! El módulo quedó completo.</p>';
    } else {
      res.innerHTML = `<p class="salto-no">Tuviste ${bien} de ${preguntas.length}. Para saltarlo necesitas todas bien: repasa el módulo y vuelve a intentarlo.</p>`;
    }
  };
}

// Muestra la vista de la ruta que toca: intro, lista de módulos o un módulo.
function vistaRuta(param) {
  const vista = !param ? 'intro' : param === 'modulos' ? 'modulos' : (DATA.modulos.some((m) => m.id === param) ? param : 'intro');
  if (vista !== 'intro' && vista !== 'modulos') registrarActividad(vista);
  document.querySelectorAll('#ruta .ruta-vista').forEach((v) => { v.hidden = v.dataset.vista !== vista; });
  // La explicación de la Dra. Torres solo va al principio de la ruta.
  $('explainer').hidden = vista !== 'intro' || !DATA.secciones.find((s) => s.id === 'clases').intro;
  return vista;
}

function marcar(id, si) {
  if (si === hecho.has(id)) return;
  if (si) hecho.add(id); else hecho.delete(id);
  guardar();
  registrarActividad(id.split('-')[0]);
  const li = document.querySelector(`.act[data-id="${id}"]`);
  if (li) li.classList.toggle('is-done', si);
  actualizarAvance();
}

function actualizarAvance() {
  let total = 0; let listos = 0;
  DATA.modulos.forEach((m) => {
    let mt = 0; let ml = 0;
    m.actividades.forEach((a, ai) => { if (!disponible(m, a)) return; mt += a.minutos; if (hecho.has(`${m.id}-${ai}`)) ml += a.minutos; });
    total += mt; listos += ml;
    const el = $(`done-${m.id}`);
    if (el) el.innerHTML = mt && ml === mt ? '<span class="badge ok">Completo</span>' : `<span class="ring" style="--p:${mt ? (ml / mt) * 100 : 0}"></span>`;
    const mp = mt ? Math.round((ml / mt) * 100) : 0;
    [`bar-${m.id}`, `bar2-${m.id}`].forEach((b) => { if ($(b)) $(b).style.width = `${mp}%`; });
    if ($(`pct-${m.id}`)) $(`pct-${m.id}`).textContent = ml === mt ? '✓' : `${mp}%`;
  });
  const pct = total ? Math.round((listos / total) * 100) : 0;
  $('avanceTxt').textContent = `${pct}%`;
  $('avanceBar').style.width = `${pct}%`;
  // Curso terminado: reconocimiento imprimible (y, en Medicina marítima, el secreto).
  if ($('reconocimientoBox')) {
    $('reconocimientoBox').hidden = pct < 100;
    $('reconocimientoLink').href = `certificado.html?curso=${encodeURIComponent(CURSO)}`;
  }
  if (pct >= 100 && CURSO === 'medicina-maritima') {
    import('./secreto.js').then((S) => S.alTerminarMaritima()).catch(() => {});
  }
}

/* ---------- Podcast ---------- */
function renderPodcast() {
  const moduloDe = {};
  DATA.modulos.forEach((m, i) => m.actividades.forEach((a) => { if (a.tipo === 'podcast') moduloDe[a.destino] = i + 1; }));
  $('podcast').innerHTML = `<ol class="episodes">${DATA.podcast.map((p, i) => `
    <li class="episode" id="podcast-${esc(p.id)}">
      <span class="ep-num">${i + 1}</span>
      <span class="ep-title"><strong>${esc(p.titulo)}</strong><span class="muted">Módulo ${moduloDe[p.id] || '–'} · ${p.minutos} min</span></span>
      ${p.audio ? `<audio src="${esc(p.audio)}" controls preload="none" data-podcast="${esc(p.id)}"></audio>` : '<span class="badge">En producción</span>'}
    </li>`).join('')}</ol>`;
  // El episodio cuenta al escucharlo casi completo.
  $('podcast').addEventListener('timeupdate', (e) => {
    const a = e.target;
    if (!a.dataset || !a.dataset.podcast || !a.duration || a.currentTime / a.duration < 0.9) return;
    marcarPorTipo('podcast', a.dataset.podcast);
  }, true);
}

/* ---------- Resúmenes ---------- */
function renderResumen() {
  $('resumen').innerHTML = `
    <nav class="toc toc-elevador" aria-label="Temas del resumen">${DATA.resumen.map((b) => `<a href="#resumenes/${esc(b.id)}">${esc(b.titulo)}</a>`).join('')}</nav>
    ${DATA.resumen.map((b) => `
    <article class="block" id="resumenes-${esc(b.id)}">
      <h3>${esc(b.titulo)}</h3>
      <ul class="points">${b.puntos.map((p) => `<li>${G(esc(p))}</li>`).join('')}</ul>
      ${b.perla ? `<p class="perla"><strong>Perla ENARM:</strong> ${G(esc(b.perla))}</p>` : ''}
    </article>`).join('')}
    ${(DATA.referencias || []).length ? `
    <article class="block referencias" id="resumenes-referencias">
      <h3>Referencias</h3>
      <p class="muted">Guías y fuentes en las que se basa este curso (contenido redactado con palabras propias).</p>
      <ul class="points">${DATA.referencias.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
    </article>` : ''}`;
}

// Avance automático: leer un resumen, ver una infografía o repasar todas las tarjetas de un tema
// marca la actividad correspondiente de la ruta (así sube la barra de avance de arriba).
function marcarPorTipo(tipo, destino) {
  DATA.modulos.forEach((m) => m.actividades.forEach((a, ai) => {
    if (a.tipo !== tipo || a.destino !== destino) return;
    marcar(`${m.id}-${ai}`, true);
  }));
}
function setupAvanceAutomatico() {
  if (!('IntersectionObserver' in window)) return;
  // Resumen leído: el tema ocupó el centro de la pantalla al menos 8 segundos.
  const tiempos = new Map();
  const obsLectura = new IntersectionObserver((ents) => ents.forEach((e) => {
    const mid = e.target.id.replace('resumenes-', '');
    if (e.isIntersecting && e.target.closest('.panel.active')) { if (!tiempos.has(mid)) tiempos.set(mid, setTimeout(() => marcarPorTipo('lectura', mid), 8000)); }
    else { clearTimeout(tiempos.get(mid)); tiempos.delete(mid); }
  }), { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
  document.querySelectorAll('#resumen article.block').forEach((b) => obsLectura.observe(b));
  // Infografía vista: estuvo en el centro de la pantalla al menos 4 segundos.
  const tInf = new Map();
  const obsInf = new IntersectionObserver((ents) => ents.forEach((e) => {
    const id = e.target.id.replace('diagramas-', '');
    if (e.isIntersecting && e.target.closest('.panel.active')) { if (!tInf.has(id)) tInf.set(id, setTimeout(() => marcarPorTipo('infografia', id), 4000)); }
    else { clearTimeout(tInf.get(id)); tInf.delete(id); }
  }), { rootMargin: '-40% 0px -40% 0px', threshold: 0 });
  document.querySelectorAll('#infografias figure').forEach((f) => obsInf.observe(f));
  // Temas de flash cards que ya se habían repasado completos antes de este cambio.
  [...new Set(DATA.flashcards.map((c) => c.tema))].forEach(revisarTemaCompleto);
}
// Flash cards: al pasar por todas las tarjetas de un tema (La sé o Repasar después) se marca esa actividad.
function revisarTemaCompleto(tema) {
  if (!tema) return;
  const cards = DATA.flashcards.filter((c) => c.tema === tema);
  if (cards.length && cards.every((c) => repaso[claveCard(c)])) marcarPorTipo('flashcards', tema);
}

// Índice de temas tipo "elevador": se queda pegado arriba mientras bajas y marca el tema que estás leyendo.
function setupElevador() {
  const toc = document.querySelector('#resumen .toc-elevador');
  if (!toc || !('IntersectionObserver' in window)) return;
  const links = new Map([...toc.querySelectorAll('a')].map((a) => [a.getAttribute('href').split('/')[1], a]));
  const obs = new IntersectionObserver((entradas) => {
    entradas.filter((e) => e.isIntersecting).forEach((e) => {
      const a = links.get(e.target.id.replace('resumenes-', ''));
      if (!a) return;
      toc.querySelectorAll('a.activo').forEach((x) => x.classList.remove('activo'));
      a.classList.add('activo');
      // En celular el índice es una sola fila: se recorre para que se vea el tema actual.
      const izq = a.offsetLeft - toc.clientWidth / 2 + a.clientWidth / 2;
      if (toc.scrollWidth > toc.clientWidth) toc.scrollTo({ left: izq, behavior: 'smooth' });
    });
  }, { rootMargin: '-35% 0px -60% 0px' });
  document.querySelectorAll('#resumen article.block').forEach((b) => obs.observe(b));
}

/* ---------- Infografías ---------- */
function renderInfografias() {
  $('infografias').innerHTML = DATA.infografias.map((i) => `
    <figure class="infografia" id="diagramas-${esc(i.id)}">
      <figcaption><strong>${esc(i.titulo)}</strong> <a href="${esc(i.imagen)}" target="_blank" rel="noopener">Abrir en tamaño completo ↗</a></figcaption>
      <img src="${esc(i.imagen)}" alt="${esc(i.alt)}" loading="lazy">
    </figure>`).join('');
}

/* ---------- Descargas ---------- */
function renderDescargas() {
  const d = DATA.descargas || {};
  Object.entries(d).forEach(([sec, items]) => {
    const panel = document.querySelector(`[data-panel="${sec}"]`);
    if (!panel || !items.length) return;
    panel.insertAdjacentHTML('beforeend', `<div class="downloads"><span class="muted">Descargar:</span>${items.map((i) => `<a class="btn sm ghost" href="${esc(i.archivo)}" download>⬇ ${esc(i.titulo)}</a>`).join('')}</div>`);
  });
}

/* ---------- Repaso en 7 días ----------
   Cada tarjeta que marcas "La sé" vuelve al día siguiente, a los 3 días y a los 7 días.
   Si la aciertas las tres veces queda dominada; si marcas "Repasar después", empieza de nuevo.
   Se guarda en este navegador (kronos-<curso>-repaso). */
const REPASO_KEY = `kronos-${CURSO}-repaso`;
const INTERVALOS = [1, 2, 4]; // días entre repasos: día 1, día 3 y día 7
const hoyMX = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(d);
const sumarDias = (n) => hoyMX(new Date(Date.now() + n * 864e5));
let repaso = {};
try { repaso = JSON.parse(localStorage.getItem(REPASO_KEY) || '{}') || {}; } catch (e) { repaso = {}; }
const guardarRepaso = () => { try { localStorage.setItem(REPASO_KEY, JSON.stringify(repaso)); } catch (e) { /* sin almacenamiento */ } };
const claveCard = (c) => { let h = 0; const s = c.frente; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return `c${(h >>> 0).toString(36)}`; };
const tocaHoy = (c) => { const r = repaso[claveCard(c)]; return r && !r.dominada && r.proxima <= hoyMX(); };
function marcarRepaso(c, sabe) {
  const k = claveCard(c);
  const r = repaso[k] || { nivel: 0 };
  if (sabe) {
    if (r.nivel >= INTERVALOS.length) { r.dominada = true; delete r.proxima; } else { r.proxima = sumarDias(INTERVALOS[r.nivel]); r.nivel++; }
  } else {
    r.nivel = 0; r.dominada = false; r.proxima = hoyMX();
  }
  repaso[k] = r; guardarRepaso();
}
function resumenRepaso() {
  const cards = DATA.flashcards;
  const hoy = cards.filter(tocaHoy).length;
  const dominadas = cards.filter((c) => (repaso[claveCard(c)] || {}).dominada).length;
  const enPlan = cards.filter((c) => repaso[claveCard(c)] && !repaso[claveCard(c)].dominada).length;
  const b = document.querySelector('.chip-btn[data-tema="__hoy"]');
  if (b) { b.textContent = `📅 Para repasar hoy (${hoy})`; b.hidden = !hoy && fc.tema !== '__hoy'; }
  $('repasoPlan').innerHTML = (enPlan || dominadas)
    ? `<strong>Plan de 7 días:</strong> ${hoy ? `hoy te tocan <strong>${hoy}</strong> tarjeta${hoy === 1 ? '' : 's'}` : 'hoy no te toca repasar ninguna'} · ${enPlan} en repaso · ${dominadas} dominadas de ${cards.length}`
    : '<strong>Plan de 7 días:</strong> cada tarjeta que marques "La sé" vuelve mañana, a los 3 días y a los 7 días. Al acertarla las tres veces queda dominada.';
}

/* ---------- Flash cards ---------- */
let fc = { mazo: [], i: 0, sabidas: 0, total: 0, tema: '' };
function setupFlashcards() {
  const temas = [...new Set(DATA.flashcards.map((c) => c.tema))];
  $('filtros').innerHTML = `<button class="chip-btn chip-hoy" data-tema="__hoy" hidden></button>` + ['', ...temas].map((t) => `<button class="chip-btn" data-tema="${esc(t)}">${t ? esc(t) : 'Todas'}</button>`).join('');
  $('filtros').classList.add('filtros-elevador');
  $('filtros').addEventListener('click', (e) => { const b = e.target.closest('[data-tema]'); if (b) location.hash = `flashcards/${b.dataset.tema}`; });
  const card = $('card');
  card.addEventListener('click', () => { if (fc.mazo.length) card.classList.toggle('flipped'); });
  card.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); card.click(); } });
  $('lase').addEventListener('click', () => { if (!fc.mazo.length) return; marcarRepaso(fc.mazo[fc.i], true); revisarTemaCompleto(fc.mazo[fc.i].tema); fc.mazo.splice(fc.i, 1); fc.sabidas++; fc.i = fc.mazo.length ? fc.i % fc.mazo.length : 0; pintarCard(); });
  $('repasar').addEventListener('click', () => { if (!fc.mazo.length) return; marcarRepaso(fc.mazo[fc.i], false); revisarTemaCompleto(fc.mazo[fc.i].tema); fc.i = (fc.i + 1) % fc.mazo.length; pintarCard(); });
  $('reiniciar').addEventListener('click', () => filtrarFlashcards(fc.tema));
  filtrarFlashcards(DATA.flashcards.some(tocaHoy) ? '__hoy' : '');
}
function filtrarFlashcards(tema) {
  const mazo = tema === '__hoy' ? DATA.flashcards.filter(tocaHoy) : DATA.flashcards.filter((c) => !tema || c.tema === tema);
  fc = { mazo, i: 0, sabidas: 0, tema };
  fc.total = fc.mazo.length;
  document.querySelectorAll('.chip-btn').forEach((b) => b.classList.toggle('active', b.dataset.tema === tema));
  pintarCard();
}
function pintarCard() {
  $('card').classList.remove('flipped');
  resumenRepaso();
  $('progreso').textContent = `${fc.sabidas}/${fc.total} ${fc.tema === '__hoy' ? 'repasadas' : 'dominadas'}`;
  if (!fc.mazo.length) {
    $('cardTema').textContent = '';
    $('cardFront').textContent = fc.tema === '__hoy' ? '¡Listo por hoy! Las siguientes te tocan en los próximos días.' : '¡Mazo terminado! Las tarjetas que marcaste vuelven mañana, a los 3 y a los 7 días.';
    $('cardBack').textContent = '';
    return;
  }
  const c = fc.mazo[fc.i];
  $('cardTema').textContent = c.tema;
  $('cardFront').innerHTML = G(esc(c.frente));
  $('cardBack').innerHTML = G(esc(c.reverso));
}

/* ---------- Exámenes ---------- */
function setupExamen() {
  const ex = DATA.examen;
  // Banco de preguntas: si hay más de las que se piden, cada intento saca una selección distinta.
  const barajar = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cantidad = Math.min(ex.cantidad || ex.preguntas.length, ex.preguntas.length);
  const seleccion = (n) => {
    // Reparte las preguntas entre los temas para que el examen cubra todo el curso.
    const porTema = {};
    barajar(ex.preguntas).forEach((p) => { (porTema[p.tema] = porTema[p.tema] || []).push(p); });
    const grupos = barajar(Object.values(porTema)); const out = [];
    while (out.length < n && grupos.some((g) => g.length)) grupos.forEach((g) => { if (g.length && out.length < n) out.push(g.shift()); });
    return barajar(out);
  };
  const muestraFija = Array.isArray(ex.muestra) ? ex.muestra.map((n) => ex.preguntas[n]).filter(Boolean) : null;
  const nMuestra = muestraFija ? muestraFija.length : Math.min(ex.muestraCantidad || 5, ex.preguntas.length);
  $('muestraInfo').textContent = `${nMuestra} preguntas · sin límite de tiempo · resultado al final`;
  $('examInfo').textContent = `${cantidad} preguntas en ${ex.minutos} minutos · aprobatorio ${ex.aprobatorio}%` + (ex.preguntas.length > cantidad ? ` · banco de ${ex.preguntas.length}` : '');

  let reloj = null; let actuales = []; let segundosTotal = null; let restante = 0; let inicio = 0; let modo = '';

  $('empezarMuestra').addEventListener('click', () => iniciar(muestraFija || seleccion(nMuestra), null, 'muestra'));
  $('empezar').addEventListener('click', () => {
    // DEMO: código fijo. En producción el código llega por mensaje tras el pago y se valida en el servidor.
    if ($('codigo').value.trim().toUpperCase() !== ex.codigoDemo) { $('codigoError').textContent = 'Código incorrecto.'; return; }
    $('codigoError').textContent = '';
    iniciar(seleccion(cantidad), ex.minutos * 60, 'cronometrado');
  });

  function iniciar(preguntas, segundos, m) {
    actuales = preguntas; segundosTotal = segundos; modo = m; inicio = Date.now();
    $('examGate').hidden = true; $('examResult').hidden = true; $('examBody').hidden = false;
    $('examForm').innerHTML = preguntas.map((p, n) => `
      <div class="q" id="q${n}">
        <p class="q-meta">Pregunta ${n + 1} de ${preguntas.length} · ${esc(p.tema)}</p>
        <p class="caso">${esc(p.caso)}</p>
        <p class="q-preg">${esc(p.pregunta)}</p>
        ${p.opciones.map((o, k) => `<label class="opt"><input type="radio" name="p${n}" value="${k}"><span class="letra">${String.fromCharCode(65 + k)}</span>${esc(o)}</label>`).join('')}
      </div>`).join('');
    contar();
    $('timer').hidden = segundos == null;
    clearInterval(reloj);
    if (segundos != null) {
      restante = segundos;
      const tick = () => {
        $('timer').textContent = `⏱ ${mmss(Math.max(restante, 0))}`;
        $('timer').classList.toggle('low', restante <= 60);
        if (restante-- <= 0) terminar(true);
      };
      tick(); reloj = setInterval(tick, 1000);
    }
    window.scrollTo({ top: $('examBody').offsetTop - 80, behavior: 'smooth' });
  }

  function contar() {
    const n = actuales.filter((_, i) => document.querySelector(`input[name="p${i}"]:checked`)).length;
    $('contestadas').textContent = `Contestadas: ${n}/${actuales.length}`;
  }
  $('examForm').addEventListener('change', contar);

  function terminar(porTiempo = false) {
    clearInterval(reloj);
    const usados = Math.round((Date.now() - inicio) / 1000);
    const res = actuales.map((p, i) => {
      const m = document.querySelector(`input[name="p${i}"]:checked`);
      const r = m ? Number(m.value) : null;
      return { p, r, ok: r === p.correcta };
    });
    const ok = res.filter((x) => x.ok).length;
    const sin = res.filter((x) => x.r === null).length;
    const mal = res.length - ok - sin;
    const pct = Math.round((ok / res.length) * 100);
    const aprobado = pct >= ex.aprobatorio;

    const temas = {};
    res.forEach((x) => {
      const t = temas[x.p.tema] || (temas[x.p.tema] = { ok: 0, n: 0, modulo: x.p.modulo });
      t.n++; if (x.ok) t.ok++;
    });
    const repasar = Object.entries(temas).filter(([, t]) => t.ok / t.n < 0.7);
    const modIdx = (id) => DATA.modulos.findIndex((m) => m.id === id) + 1;

    if (window.KronosCuenta) {
      window.KronosCuenta.guardarResultado({
        modo, correctas: ok, incorrectas: mal, sinResponder: sin, total: res.length, porcentaje: pct, aprobado,
        segundos: Math.min(usados, segundosTotal ?? usados),
        porTema: Object.fromEntries(Object.entries(temas).map(([k, v]) => [k, { ok: v.ok, n: v.n }])),
      });
    }

    // Copia en este navegador para "Mi avance" (la de la cuenta ya la guardó KronosCuenta).
    import('./historial.js').then((H) => H.registrar({
      curso: CURSO, cursoTitulo: DATA.titulo, modo, correctas: ok, incorrectas: mal, sinResponder: sin, total: res.length, porcentaje: pct, aprobado,
      segundos: Math.min(usados, segundosTotal ?? usados),
      porTema: Object.fromEntries(Object.entries(temas).map(([k, v]) => [k, { ok: v.ok, n: v.n }])),
    }, { nube: false })).catch(() => {});

    if (modo === 'cronometrado' && aprobado) {
      DATA.modulos.forEach((m) => m.actividades.forEach((a, ai) => { if (a.tipo === 'examen') marcar(`${m.id}-${ai}`, true); }));
    }

    $('examBody').hidden = true;
    $('examResult').hidden = false;
    $('examResult').innerHTML = `
      <div class="result-head ${aprobado ? 'pass' : 'fail'}">
        <div class="score-ring" style="--p:${pct}"><span>${pct}%</span></div>
        <div>
          <p class="eyebrow">${modo === 'muestra' ? 'Examen muestra' : 'Examen cronometrado'}${porTiempo ? ' · se acabó el tiempo' : ''}</p>
          <h2>${aprobado ? '¡Aprobado!' : 'Aún no apruebas'}</h2>
          <p class="muted">${ok} de ${res.length} correctas · aprobatorio ${ex.aprobatorio}%</p>
        </div>
      </div>
      <ul class="result-stats">
        <li><strong class="c-ok">${ok}</strong>Correctas</li>
        <li><strong class="c-bad">${mal}</strong>Incorrectas</li>
        <li><strong>${sin}</strong>Sin responder</li>
        <li><strong>${mmss(Math.min(usados, segundosTotal ?? usados))}</strong>${segundosTotal ? `de ${mmss(segundosTotal)}` : 'Tiempo'}</li>
      </ul>

      <h3 class="h3">Resultado por tema</h3>
      <table class="by-topic">
        <thead><tr><th>Tema</th><th>Aciertos</th><th>Dominio</th></tr></thead>
        <tbody>${Object.entries(temas).map(([nombre, t]) => {
          const p = Math.round((t.ok / t.n) * 100);
          return `<tr><td>${esc(nombre)}</td><td>${t.ok}/${t.n}</td><td><span class="tbar"><span style="width:${p}%;background:${p >= 70 ? 'var(--ok)' : p >= 50 ? '#f6ad55' : 'var(--bad)'}"></span></span> ${p}%</td></tr>`;
        }).join('')}</tbody>
      </table>

      ${repasar.length ? `<div class="recos"><h3 class="h3">Te recomendamos repasar</h3><ul>${repasar.map(([nombre, t]) => `
        <li><strong>${esc(nombre)}</strong> → <a href="#clases/${esc(t.modulo)}">Módulo ${modIdx(t.modulo)} de la ruta</a> · <a href="#flashcards/${esc(nombre)}">flash cards</a></li>`).join('')}</ul></div>`
        : '<div class="recos ok"><h3 class="h3">Dominas todos los temas evaluados</h3><p>Repasa las flash cards durante la semana para no olvidarlo.</p></div>'}

      <h3 class="h3">Revisión pregunta por pregunta</h3>
      <ol class="review">${res.map((x, i) => `
        <li class="${x.ok ? 'r-ok' : x.r === null ? 'r-none' : 'r-bad'}">
          <p class="q-meta">${x.ok ? '✔ Correcta' : x.r === null ? '— Sin responder' : '✘ Incorrecta'} · ${esc(x.p.tema)}</p>
          <p class="caso">${esc(x.p.caso)}</p>
          <p class="q-preg">${i + 1}. ${esc(x.p.pregunta)}</p>
          ${x.r !== null && !x.ok ? `<p class="tu">Tu respuesta: ${String.fromCharCode(65 + x.r)}) ${esc(x.p.opciones[x.r])}</p>` : ''}
          <p class="correcta">Respuesta correcta: ${String.fromCharCode(65 + x.p.correcta)}) ${esc(x.p.opciones[x.p.correcta])}</p>
          <p class="exp">${G(esc(x.p.explicacion))}</p>
        </li>`).join('')}</ol>

      <div class="cta">
        <button class="btn" id="repetir">Volver a los exámenes</button>
        <a class="btn ghost" href="#clases">Ir a la ruta de estudio</a>
      </div>`;
    $('repetir').addEventListener('click', () => { $('examResult').hidden = true; $('examGate').hidden = false; $('codigo').value = ''; window.scrollTo({ top: 0, behavior: 'smooth' }); });
    window.scrollTo({ top: $('examResult').offsetTop - 80, behavior: 'smooth' });
  }

  $('terminar').addEventListener('click', (e) => {
    e.preventDefault();
    const faltan = actuales.filter((_, i) => !document.querySelector(`input[name="p${i}"]:checked`)).length;
    if (faltan && !$('terminar').dataset.confirm) {
      $('terminar').dataset.confirm = '1';
      $('terminar').textContent = `Te faltan ${faltan}. Toca otra vez para calificar`;
      setTimeout(() => { delete $('terminar').dataset.confirm; $('terminar').textContent = 'Terminar y calificar'; }, 4000);
      return;
    }
    delete $('terminar').dataset.confirm; $('terminar').textContent = 'Terminar y calificar';
    terminar(false);
  });
}


/* ---------- Modo gym ----------
   Flash cards a pantalla completa para caminadora, bici o escaleras: letras grandes, botones grandes,
   avance automático (pregunta → respuesta → siguiente), lectura en voz alta opcional y pantalla encendida. */
function setupGym() {
  const g = {
    mazo: [], i: 0, fase: 0, pausa: false, t: null, inicio: 0, dur: 12000, wake: null,
    voz: false,
  };
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem('kronos-gym') || '{}'); } catch (e) { prefs = {}; }
  const guardarPrefs = () => { try { localStorage.setItem('kronos-gym', JSON.stringify({ tiempo: $('gymTiempo').value, voz: $('gymVoz').checked })); } catch (e) { /* sin almacenamiento */ } };
  if (prefs.tiempo) $('gymTiempo').value = prefs.tiempo;
  const hayVoz = 'speechSynthesis' in window;
  if (!hayVoz) $('gymVoz').closest('label').hidden = true;
  else $('gymVoz').checked = !!prefs.voz;

  const temas = [...new Set(DATA.flashcards.map((c) => c.tema))];
  $('gymFiltro').innerHTML = ['<option value="">Todos los temas</option>', ...temas.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`)].join('');

  const barajar = (a) => { a = [...a]; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const hablar = (texto, alTerminar) => {
    if (!g.voz || !hayVoz) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'es-MX'; u.rate = 1;
    const v = speechSynthesis.getVoices().find((x) => /^es(-|_)MX/i.test(x.lang)) || speechSynthesis.getVoices().find((x) => /^es/i.test(x.lang));
    if (v) u.voice = v;
    u.onend = alTerminar;
    speechSynthesis.speak(u);
    return true;
  };
  const pantallaEncendida = async () => {
    try { if ('wakeLock' in navigator && !g.wake) { g.wake = await navigator.wakeLock.request('screen'); g.wake.addEventListener('release', () => { g.wake = null; }); } } catch (e) { /* no disponible */ }
  };

  function pintar() {
    clearTimeout(g.t);
    const c = g.mazo[g.i];
    if (!c) return;
    $('gymTema').textContent = c.tema;
    $('gymCuenta').textContent = `${g.i + 1} / ${g.mazo.length}`;
    $('gymFrente').textContent = c.frente;
    $('gymReverso').textContent = c.reverso;
    $('gymTarjeta').classList.toggle('volteada', g.fase === 1);
    animarBarra();
    if (g.pausa) return;
    const mitad = g.dur / 2;
    if (g.fase === 0) {
      // Pregunta: se lee (si la voz está activa) y luego se muestra la respuesta.
      const leyendo = hablar(c.frente, () => { if (!g.pausa && g.fase === 0) g.t = setTimeout(voltear, 1200); });
      if (!leyendo) g.t = setTimeout(voltear, mitad);
    } else {
      const leyendo = hablar('Respuesta: ' + c.reverso, () => { if (!g.pausa && g.fase === 1) g.t = setTimeout(siguiente, 1500); });
      if (!leyendo) g.t = setTimeout(siguiente, mitad);
    }
  }
  function animarBarra() {
    const b = $('gymBarra');
    b.style.transition = 'none'; b.style.width = g.fase === 0 ? '0%' : '50%';
    if (g.pausa || g.voz) return;
    requestAnimationFrame(() => requestAnimationFrame(() => { b.style.transition = `width ${g.dur / 2000}s linear`; b.style.width = g.fase === 0 ? '50%' : '100%'; }));
  }
  const voltear = () => { g.fase = 1; pintar(); };
  const siguiente = () => { g.fase = 0; g.i = (g.i + 1) % g.mazo.length; if (g.i === 0) g.mazo = barajar(g.mazo); pintar(); };
  const anterior = () => { g.fase = 0; g.i = (g.i - 1 + g.mazo.length) % g.mazo.length; pintar(); };
  const pausar = (valor) => {
    g.pausa = valor === undefined ? !g.pausa : valor;
    $('gymPausa').textContent = g.pausa ? '▶' : '❚❚';
    $('gymPausa').setAttribute('aria-label', g.pausa ? 'Continuar' : 'Pausar');
    if (g.pausa) { clearTimeout(g.t); if (hayVoz) speechSynthesis.cancel(); }
    pintar();
  };
  function cargarMazo() {
    const tema = $('gymFiltro').value;
    g.mazo = barajar(DATA.flashcards.filter((c) => !tema || c.tema === tema));
    g.i = 0; g.fase = 0;
  }
  // Las partes del modo gym que se ocultan mientras se muestra la advertencia de seguridad.
  const partesGym = () => ['.gym-top', '.gym-tarjeta', '.gym-barra', '.gym-controles', '.gym-ajustes'].map((s) => document.querySelector('#gym ' + s));
  function abrir() {
    // Primero la advertencia de seguridad, cada vez.
    clearTimeout(g.t); if (hayVoz) speechSynthesis.cancel();
    $('gym').hidden = false; document.body.classList.add('no-scroll');
    partesGym().forEach((el) => { el.hidden = true; });
    $('gymAviso').hidden = false;
    if (!hayVoz) $('gymAvisoVoz').closest('label').hidden = true;
    $('gymAvisoVoz').checked = $('gymVoz').checked;
    $('gymEmpezar').focus();
  }
  function empezar() {
    $('gymVoz').checked = $('gymAvisoVoz').checked; guardarPrefs();
    $('gymAviso').hidden = true;
    partesGym().forEach((el) => { el.hidden = false; });
    g.dur = Number($('gymTiempo').value) * 1000; g.voz = $('gymVoz').checked;
    cargarMazo();
    if (!g.mazo.length) { cerrar(); return; }
    pantallaEncendida();
    pausar(false);
    $('gymPausa').focus();
  }
  function cerrar() {
    clearTimeout(g.t); if (hayVoz) speechSynthesis.cancel();
    $('gym').hidden = true; document.body.classList.remove('no-scroll');
    if (g.wake) { g.wake.release().catch(() => {}); g.wake = null; }
  }

  document.querySelectorAll('.gym-abrir').forEach((b) => b.addEventListener('click', abrir));
  $('gymCerrar').addEventListener('click', cerrar);
  $('gymEmpezar').addEventListener('click', empezar);
  $('gymNoEmpezar').addEventListener('click', cerrar);
  $('gymSig').addEventListener('click', siguiente);
  $('gymAnt').addEventListener('click', anterior);
  $('gymPausa').addEventListener('click', () => pausar());
  $('gymTarjeta').addEventListener('click', () => { if (g.fase === 0) voltear(); else siguiente(); });
  $('gymTiempo').addEventListener('change', () => { g.dur = Number($('gymTiempo').value) * 1000; guardarPrefs(); pintar(); });
  $('gymVoz').addEventListener('change', () => { g.voz = $('gymVoz').checked; guardarPrefs(); if (!g.voz && hayVoz) speechSynthesis.cancel(); pintar(); });
  $('gymFiltro').addEventListener('change', () => { cargarMazo(); pintar(); });
  document.addEventListener('keydown', (e) => {
    if ($('gym').hidden) return;
    if (e.key === 'Escape') { cerrar(); return; }
    if (!$('gymAviso').hidden) return;
    if (e.key === 'Escape') cerrar();
    else if (e.key === ' ') { e.preventDefault(); pausar(); }
    else if (e.key === 'ArrowRight') siguiente();
    else if (e.key === 'ArrowLeft') anterior();
  });
  // Al regresar a la pestaña, volver a pedir que la pantalla no se apague.
  document.addEventListener('visibilitychange', () => { if (!$('gym').hidden && document.visibilityState === 'visible') pantallaEncendida(); });
}
