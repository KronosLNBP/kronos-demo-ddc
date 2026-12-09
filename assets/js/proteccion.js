/* Protección de contenido KronosMedicine
 * Dificulta copiar texto, descargar videos, imprimir y hacer capturas.
 * Nota: en la web ninguna medida bloquea al 100 % una captura de pantalla o una grabación
 * con otro dispositivo; por eso los videos llevan además una marca de agua con el nombre del alumno.
 */
(function () {
  'use strict';
  var EDITABLE = 'input, textarea, select, [contenteditable="true"]';
  var esEditable = function (el) { return el && el.closest && el.closest(EDITABLE); };

  // 1. Estilos: sin selección de texto, sin arrastrar imágenes, nada al imprimir
  var css = document.createElement('style');
  css.textContent = [
    'body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}',
    'input,textarea,select,[contenteditable="true"]{-webkit-user-select:text;user-select:text}',
    'img,video{-webkit-user-drag:none;user-drag:none}',
    'video::-internal-media-controls-download-button{display:none}',
    'video::-webkit-media-controls-enclosure{overflow:hidden}',
    '.kp-wrap{position:relative;display:block}',
    '.kp-marca{position:absolute;pointer-events:none;z-index:5;font:600 13px/1.2 system-ui,sans-serif;color:rgba(255,255,255,.28);text-shadow:0 0 2px rgba(0,0,0,.45);white-space:nowrap;transition:top 1.2s,left 1.2s}',
    'body.kp-oculto video,body.kp-oculto .kp-sensible{filter:blur(28px) brightness(.4)}',
    '#kp-aviso{position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;background:rgba(6,10,24,.92);color:#e8eefc;font:700 20px system-ui,sans-serif;text-align:center;padding:24px}',
    'body.kp-oculto #kp-aviso{display:flex}',
    '@media print{body *{display:none!important}body:after{content:"Contenido protegido de KronosMedicine. No se permite imprimir.";display:block!important;font:20px sans-serif;padding:40px}}'
  ].join('\n');
  document.head.appendChild(css);

  // 2. Bloquear clic derecho, copiar, cortar, arrastrar y seleccionar
  ['contextmenu', 'copy', 'cut', 'dragstart', 'selectstart'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (!esEditable(e.target)) e.preventDefault(); }, true);
  });

  // 3. Atajos: guardar, imprimir, ver código, herramientas de desarrollo, copiar
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if (k === 'printscreen') { borrarPortapapeles(); ocultar(1500); }
    if (e.key === 'F12') { e.preventDefault(); return; }
    if (mod && e.shiftKey && ['i', 'j', 'c', 's'].indexOf(k) > -1) { e.preventDefault(); ocultar(1500); return; } // devtools / recorte en Mac/Win
    if (mod && ['s', 'p', 'u'].indexOf(k) > -1) { e.preventDefault(); return; }
    if (mod && ['c', 'x', 'a'].indexOf(k) > -1 && !esEditable(e.target)) { e.preventDefault(); }
  }, true);
  document.addEventListener('keyup', function (e) {
    if ((e.key || '').toLowerCase() === 'printscreen') { borrarPortapapeles(); ocultar(1500); }
  }, true);
  function borrarPortapapeles() {
    try { navigator.clipboard && navigator.clipboard.writeText('Contenido protegido · KronosMedicine'); } catch (err) {}
  }

  // 4. Si la ventana pierde el foco (herramienta de recortes, grabador, cambio de app), se ocultan los videos
  var aviso = document.createElement('div');
  aviso.id = 'kp-aviso';
  aviso.textContent = 'Contenido protegido de KronosMedicine. Regresa a la ventana para continuar.';
  var timer = null;
  function ocultar(ms) {
    document.body.classList.add('kp-oculto');
    document.querySelectorAll('video').forEach(function (v) { try { v.pause(); } catch (err) {} });
    clearTimeout(timer);
    if (ms) timer = setTimeout(mostrar, ms);
  }
  function mostrar() { document.body.classList.remove('kp-oculto'); }
  window.addEventListener('blur', function () { ocultar(); });
  window.addEventListener('focus', mostrar);
  document.addEventListener('visibilitychange', function () { if (document.hidden) ocultar(); else mostrar(); });

  // 5. Videos: sin botón de descarga, sin imagen flotante, con marca de agua del alumno
  function nombreAlumno() {
    var n = document.getElementById('userName');
    var t = n && n.textContent.trim();
    try { t = t || localStorage.getItem('kronos_nombre') || ''; } catch (err) {}
    return (t ? t + ' · ' : '') + 'KronosMedicine';
  }
  function proteger(v) {
    if (v.dataset.kp) return;
    v.dataset.kp = '1';
    v.setAttribute('controlsList', 'nodownload noremoteplayback');
    v.setAttribute('disablePictureInPicture', '');
    v.setAttribute('disableRemotePlayback', '');
    v.disablePictureInPicture = true;
    v.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    var p = v.parentElement;
    if (!p) return;
    if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
    var m = document.createElement('div');
    m.className = 'kp-marca';
    m.textContent = nombreAlumno();
    p.appendChild(m);
    var mover = function () {
      m.textContent = nombreAlumno();
      m.style.top = (8 + Math.random() * 75) + '%';
      m.style.left = (4 + Math.random() * 55) + '%';
    };
    mover();
    setInterval(mover, 6000);
  }
  function revisar() { document.querySelectorAll('video').forEach(proteger); }
  function iniciar() {
    document.body.appendChild(aviso);
    revisar();
    new MutationObserver(revisar).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
