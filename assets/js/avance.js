// "Mi avance" en app.html: historial de exámenes, gráfica, avance por curso y temas a reforzar.
// Junta los resultados guardados en la cuenta (users/{uid}/resultados) y los de este navegador (historial.js).
import { db } from './firebase.js';
import { collection, getDocs, query, orderBy, limit } from 'https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js';
import { leerLocal } from './historial.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NOMBRES = { egreso: 'Exámenes de egreso', 'simulador-enarm': 'Simulador ENARM', 'simulador-profesional': 'Simulador tipo profesional', 'enarm-casos': 'Casos de alta complejidad', ddc: 'Displasia del desarrollo de la cadera' };
const esCurso = (id) => id && !/^(egreso|simulador-|enarm-)/.test(id);
const color = (p) => (p >= 70 ? '#48bb78' : p >= 50 ? '#f6ad55' : '#f56565');

async function cargar(user) {
  let nube = [];
  try {
    const qs = await getDocs(query(collection(db, 'users', user.uid, 'resultados'), orderBy('fecha', 'desc'), limit(300)));
    qs.forEach((d) => { const x = d.data(); nube.push({ ...x, ms: x.ms || (x.fecha && x.fecha.toMillis ? x.fecha.toMillis() : Date.now()) }); });
  } catch (e) { console.warn(e); }
  // Las de este navegador que no estén ya en la cuenta (mismo examen en ±3 min).
  const local = leerLocal().filter((l) => !nube.some((n) => n.curso === l.curso && n.modo === l.modo && n.correctas === l.correctas && n.total === l.total && Math.abs(n.ms - l.ms) < 180000));
  return [...nube, ...local].filter((r) => typeof r.porcentaje === 'number').sort((a, b) => a.ms - b.ms);
}

