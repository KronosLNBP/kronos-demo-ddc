// Etiquetas "experimental" (pedido de Manuel, 20 dic 2026).
// - Se ven como siempre; SOLO al pasar el puntero (o tocar) la palabra "experimental" toma el color
//   de la temporada (Navidad, San Valentín…, de temas.js) o azul en fechas no festivas.
// - Psicología y Fisioterapia (con respaldo indirecto de especialistas): siempre amarillo, sin importar la temporada.
// Envuelve la palabra de "(experimental)" / "(especial)" y las insignias "CURSO EXPERIMENTAL".
// - "(especial)": cursos de conocimiento, no de práctica (Historia de la medicina): morado al pasar el puntero.
// Cargar después de temas.js. Se aplica también a lo que se pinte después (catálogo, cursos).
(function () {
  'use strict';
  var AZUL = '#63b3ed';
  var AMARILLO = '#f6e05e';
  var ESPECIALES = /psicolog[ií]a|fisioterapia/i;
  var MORADO = '#b794f4'; // cursos "especiales" de conocimiento (Historia de la medicina)
  var t = window.KronosTema;
  var temporada = t && t.a ? t.a : AZUL;

  var st = document.createElement('style');
  // Se ve igual que antes; solo al pasar el puntero (o tocarla) la palabra "experimental" toma su color.
  st.textContent =
    '.exp-tag{color:inherit;transition:color .2s,text-shadow .2s;cursor:help}' +
    '.exp-tag:hover,.exp-tag:focus,.exp-tag:active{color:var(--exp-c);text-shadow:0 0 12px color-mix(in srgb,var(--exp-c) 45%,transparent);outline:none}' +
    '.exp-tag.exp-esp{--exp-c:' + AMARILLO + '}' +
    '.exp-tag.exp-especial{--exp-c:' + MORADO + '}' +
    '.exp-badge{transition:color .2s,background-color .2s,border-color .2s;cursor:help}' +
    '.exp-badge:hover,.exp-badge:focus,.exp-badge:active{color:#0b1020!important;background:var(--exp-c)!important;border-color:var(--exp-c)!important;outline:none}' +
    ':root{--exp-c:' + temporada + '}';
  document.head.appendChild(st);

  function esEspecial(texto) { return ESPECIALES.test(texto || ''); }

  // "Psicología (experimental)" → "Psicología <span class=exp-tag>experimental</span>"
  function marcarTexto(nodo) {
    var txt = nodo.nodeValue;
    var re = /\s*\((experimental|especial)\)/gi;
    if (!re.test(txt)) return;
    var padre = nodo.parentNode;
    if (!padre || padre.closest('script,style,textarea,input,title,option,.exp-tag')) return;
    var frag = document.createDocumentFragment();
    var ultimo = 0;
    txt.replace(/\s*\((experimental|especial)\)/gi, function (m, palabra, pos) {
      var espacio = (m.match(/^\s*/) || [''])[0];
      frag.appendChild(document.createTextNode(txt.slice(ultimo, pos) + espacio + '('));
      var s = document.createElement('span');
      // ¿De qué curso es? El texto que va justo antes en el mismo nodo (o el del elemento).
      var contexto = txt.slice(Math.max(0, pos - 60), pos) || (padre.textContent || '');
      var esp = /especial/i.test(palabra);
      s.className = 'exp-tag' + (esp ? ' exp-especial' : esEspecial(contexto.split(/[·,|]/).pop()) ? ' exp-esp' : '');
      s.textContent = palabra.toLowerCase();
      s.tabIndex = 0; // en celular se activa al tocarla
      s.title = esp ? 'Curso especial de conocimiento: ver Términos y condiciones' : 'Curso experimental: ver Términos y condiciones';
      frag.appendChild(s);
      frag.appendChild(document.createTextNode(')'));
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
    el.classList.add('exp-badge'); el.tabIndex = 0;
    if (esEspecial(tarjeta && tarjeta.textContent)) el.style.setProperty('--exp-c', AMARILLO);
  }

  function recorrer(raiz) {
    if (!raiz || raiz.nodeType !== 1 && raiz.nodeType !== 9) return;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { return /\((experimental|especial)\)/i.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; },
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
