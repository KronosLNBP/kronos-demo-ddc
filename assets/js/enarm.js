// Módulo ENARM (enarm.html): plan de 6 meses, áreas prioritarias y casos de alta complejidad.
// Datos en content/enarm.json. La fecha de inicio y los casos resueltos se guardan en este navegador.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LETRAS = ['A', 'B', 'C', 'D', 'E'];
  const leer = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
  const escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } };
  const hoyISO = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date());
  const aFecha = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const iso = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
  const masMeses = (f, n) => { const r = new Date(f); r.setMonth(r.getMonth() + n); return r; };
  const corta = (f) => f.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
  const larga = (f) => f.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });

  let D, titulos = {}, proximos = [];

  const base = new URL('../../content/', document.currentScript.src);
  const json = (f) => fetch(new URL(f, base)).then((r) => { if (!r.ok) throw new Error(f); return r.json(); });
  Promise.all([json('enarm.json'), json('catalogo.json'), json('proximamente.json').catch(() => ({ cursos: [] }))]).then(([e, cat, prox]) => {
    D = e;
    (Array.isArray(cat) ? cat : cat.cursos || []).forEach((c) => { titulos[c.id] = c.titulo.replace(/\s*\(experimental\)/i, ''); });
    titulos.ddc = titulos.ddc || 'Displasia del desarrollo de la cadera';
    proximos = (prox.cursos || []);
    // La primera visita fija hoy como inicio del plan; se puede cambiar con el calendario.
    let inicio = leer('kronos_enarm_inicio', null);
    if (!inicio) { inicio = hoyISO(); escribir('kronos_enarm_inicio', inicio); }
    $('fechaInicio').value = inicio;
    $('fechaInicio').addEventListener('change', () => { if ($('fechaInicio').value) { escribir('kronos_enarm_inicio', $('fechaInicio').value); pintarPlan(); } });
    pintarPlan(); pintarAreas(); pintarCasos();
  }).catch(() => { $('hoy').innerHTML = '<p>No se pudo cargar el módulo. Revisa tu conexión y recarga la página.</p>'; });

  const linkCurso = (id) => titulos[id]
    ? `<a href="curso.html?id=${encodeURIComponent(id)}">${esc(titulos[id])}</a>`
    : `<span class="prox">${esc(id)} · próximamente</span>`;

  // Flash cards que tocan hoy en todos los cursos (plan de 7 días de cada curso).
  function tarjetasHoy() {
    let n = 0; const h = hoyISO();
    try {
      for (let k = 0; k < localStorage.length; k++) {
        const key = localStorage.key(k);
        if (!/^kronos-.+-repaso$/.test(key)) continue;
        Object.values(JSON.parse(localStorage.getItem(key)) || {}).forEach((r) => { if (r && !r.dominada && r.proxima && r.proxima <= h) n++; });
      }
    } catch (e) { /* sin almacenamiento */ }
    return n;
  }

  function pintarPlan() {
    const inicio = aFecha($('fechaInicio').value || hoyISO());
    const hoy = aFecha(hoyISO());
    const fin = masMeses(inicio, D.plan.length);
    $('fechaExamen').textContent = `Terminas el ${larga(fin)}.`;
    let actual = -1;
    $('meses').innerHTML = D.plan.map((m, k) => {
      const de = masMeses(inicio, k); const a = new Date(masMeses(inicio, k + 1) - 864e5);
      if (hoy >= de && hoy <= a) actual = k;
      const cursos = m.cursos.map(linkCurso).join('');
      const extra = m.intensivo ? '<a href="simulador.html">Simulador ENARM semanal</a><a href="#casos">Casos complejos</a><a href="egreso.html">Casos de egreso</a>' : '';
      return `<li class="${hoy >= de && hoy <= a ? 'actual' : ''} ${m.intensivo ? 'intensivo' : ''}">
        <p class="mes-tit"><b>Mes ${m.mes} · ${esc(m.titulo)}</b><span class="fechas">${corta(de)} – ${corta(a)}</span>${hoy >= de && hoy <= a ? '<span class="tag">Estás aquí</span>' : ''}</p>
        <p>${esc(m.meta)}</p>
        ${cursos || extra ? `<div class="en-chips">${cursos}${extra}</div>` : ''}
      </li>`;
    }).join('');

    // Tarjeta "Hoy"
    const n = tarjetasHoy();
    const repaso = n ? `<a class="btn ghost" href="#plan">🃏 ${n} flash card${n === 1 ? '' : 's'} para repasar hoy</a>` : '';
    let html;
    if (hoy < inicio) {
      html = `<h2>Tu plan empieza el ${larga(inicio)}</h2><p>Mientras tanto, haz un simulador para conocer tu punto de partida.</p><div class="acciones-hoy"><a class="btn" href="simulador.html">Hacer un simulador</a></div>`;
    } else if (actual < 0) {
      html = `<h2>¡Terminaste el plan de 6 meses!</h2><p>Mantente con un simulador por semana y repasa las áreas con menor porcentaje en <a href="app.html#avance">Mi avance</a>.</p><div class="acciones-hoy"><a class="btn" href="simulador.html">Hacer un simulador</a>${repaso}</div>`;
    } else {
      const m = D.plan[actual];
      const dias = Math.floor((hoy - masMeses(inicio, actual)) / 864e5);
      const semana = Math.min(Math.floor(dias / 7) + 1, 5);
      let tarea;
      if (m.intensivo) tarea = semana >= 4 ? 'Última etapa: repaso ligero de tus áreas más débiles y descanso antes del examen.' : `Semana ${semana} del intensivo: haz tu simulador ENARM de la semana y un caso complejo.`;
      else if (m.cursos[semana - 1]) tarea = `Curso de esta semana: ${linkCurso(m.cursos[semana - 1])}.`;
      else tarea = semana >= 4 && (actual === 1 || actual === 3) ? 'Cierre de mes: haz un simulador ENARM.' : 'Esta semana: casos de egreso del área y un caso de alta complejidad.';
      const accion = m.intensivo || /simulador/.test(tarea) ? '<a class="btn" href="simulador.html">Ir al simulador</a>'
        : m.cursos[semana - 1] ? `<a class="btn" href="curso.html?id=${encodeURIComponent(m.cursos[semana - 1])}">Abrir el curso</a>` : '<a class="btn" href="egreso.html">Casos de egreso</a>';
      html = `<p class="eyebrow">Hoy · mes ${m.mes}, semana ${semana}</p><h2>${esc(m.titulo)}</h2><p>${tarea}</p><div class="acciones-hoy">${accion}${repaso}</div>`;
    }
    $('hoy').innerHTML = html;
  }

  function pintarAreas() {
    $('listaAreas').innerHTML = D.areas.map((a) => {
      const prox = proximos.filter((p) => (a.id === 'pediatria' && /pediatr/i.test(p.titulo + p.especialidad)) || (a.id === 'gineco' && /gineco|obstet/i.test(p.titulo + p.especialidad)));
      return `<div class="en-area">
        <h3>${esc(a.icono)} ${esc(a.nombre)}</h3>
        <p class="sub">Temas prioritarios</p>
        <ol>${a.prioridad.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
        <p class="sub">Practica con</p>
        <div class="en-chips">${a.cursos.map(linkCurso).join('')}${prox.map((p) => `<span class="prox">${esc(p.titulo)} · próximamente</span>`).join('')}${(a.egreso || []).length ? '<a href="egreso.html">Casos de egreso</a>' : ''}<a href="simulador.html">Simulador</a></div>
      </div>`;
    }).join('');
  }

  function pintarCasos() {
    const hechos = leer('kronos_enarm_casos', []);
    $('listaCasos').innerHTML = D.casos.map((c) => `
      <button type="button" data-caso="${esc(c.id)}"><span class="area">${esc(c.area)}</span><b>${esc(c.titulo)}</b>${hechos.includes(c.id) ? '<span class="hecho">✓ Resuelto</span>' : ''}</button>`).join('');
  }
  $('listaCasos').addEventListener('click', (e) => { const b = e.target.closest('[data-caso]'); if (b) abrirCaso(b.dataset.caso, 0, 0); });

  function abrirCaso(id, paso, aciertos) {
    const c = D.casos.find((x) => x.id === id);
    const p = c.preguntas[paso];
    const box = $('caso');
    box.hidden = false;
    box.innerHTML = `<article class="qcard">
      <span class="area">${esc(c.area)} · ${esc(c.titulo)}</span>
      <p class="caso">${esc(c.caso)}</p>
      <p class="paso">Pregunta ${paso + 1} de ${c.preguntas.length}</p>
      <p class="preg">${esc(p.pregunta)}</p>
      <div class="ops">${p.opciones.map((o, k) => `<button type="button" class="op" data-k="${k}"><span class="letra">${LETRAS[k]}</span><span>${esc(o)}</span></button>`).join('')}</div>
      <div class="fbx"></div>
    </article>
    <p class="center cerrar"><button class="link" type="button" data-cerrar>Cerrar el caso</button></p>`;
    box.querySelector('[data-cerrar]').onclick = () => { box.hidden = true; $('casos').scrollIntoView({ behavior: 'smooth' }); };
    box.querySelector('.ops').onclick = (e) => {
      const b = e.target.closest('.op'); if (!b || b.disabled) return;
      const k = +b.dataset.k; const ok = k === p.correcta;
      box.querySelectorAll('.op').forEach((x, j) => {
        x.disabled = true;
        if (j === p.correcta) { x.classList.add('bien'); x.insertAdjacentHTML('beforeend', '<span class="marca">✓ Correcta</span>'); } else if (j === k) { x.classList.add('mal'); x.insertAdjacentHTML('beforeend', '<span class="marca">✗ Tu respuesta</span>'); }
      });
      const total = aciertos + (ok ? 1 : 0);
      const ultimo = paso === c.preguntas.length - 1;
      box.querySelector('.fbx').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><strong>${ok ? '¡Correcto!' : 'Incorrecto'}</strong><p>${esc(p.explicacion)}</p></div>
        <button class="btn sig" type="button">${ultimo ? `Terminar caso (${total}/${c.preguntas.length})` : 'Siguiente pregunta →'}</button>`;
      box.querySelector('.sig').onclick = () => {
        if (!ultimo) { abrirCaso(id, paso + 1, total); return; }
        const hechos = leer('kronos_enarm_casos', []);
        if (!hechos.includes(id)) escribir('kronos_enarm_casos', [...hechos, id]);
        box.hidden = true; pintarCasos();
        import('./historial.js').then((H) => H.registrar({ curso: 'enarm-casos', cursoTitulo: 'Casos de alta complejidad', modo: 'caso', correctas: total, incorrectas: c.preguntas.length - total, sinResponder: 0, total: c.preguntas.length, porcentaje: Math.round((total / c.preguntas.length) * 100), aprobado: total === c.preguntas.length, porTema: { [c.area]: { ok: total, n: c.preguntas.length } } })).catch(() => {});
        $('casos').scrollIntoView({ behavior: 'smooth' });
      };
    };
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
})();