function grafica(lista) {
  const pts = lista.slice(-30);
  if (pts.length < 2) return '<p class="text-slate-400 text-sm">La gráfica aparece cuando tengas al menos 2 exámenes.</p>';
  const W = 600, H = 180, P = 28;
  const x = (i) => P + (i * (W - P * 2)) / (pts.length - 1);
  const y = (p) => H - P - (p / 100) * (H - P * 2);
  const linea = pts.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(r.porcentaje).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" class="w-full h-auto" role="img" aria-label="Calificación de tus últimos ${pts.length} exámenes">
    ${[0, 50, 70, 100].map((v) => `<line x1="${P}" x2="${W - P}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 70 ? '#48bb78' : '#334155'}" stroke-dasharray="${v === 70 ? '4 4' : '0'}" stroke-width="1"/><text x="${P - 6}" y="${y(v) + 4}" fill="#94a3b8" font-size="11" text-anchor="end">${v}</text>`).join('')}
    <path d="${linea}" fill="none" stroke="#4fd1c5" stroke-width="2.5" stroke-linejoin="round"/>
    ${pts.map((r, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(r.porcentaje).toFixed(1)}" r="4" fill="${color(r.porcentaje)}"><title>${esc(r.cursoTitulo || NOMBRES[r.curso] || r.curso)} · ${r.porcentaje}% · ${new Date(r.ms).toLocaleDateString('es-MX')}</title></circle>`).join('')}
  </svg>
  <p class="text-xs text-slate-500 mt-1">Últimos ${pts.length} exámenes · la línea punteada verde es el 70 %.</p>`;
}

export async function pintarAvance(el, user) {
  const lista = await cargar(user);
  const atajos = `<div class="flex flex-wrap gap-2 mt-5">
    <a href="simulador.html" class="inline-flex items-center min-h-[44px] bg-teal-400 hover:bg-teal-300 text-slate-900 font-bold px-4 rounded-lg text-sm">⏱️ Simulador de 100 preguntas</a>
    <a href="enarm.html" class="inline-flex items-center min-h-[44px] bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 rounded-lg text-sm">🎯 Módulo ENARM</a></div>`;
  if (!lista.length) {
    el.innerHTML = `<p class="text-slate-400 text-sm">Aquí verás cómo evolucionan tus calificaciones cuando hagas tu primer examen: muestra, cronometrado, de egreso o simulador.</p>${atajos}`;
    return;
  }
  const ult10 = lista.slice(-10);
  const prom = Math.round(ult10.reduce((s, r) => s + r.porcentaje, 0) / ult10.length);
  const sims = lista.filter((r) => /^simulador-/.test(r.curso));
  const mejorSim = sims.length ? Math.max(...sims.map((r) => r.porcentaje)) : null;
  const mitad = Math.floor(lista.length / 2);
  const tendencia = lista.length >= 4
    ? Math.round(lista.slice(mitad).reduce((s, r) => s + r.porcentaje, 0) / (lista.length - mitad) - lista.slice(0, mitad).reduce((s, r) => s + r.porcentaje, 0) / mitad)
    : null;

  // Por curso o examen
  const porCurso = {};
  lista.forEach((r) => {
    const c = porCurso[r.curso] || (porCurso[r.curso] = { titulo: r.cursoTitulo || NOMBRES[r.curso] || r.curso, n: 0, mejor: 0, ultimo: 0 });
    c.n++; c.mejor = Math.max(c.mejor, r.porcentaje); c.ultimo = r.porcentaje;
  });

  // Temas a reforzar (al menos 3 preguntas contestadas en total)
  const temas = {};
  lista.forEach((r) => Object.entries(r.porTema || {}).forEach(([t, v]) => {
    const k = `${r.curso}|${t}`;
    const x = temas[k] || (temas[k] = { curso: r.curso, tema: t, ok: 0, n: 0 });
    x.ok += v.ok || 0; x.n += v.n || 0;
  }));
  const debiles = Object.values(temas).filter((t) => t.n >= 3 && t.ok / t.n < 0.7).sort((a, b) => a.ok / a.n - b.ok / b.n).slice(0, 6);

  const tarjeta = (valor, texto, extra = '') => `<div class="bg-slate-800 rounded-xl p-4 text-center"><b class="block text-2xl text-white" ${extra}>${valor}</b><span class="text-xs text-slate-400">${texto}</span></div>`;
  el.innerHTML = `
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
      ${tarjeta(lista.length, 'Exámenes hechos')}
      ${tarjeta(`${prom}%`, 'Promedio de tus últimos 10', `style="color:${color(prom)}"`)}
      ${tarjeta(mejorSim === null ? '—' : `${mejorSim}%`, 'Mejor simulador')}
      ${tarjeta(tendencia === null ? '—' : `${tendencia > 0 ? '▲ +' : tendencia < 0 ? '▼ ' : ''}${tendencia} pts`, 'Tendencia', tendencia === null ? '' : `style="color:${tendencia >= 0 ? '#48bb78' : '#f56565'}"`)}
    </div>
    <div class="bg-slate-800/60 rounded-xl p-4 mb-5">${grafica(lista)}</div>
    <div class="grid md:grid-cols-2 gap-5">
      <div>
        <h3 class="font-bold text-white mb-2">Por curso y examen</h3>
        <div class="overflow-x-auto"><table class="w-full text-sm">
          <thead><tr class="text-slate-400 text-xs uppercase"><th class="text-left py-2">Curso</th><th class="py-2">Intentos</th><th class="py-2">Último</th><th class="py-2">Mejor</th></tr></thead>
          <tbody>${Object.entries(porCurso).sort((a, b) => b[1].n - a[1].n).map(([id, c]) => `<tr class="border-t border-slate-800">
            <td class="py-2 pr-2">${esCurso(id) ? `<a class="text-teal-300 hover:underline" href="curso.html?id=${encodeURIComponent(id)}#examenes">${esc(c.titulo)}</a>` : esc(c.titulo)}</td>
            <td class="text-center">${c.n}</td><td class="text-center" style="color:${color(c.ultimo)}">${c.ultimo}%</td><td class="text-center">${c.mejor}%</td></tr>`).join('')}</tbody>
        </table></div>
      </div>
      <div>
        <h3 class="font-bold text-white mb-2">Temas a reforzar</h3>
        ${debiles.length ? `<ul class="space-y-2">${debiles.map((t) => { const p = Math.round((t.ok / t.n) * 100); return `<li class="bg-slate-800 rounded-lg p-3 flex items-center justify-between gap-3">
          <span class="text-sm"><b class="text-white">${esc(t.tema)}</b><span class="block text-xs text-slate-400">${esc(porCurso[t.curso] ? porCurso[t.curso].titulo : t.curso)} · ${t.ok}/${t.n} correctas</span></span>
          ${esCurso(t.curso) ? `<a class="shrink-0 inline-flex items-center min-h-[44px] text-xs font-bold text-teal-300 hover:underline" href="curso.html?id=${encodeURIComponent(t.curso)}#flashcards/${encodeURIComponent(t.tema)}">Flash cards →</a>` : `<span class="shrink-0 text-sm font-bold" style="color:${color(p)}">${p}%</span>`}</li>`; }).join('')}</ul>`
          : '<p class="text-slate-400 text-sm">Todavía no hay temas por debajo del 70 % (con al menos 3 preguntas contestadas). ¡Sigue así!</p>'}
      </div>
    </div>
    ${atajos}`;
}
