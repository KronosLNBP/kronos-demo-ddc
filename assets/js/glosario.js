// Glosario de KronosMedicine: marca términos médicos en un texto ya escapado y los enlaza a glosario.html.
// Uso: await KronosGlosario.cargar(); el = KronosGlosario.marcar(htmlEscapado)
(function () {
  let regex = null, porForma = {};
  const norm = (s) => s.toLowerCase();
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function preparar(data) {
    const formas = [];
    (data.terminos || []).forEach((t) => (t.formas || []).forEach((f) => { porForma[norm(f)] = t.id; formas.push(f); }));
    if (!formas.length) return;
    formas.sort((a, b) => b.length - a.length); // la forma más larga primero (p. ej. "líquido cefalorraquídeo" antes que otras)
    regex = new RegExp(`(?<![\\p{L}\\p{N}])(${formas.map(escRe).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
  }

  window.KronosGlosario = {
    cargar() {
      if (this._p) return this._p;
      this._p = fetch('content/glosario.json').then((r) => r.json()).then(preparar).catch(() => {});
      return this._p;
    },
    // Recibe HTML ya escapado (sin etiquetas) y enlaza la primera aparición de cada término.
    marcar(html) {
      if (!regex || !html) return html;
      const usados = new Set();
      return html.replace(regex, (m) => {
        const id = porForma[norm(m)];
        if (!id || usados.has(id)) return m;
        usados.add(id);
        return `<a class="term" href="glosario.html?t=${id}" target="_blank" rel="noopener" title="¿Qué significa? Toca para ver la definición">${m}</a>`;
      });
    },
  };

  // Al tocar un término dentro de una flash card, que no se voltee la tarjeta.
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('a.term')) e.stopPropagation(); }, true);
})();
