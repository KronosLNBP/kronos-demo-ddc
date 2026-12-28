// Estado de cada curso para el alumno (catálogo y Mi perfil): sin empezar, en curso o terminado.
// Junta el avance de la cuenta (users.progreso, users.cursosAbiertos) con el de este navegador
// (kronos-<curso>-hecho, kronos-<curso>-repaso, kronos-cursos-abiertos, historial de exámenes).
const cacheCursos = {};
async function contenido(id) {
  if (!cacheCursos[id]) cacheCursos[id] = fetch(`content/${id}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return cacheCursos[id];
}
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch (e) { return d; } };

// Devuelve { [id]: { pct, iniciado, terminado, titulo } } para los ids pedidos.
export async function estadoCursos(ids, perfil = {}) {
  const abiertos = new Set([...(perfil.cursosAbiertos || []), ...leer('kronos-cursos-abiertos', [])]);
  const historial = leer('kronos_historial', []);
  const out = {};
  await Promise.all(ids.map(async (id) => {
    const hechos = new Set([...((perfil.progreso || {})[id] || []), ...leer(`kronos-${id}-hecho`, [])]);
    const repaso = Object.keys(leer(`kronos-${id}-repaso`, {})).length;
    const examenes = historial.some((r) => r.curso === id);
    let pct = 0, titulo = '';
    if (hechos.size) {
      const c = await contenido(id);
      if (c) {
        titulo = c.titulo;
        let total = 0, listos = 0;
        c.modulos.forEach((m) => m.actividades.forEach((a, i) => { total += a.minutos; if (hechos.has(`${m.id}-${i}`)) listos += a.minutos; }));
        pct = total ? Math.round((listos / total) * 100) : 0;
      }
    }
    const iniciado = pct > 0 || abiertos.has(id) || repaso > 0 || examenes;
    out[id] = { pct, iniciado, terminado: pct >= 100, titulo };
  }));
  return out;
}

export { contenido };
