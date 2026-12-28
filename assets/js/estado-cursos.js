// Estado de cada curso para el alumno (catálogo y Mi perfil): sin empezar, en curso o terminado,
// avance por módulo y última actividad (para ordenar "Mis cursos activos" del más reciente al más antiguo).
// Junta lo de la cuenta (users.progreso, users.cursosAbiertos, users.actividad) con lo de este navegador.
// Regla de avance (igual que curso.js y certificado.html): las clases en video y los podcast que siguen
// "en producción" no cuentan hasta que existan.
const cacheCursos = {};
export async function contenido(id) {
  if (!cacheCursos[id]) cacheCursos[id] = fetch(`content/${id}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return cacheCursos[id];
}
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch (e) { return d; } };

export function disponible(c, m, a) {
  if (a.tipo === 'video') return !!m.video;
  if (a.tipo === 'podcast') { const p = (c.podcast || []).find((x) => x.id === a.destino); return !!(p && p.audio); }
  return true;
}

// Avance general y por módulo de un curso con un conjunto de actividades hechas.
export function avance(c, hechos) {
  let total = 0, listos = 0;
  const modulos = c.modulos.map((m, mi) => {
    let mt = 0, ml = 0;
    m.actividades.forEach((a, i) => { if (!disponible(c, m, a)) return; mt += a.minutos; if (hechos.has(`${m.id}-${i}`)) ml += a.minutos; });
    total += mt; listos += ml;
    return { id: m.id, n: mi + 1, titulo: m.titulo, pct: mt ? Math.round((ml / mt) * 100) : 0 };
  });
  return { pct: total ? Math.round((listos / total) * 100) : 0, modulos };
}

// Devuelve { [id]: { pct, iniciado, terminado, titulo, ts, modulo: {n, titulo, pct, id} } }.
export async function estadoCursos(ids, perfil = {}) {
  const abiertos = new Set([...(perfil.cursosAbiertos || []), ...leer('kronos-cursos-abiertos', [])]);
  const historial = leer('kronos_historial', []);
  const actLocal = leer('kronos-actividad', {});
  const actNube = perfil.actividad || {};
  const out = {};
  await Promise.all(ids.map(async (id) => {
    const hechos = new Set([...((perfil.progreso || {})[id] || []), ...leer(`kronos-${id}-hecho`, [])]);
    const repaso = Object.keys(leer(`kronos-${id}-repaso`, {})).length;
    const examenes = historial.filter((r) => r.curso === id);
    const a1 = actLocal[id] || {}, a2 = actNube[id] || {};
    const act = (a1.ts || 0) >= (a2.ts || 0) ? a1 : a2;
    const ts = Math.max(a1.ts || 0, a2.ts || 0, ...examenes.map((r) => r.ms || 0));
    const c = await contenido(id);
    let pct = 0, titulo = '', modulo = null;
    if (c) {
      titulo = c.titulo;
      const av = avance(c, hechos);
      pct = av.pct;
      // Módulo más reciente: el último que abrió; si no hay, el primero sin terminar.
      modulo = av.modulos.find((m) => m.id === act.modulo) || av.modulos.find((m) => m.pct < 100) || av.modulos[av.modulos.length - 1];
    }
    const iniciado = pct > 0 || abiertos.has(id) || repaso > 0 || examenes.length > 0 || ts > 0;
    out[id] = { pct, iniciado, terminado: pct >= 100, titulo, ts, modulo };
  }));
  return out;
}
