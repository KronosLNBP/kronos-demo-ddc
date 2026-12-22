// Simulador de examen de KronosMedicine (simulador.html).
// - "enarm": preguntas de los bancos de todos los cursos (menos los experimentales de humanidades)
//   + los casos clínicos de egreso de áreas troncales. Resultado agrupado en las áreas del ENARM.
// - "profesional": casos de content/egreso.json (tipo EGEL).
// 100 preguntas, un solo reloj, sin ver la respuesta hasta calificar. Se puede regresar y marcar.
(function () {
  'use strict';
  const N = 100;
  const MINUTOS = 100;
  const LETRAS = ['A', 'B', 'C', 'D', 'E'];
  const EXCLUIR = ['historia-medicina', 'medicina-basica']; // cursos que no son de examen clínico (humanidades e introducción)
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const barajar = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const mmss = (s) => `${Math.floor(s / 3600) ? Math.floor(s / 3600) + ':' : ''}${String(Math.floor((s % 3600) / 60)).padStart(Math.floor(s / 3600) ? 2 : 1, '0')}:${String(s % 60).padStart(2, '0')}`;

  // Áreas del ENARM para agrupar el resultado.
  const AREA_ENARM = {
    'Pediatría': 'Pediatría', 'Neonatología': 'Pediatría',
    'Obstetricia': 'Ginecología y obstetricia', 'Ginecología': 'Ginecología y obstetricia', 'Embriología': 'Ginecología y obstetricia',
    'Cirugía': 'Cirugía y urgencias', 'Cirugía General': 'Cirugía y urgencias', 'Urgencias': 'Cirugía y urgencias', 'Urología': 'Cirugía y urgencias', 'Otorrinolaringología': 'Cirugía y urgencias',
    'Salud pública': 'Salud pública', 'Medicina preventiva': 'Salud pública', 'Epidemiología': 'Salud pública', 'Medicina familiar': 'Salud pública',
    'Fundamentos de la investigación': 'Salud pública', 'Metodología': 'Salud pública', 'Bioestadística': 'Salud pública',
  };
  const areaEnarm = (a) => AREA_ENARM[a] || (/cirug/i.test(a) ? 'Cirugía y urgencias' : /pediatr|cadera/i.test(a) ? 'Pediatría' : 'Medicina interna');
  // Casos de egreso que sí entran al simulador ENARM (clínicos).
  const EGRESO_CLINICO = ['Pediatría', 'Obstetricia', 'Ginecología', 'Urgencias', 'Cirugía', 'Geriatría', 'Psiquiatría', 'Neurología', 'Gastroenterología', 'Hematología', 'Nefrología', 'Urología', 'Oncología', 'Infectología', 'Cardiología', 'Endocrinología', 'Neumología', 'Dermatología', 'Otorrinolaringología', 'Medicina familiar', 'Farmacología'];

  let bancos = { enarm: [], profesional: [] };
  let modo = 'enarm';
  let lista = [], resp = [], marcadas = new Set(), i = 0, restante = 0, inicio = 0, tic = null;

  function mostrar(id) { ['inicio', 'examen', 'resultado'].forEach((s) => { $(s).hidden = s !== id; }); scrollTo(0, 0); }

  // Elige N preguntas repartidas entre grupos (cursos o áreas) para cubrir todo.
  function seleccion(banco) {
    const grupos = {};
    barajar(banco).forEach((q) => { (grupos[q.grupo] = grupos[q.grupo] || []).push(q); });
    const g = barajar(Object.values(grupos)); const out = [];
    while (out.length < N && g.some((x) => x.length)) g.forEach((x) => { if (x.length && out.length < N) out.push(x.shift()); });
    return barajar(out).map((q) => {
      const orden = barajar(q.opciones.map((_, k) => k));
      return { q, ops: orden.map((k) => q.opciones[k]), ok: orden.indexOf(q.correcta) };
    });
  }

  function comenzar() {
    lista = seleccion(bancos[modo]);
    resp = new Array(lista.length).fill(null); marcadas = new Set(); i = 0;
    restante = MINUTOS * 60; inicio = Date.now();
    mostrar('examen'); pintar(); reloj();
    clearInterval(tic);
    tic = setInterval(() => { restante = MINUTOS * 60 - Math.round((Date.now() - inicio) / 1000); reloj(); if (restante <= 0) calificar(true); }, 1000);
    // Hacer un examen cuenta para la racha de estudio.
    Promise.all([import('./firebase.js'), import('./logros.js')]).then(([F, L]) => {
      let hecho = false;
      const u = F.auth.onAuthStateChanged((user) => { if (hecho) return; hecho = true; u(); L.marcarEstudio(user || null); });
      setTimeout(() => { if (!hecho) { hecho = true; L.marcarEstudio(null); } }, 4000);
    }).catch(() => {});
  }

  function reloj() {
    $('relojTxt').textContent = mmss(Math.max(restante, 0));
    $('reloj').classList.toggle('poco', restante <= 300);
  }

  function pintar() {
    const x = lista[i];
    const hechas = resp.filter((r) => r !== null).length;
    $('cuenta').textContent = `Pregunta ${i + 1} de ${lista.length}`;
    $('avance').style.width = `${(hechas / lista.length) * 100}%`;
    $('area').textContent = x.q.etiqueta;
    $('caso').textContent = x.q.caso || '';
    $('caso').hidden = !x.q.caso;
    $('preg').textContent = x.q.pregunta;
    $('ops').innerHTML = x.ops.map((t, k) => `<button type="button" class="op ${resp[i] === k ? 'elegida' : ''}" data-k="${k}" aria-pressed="${resp[i] === k}"><span class="letra">${LETRAS[k]}</span><span>${esc(t)}</span></button>`).join('');
    $('ant').disabled = i === 0;
    $('sig').textContent = i === lista.length - 1 ? 'Revisar y terminar' : 'Siguiente →';
    $('marcar').setAttribute('aria-pressed', String(marcadas.has(i)));
    $('marcar').textContent = marcadas.has(i) ? '⚑ Marcada' : '⚑ Marcar';
    $('mapaInfo').textContent = `· ${hechas}/${lista.length} contestadas${marcadas.size ? ` · ${marcadas.size} marcadas` : ''}`;
    $('mapa').innerHTML = lista.map((_, j) => `<button type="button" data-j="${j}" class="${resp[j] !== null ? 'hecha' : ''} ${marcadas.has(j) ? 'marcada' : ''} ${j === i ? 'actual' : ''}" aria-label="Pregunta ${j + 1}">${j + 1}</button>`).join('');
  }

  $('ops').addEventListener('click', (e) => {
    const b = e.target.closest('.op'); if (!b) return;
    const k = +b.dataset.k;
    resp[i] = resp[i] === k ? null : k;
    pintar();
  });
  $('ant').addEventListener('click', () => { if (i > 0) { i--; pintar(); scrollTo(0, 0); } });
  $('sig').addEventListener('click', () => {
    if (i < lista.length - 1) { i++; pintar(); scrollTo(0, 0); } else { $('terminar').focus(); $('terminar').scrollIntoView({ behavior: 'smooth' }); }
  });
  $('marcar').addEventListener('click', () => { marcadas.has(i) ? marcadas.delete(i) : marcadas.add(i); pintar(); });
  $('mapa').addEventListener('click', (e) => { const b = e.target.closest('[data-j]'); if (b) { i = +b.dataset.j; pintar(); scrollTo(0, 0); } });
  $('terminar').addEventListener('click', () => {
    const faltan = resp.filter((r) => r === null).length;
    if (faltan && !$('terminar').dataset.confirm) {
      $('terminar').dataset.confirm = '1';
      $('terminar').textContent = `Te faltan ${faltan}. Toca otra vez para calificar`;
      setTimeout(() => { delete $('terminar').dataset.confirm; $('terminar').textContent = 'Terminar y calificar'; }, 4000);
      return;
    }
    calificar(false);
  });

  function calificar(porTiempo) {
    clearInterval(tic);
    delete $('terminar').dataset.confirm; $('terminar').textContent = 'Terminar y calificar';
    const usados = Math.min(Math.round((Date.now() - inicio) / 1000), MINUTOS * 60);
    let bien = 0, mal = 0, sin = 0; const fallos = []; const areas = {};
    lista.forEach((x, j) => {
      const r = resp[j];
      const a = areas[x.q.area] || (areas[x.q.area] = { ok: 0, n: 0 });
      a.n++;
      if (r === x.ok) { bien++; a.ok++; } else { if (r === null) sin++; else mal++; fallos.push({ x, r }); }
    });
    const pct = Math.round((bien / lista.length) * 100);
    $('resModo').textContent = (modo === 'enarm' ? 'Simulador ENARM' : 'Examen tipo profesional') + (porTiempo ? ' · se acabó el tiempo' : '');
    $('pct').textContent = `${pct}%`;
    $('pct').style.color = pct >= 70 ? 'var(--ok)' : pct >= 50 ? 'var(--accent-2)' : 'var(--bad)';
    $('resMsg').textContent = `${bien} de ${lista.length} correctas. ` + (pct >= 70 ? '¡Muy bien! Mantén el ritmo con un simulador por semana.' : pct >= 50 ? 'Vas bien; enfócate en las áreas con menor porcentaje.' : 'Repasa las áreas de abajo en sus cursos y vuelve a intentarlo.');
    $('nBien').textContent = bien; $('nMal').textContent = mal; $('nSin').textContent = sin; $('nTiempo').textContent = mmss(usados);
    $('porArea').innerHTML = `<thead><tr><th>Área</th><th>Aciertos</th><th>Dominio</th></tr></thead><tbody>${Object.entries(areas).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).map(([n, a]) => {
      const p = Math.round((a.ok / a.n) * 100);
      return `<tr><td>${esc(n)}</td><td>${a.ok}/${a.n}</td><td><span class="tbar"><span style="width:${p}%;background:${p >= 70 ? 'var(--ok)' : p >= 50 ? '#f6ad55' : 'var(--bad)'}"></span></span> ${p}%</td></tr>`;
    }).join('')}</tbody>`;
    $('repasoTit').hidden = !fallos.length;
    $('repaso').innerHTML = fallos.map(({ x, r }) => `
      <li><p class="q">${esc(x.q.pregunta)} <span class="muted">(${esc(x.q.etiqueta)})</span></p>
      ${r !== null ? `<p class="e">Tu respuesta: ${esc(x.ops[r])}</p>` : ''}
      <p class="r">✓ ${esc(x.ops[x.ok])}</p><p class="e">${esc(x.q.explicacion || '')}</p></li>`).join('');
    mostrar('resultado');
    import('./historial.js').then((H) => H.registrar({
      curso: `simulador-${modo}`, cursoTitulo: modo === 'enarm' ? 'Simulador ENARM' : 'Simulador tipo profesional', modo: 'simulador',
      correctas: bien, incorrectas: mal, sinResponder: sin, total: lista.length, porcentaje: pct, aprobado: pct >= 70, segundos: usados,
      porTema: areas,
    })).catch(() => {});
  }

  $('elige').addEventListener('click', (e) => {
    const b = e.target.closest('[data-modo]'); if (!b) return;
    modo = b.dataset.modo;
    document.querySelectorAll('#elige [data-modo]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    nota();
  });
  $('comenzar').addEventListener('click', comenzar);
  $('otra').addEventListener('click', () => mostrar('inicio'));
  // Si el alumno sale a la mitad, le avisamos que perderá el examen.
  addEventListener('beforeunload', (e) => { if (!$('examen').hidden) { e.preventDefault(); e.returnValue = ''; } });

  function nota() {
    const n = bancos[modo].length;
    $('nota').textContent = modo === 'enarm'
      ? `Banco de ${n} preguntas de ${new Set(bancos.enarm.map((q) => q.grupo)).size} cursos y áreas. Cada simulador saca otras 100 y cambia el orden de las respuestas.`
      : `Banco de ${n} casos tipo EGEL. Cada simulador saca otros 100 y cambia el orden de las respuestas.`;
  }

  // Carga de bancos
  const base = new URL('../../content/', document.currentScript.src);
  const json = (f) => fetch(new URL(f, base)).then((r) => { if (!r.ok) throw new Error(f); return r.json(); });
  Promise.all([json('catalogo.json'), json('egreso.json')]).then(async ([cat, eg]) => {
    const cursos = (Array.isArray(cat) ? cat : cat.cursos || []).filter((c) => !EXCLUIR.includes(c.id));
    if (!cursos.some((c) => c.id === 'ddc')) cursos.push({ id: 'ddc', titulo: 'Displasia del desarrollo de la cadera', especialidad: 'Pediatría' });
    const datos = await Promise.all(cursos.map((c) => json(`${c.id}.json`).catch(() => null)));
    datos.forEach((d, k) => {
      if (!d || !d.examen) return;
      const titulo = (cursos[k].titulo || d.titulo).replace(/\s*\(experimental\)/i, '');
      d.examen.preguntas.forEach((p) => bancos.enarm.push({ ...p, grupo: titulo, etiqueta: titulo, area: areaEnarm(cursos[k].especialidad === 'Cirugía General' ? 'Cirugía' : titulo) }));
    });
    eg.preguntas.forEach((p) => {
      bancos.profesional.push({ ...p, grupo: p.area, etiqueta: p.area, area: p.area });
      if (EGRESO_CLINICO.includes(p.area)) bancos.enarm.push({ ...p, grupo: p.area, etiqueta: p.area, area: areaEnarm(p.area) });
    });
    $('comenzar').disabled = false; $('comenzar').textContent = 'Comenzar simulador';
    nota();
  }).catch(() => {
    $('comenzar').textContent = 'No se pudieron cargar las preguntas';
    $('nota').textContent = 'Revisa tu conexión y recarga la página.';
  });
})();
