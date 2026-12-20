// Etiquetas "experimental" (pedido de Manuel, 20 dic 2026).
// - Cursos experimentales: etiqueta con el color de la temporada (Navidad, San Valentín…, de temas.js)
//   y azul en fechas no festivas.
// - Psicología y Fisioterapia (con respaldo indirecto de especialistas): siempre amarillo, sin importar la temporada.
// Convierte el texto "(experimental)" y las insignias "CURSO EXPERIMENTAL" en una etiqueta de color.
// Cargar después de temas.js. Se aplica también a lo que se pinte después (catálogo, cursos).
(function () {
  'use strict';
  var AZUL = '#63b3ed';
  var AMARILLO = '#f6e05e';
  var ESPECIALES = /psicolog[ií]a|fisioterapia/i;
  var t = window.KronosTema;
  var temporada = t && t.a ? t.a : AZUL;

  var st = document.createElement('style');
  st.textContent =
    '.exp-tag{display:inline-flex;align-items:center;gap:4px;vertical-align:middle;margin-left:6px;padding:2px 9px;border-radius:999px;font-size:.68em;font-weight:800;letter-spacing:.04em;text-transform:uppercase;line-height:1.5;white-space:nowrap;' +
    'color:var(--exp-c);background:color-mix(in srgb,var(--exp-c) 16%,transparent);border:1px solid color-mix(in srgb,var(--exp-c) 55%,transparent)}' +
    '.exp-tag.exp-esp{--exp-c:' + AMARILLO + '}' +
    '.exp-badge{color:#0b1020!important;background:var(--exp-c)!important;border-color:var(--exp-c)!important}' +
    ':root{--exp-c:' + temporada + '}';
  document.head.appendChild(st);

  function esEspecial(texto) { return ESPECIALES.test(texto || ''); }

  // "Psicología (experimental)" → "Psicología <span class=exp-tag>experimental</span>"
  function marcarTexto(nodo) {
    var txt = nodo.nodeValue;
    var re = /\s*\(experimental\)/gi;
    if (!re.test(txt)) return;
    var padre = nodo.parentNode;
    if (!padre || padre.closest('script,style,textarea,input,title,option,.exp-tag')) return;
    var frag = document.createDocumentFragment();
    var ultimo = 0;
    txt.replace(/\s*\(experimental\)/gi, function (m, pos) {
      var antes = txt.slice(ultimo, pos);
      frag.appendChild(document.createTextNode(antes));
      var s = document.createElement('span');
      // ¿De qué curso es? El texto que va justo antes en el mismo nodo (o el del elemento).
      var contexto = txt.slice(Math.max(0, pos - 60), pos) || (padre.textContent || '');
      s.className = 'exp-tag' + (esEspecial(contexto.split(/[·,|]/).pop()) ? ' exp-esp' : '');
      s.textContent = 'experimental';
      frag.appendChild(s);
      ultimo = pos + m.length;
      return m;
    });
    frag.appendChild(document.createTextNode(txt.slice(ultimo)));
    padre.replaceChild(frag, nodo);
  }

  // Insignias que solo dicen "Curso experimental" (catálogo): se pintan del color que toca.
  function marcarInsignia(el) {
    if (el.dataset.exp) return;
    el.dataset.exp = '1';
    var tarjeta = el.closest('article, li, .course-card, [class*="rounded-2xl"], [class*="rounded-xl"]') || el.parentNode;
    el.classList.add('exp-badge');
    if (esEspecial(tarjeta && tarjeta.textContent)) el.style.setProperty('--exp-c', AMARILLO);
  }

  function recorrer(raiz) {
    if (!raiz || raiz.nodeType !== 1 && raiz.nodeType !== 9) return;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { return /\(experimental\)/i.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; },
    });
    var lista = []; while (w.nextNode()) lista.push(w.currentNode);
    lista.forEach(marcarTexto);
    (raiz.querySelectorAll ? raiz.querySelectorAll('span, small, p, div') : []).forEach(function (el) {
      if (el.children.length === 0 && /^\s*curso experimental\s*$/i.test(el.textContent)) marcarInsignia(el);
    });
  }

  function iniciar() {
    recorrer(document.body);
    var pendiente = false;
    new MutationObserver(function () {
      if (pendiente) return; pendiente = true;
      requestAnimationFrame(function () { pendiente = false; recorrer(document.body); });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
