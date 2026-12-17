// Historial de exámenes para "Mi avance" (app.html).
// Guarda cada resultado en este navegador (kronos_historial, últimos 200) y, si hay sesión,
// también en users/{uid}/resultados (las reglas de Firestore ya permiten crear y leer ahí).
// Uso: import('./assets/js/historial.js').then((H) => H.registrar({...}))

const CLAVE = 'kronos_historial';

export function leerLocal() {
  try { return JSON.parse(localStorage.getItem(CLAVE) || '[]') || []; } catch (e) { return []; }
}

function guardarLocal(r) {
  try {
    const lista = leerLocal();
    lista.push(r);
    localStorage.setItem(CLAVE, JSON.stringify(lista.slice(-200)));
  } catch (e) { /* sin almacenamiento */ }
}

// r = { curso, modo, correctas, incorrectas, sinResponder, total, porcentaje, aprobado, segundos, porTema }
// opciones.nube = false cuando la página ya lo guardó en Firestore por su cuenta (curso.html).
export async function registrar(r, opciones = {}) {
  const registro = { ...r, ms: Date.now() };
  guardarLocal(registro);
  if (opciones.nube === false) return;
  try {
    const [{ auth, db }, fs] = await Promise.all([
      import('./firebase.js'),
      import('https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js'),
    ]);
    const user = auth.currentUser || await new Promise((ok) => {
      const u = auth.onAuthStateChanged((x) => { u(); ok(x); });
      setTimeout(() => ok(null), 4000);
    });
    if (!user) return;
    await fs.addDoc(fs.collection(db, 'users', user.uid, 'resultados'), { ...registro, fecha: fs.serverTimestamp() });
  } catch (e) { console.warn(e); }
}
