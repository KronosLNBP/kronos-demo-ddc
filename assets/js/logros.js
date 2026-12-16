// Racha de estudio con medallas (estilo Duolingo) y programa "Invita a un amigo".
// - La racha se guarda en este navegador y, con sesión iniciada, en users/{uid}.racha.
// - El código de invitación es "KR" + los primeros 6 caracteres del uid en mayúsculas;
//   el webhook de Stripe (functions/index.js) lo verifica y acredita el descuento.
import { db } from "./firebase.js";
import { doc, getDoc, setDoc, collection, query, where, getDocs, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

export const DESCUENTO_REFERIDO_MXN = 10;

export const NIVELES = [
  { dias: 1, icono: '🩺', nombre: 'Estudiante', texto: 'Tu primer día de estudio' },
  { dias: 3, icono: '📚', nombre: 'Interno', texto: '3 días seguidos' },
  { dias: 7, icono: '🥼', nombre: 'Residente', texto: 'Una semana completa' },
  { dias: 14, icono: '🧠', nombre: 'Especialista', texto: '2 semanas seguidas' },
  { dias: 30, icono: '🏅', nombre: 'Jefe de servicio', texto: 'Un mes sin fallar' },
  { dias: 60, icono: '🏆', nombre: 'Profesor', texto: '60 días seguidos' },
  { dias: 100, icono: '💎', nombre: 'Leyenda Kronos', texto: '100 días seguidos' },
];

const CLAVE = 'kronos_racha';
const hoy = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(d);
const ayer = () => hoy(new Date(Date.now() - 864e5));

function leerLocal() {
  try { return JSON.parse(localStorage.getItem(CLAVE)) || null; } catch (e) { return null; }
}
function guardarLocal(r) { try { localStorage.setItem(CLAVE, JSON.stringify(r)); } catch (e) { /* sin almacenamiento */ } }
const vacia = () => ({ actual: 0, mejor: 0, ultimoDia: '', dias: [], medallas: [] });

// Racha vigente: si el último día no es hoy ni ayer, ya se rompió.
export function rachaVigente(r) {
  if (!r || !r.ultimoDia) return 0;
  return r.ultimoDia === hoy() || r.ultimoDia === ayer() ? r.actual : 0;
}
export const nivelDe = (dias) => NIVELES.filter((n) => dias >= n.dias).pop() || null;

// Registra que hoy se estudió. Devuelve { racha, subio, medallaNueva }.
function registrar(r) {
  r = Object.assign(vacia(), r || {});
  const h = hoy();
  if (r.ultimoDia === h) return { racha: r, subio: false, medallaNueva: null };
  r.actual = r.ultimoDia === ayer() ? r.actual + 1 : 1;
  r.ultimoDia = h;
  r.mejor = Math.max(r.mejor || 0, r.actual);
  r.dias = [...(r.dias || []).filter((d) => d !== h), h].slice(-120);
  let medallaNueva = null;
  NIVELES.forEach((n) => {
    if (r.actual >= n.dias && !(r.medallas || []).includes(n.dias)) { r.medallas = [...(r.medallas || []), n.dias]; medallaNueva = n; }
  });
  return { racha: r, subio: true, medallaNueva };
}

// Elige la racha más reciente entre la del navegador y la de la cuenta.
function combinar(a, b) {
  if (!a) return b; if (!b) return a;
  const pick = (a.ultimoDia || '') >= (b.ultimoDia || '') ? a : b;
  return Object.assign({}, pick, {
    mejor: Math.max(a.mejor || 0, b.mejor || 0),
    medallas: [...new Set([...(a.medallas || []), ...(b.medallas || [])])].sort((x, y) => x - y),
    dias: [...new Set([...(a.dias || []), ...(b.dias || [])])].sort().slice(-120),
  });
}

// Marca el día de estudio (llamar al abrir un curso o iniciar un examen).
export async function marcarEstudio(user) {
  let base = leerLocal();
  if (user) {
    try { const s = await getDoc(doc(db, 'users', user.uid)); base = combinar(base, s.exists() ? s.data().racha : null); } catch (e) { /* sin red */ }
  }
  const res = registrar(base);
  guardarLocal(res.racha);
  if (user) setDoc(doc(db, 'users', user.uid), { racha: res.racha }, { merge: true }).catch(console.warn);
  if (res.subio) {
    const n = res.racha.actual;
    aviso(n === 1 ? '🔥 ¡Empezaste tu racha de estudio! Vuelve mañana para seguirla.' : `🔥 ¡Llevas ${n} días seguidos estudiando! Síguele.`);
    if (res.medallaNueva) setTimeout(() => aviso(`${res.medallaNueva.icono} Nueva medalla: ${res.medallaNueva.nombre} · ${res.medallaNueva.texto}`), 3200);
  }
  chip(res.racha);
  return res.racha;
}

export async function leerRacha(user) {
  let r = leerLocal();
  if (user) { try { const s = await getDoc(doc(db, 'users', user.uid)); r = combinar(r, s.exists() ? s.data().racha : null); } catch (e) { /* sin red */ } }
  return r || vacia();
}

// Chip "🔥 16" junto al nombre del alumno (si la página tiene #rachaChip).
function chip(r) {
  const el = document.getElementById('rachaChip');
  if (!el) return;
  const n = rachaVigente(r);
  el.hidden = false;
  el.textContent = `🔥 ${n}`;
  el.title = n ? `Racha de ${n} día${n === 1 ? '' : 's'} seguidos` : 'Estudia hoy para empezar tu racha';
}

function aviso(texto) {
  let c = document.getElementById('kr-avisos');
  if (!c) {
    c = document.createElement('div'); c.id = 'kr-avisos';
    c.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:9999;display:grid;gap:8px;width:min(92vw,440px)';
    document.body.appendChild(c);
  }
  const t = document.createElement('div');
  t.setAttribute('role', 'status');
  t.textContent = texto;
  t.style.cssText = 'background:#0f1b33;color:#fff;border:1px solid #2dd4bf;border-radius:14px;padding:13px 16px;font:600 15px/1.35 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);opacity:0;transform:translateY(10px);transition:all .3s';
  c.appendChild(t);
  requestAnimationFrame(() => { t.style.opacity = '1'; t.style.transform = 'none'; });
  setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 400); }, 5200);
}

// ---------- Panel de racha para app.html ----------
export function pintarRacha(el, r) {
  const n = rachaVigente(r), nivel = nivelDe(n), sig = NIVELES.find((x) => x.dias > n);
  const ult7 = Array.from({ length: 7 }, (_, i) => hoy(new Date(Date.now() - (6 - i) * 864e5)));
  const dias = new Set(r.dias || []);
  const nombreDia = (s) => new Date(s + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'narrow' });
  el.innerHTML = `
    <div class="flex flex-wrap items-center gap-5">
      <div class="text-center">
        <div class="text-5xl">${nivel ? nivel.icono : '🔥'}</div>
        <div class="text-xs text-slate-400 mt-1">${nivel ? nivel.nombre : 'Sin racha'}</div>
      </div>
      <div class="flex-1 min-w-[200px]">
        <p class="text-3xl font-extrabold text-white">🔥 ${n === 1 ? '1 día' : `${n} días seguidos`}</p>
        <p class="text-sm text-slate-400">${n ? (r.ultimoDia === hoy() ? '¡Ya estudiaste hoy! Síguele mañana.' : 'Estudia hoy para no perder tu racha.') : 'Entra a un curso o haz un examen para empezar tu racha.'}
          Mejor racha: <b class="text-slate-200">${r.mejor || 0}</b>.${sig ? ` ${sig.dias - n === 1 ? 'Te falta' : 'Te faltan'} <b class="text-teal-300">${sig.dias - n}</b> ${sig.dias - n === 1 ? 'día' : 'días'} para ${sig.icono} ${sig.nombre}.` : ''}</p>
        <div class="flex gap-1 sm:gap-2 mt-3">${ult7.map((d) => `<div class="text-center"><div class="w-6 h-6 sm:w-8 sm:h-8 rounded-full grid place-items-center text-sm ${dias.has(d) ? 'bg-orange-500 text-white' : 'bg-slate-700 text-slate-400'}">${dias.has(d) ? '🔥' : '·'}</div><div class="text-[10px] text-slate-400 mt-1 uppercase">${nombreDia(d)}</div></div>`).join('')}</div>
      </div>
    </div>
    <div class="grid grid-cols-4 sm:grid-cols-7 gap-2 mt-5">${NIVELES.map((x) => {
      const ok = (r.medallas || []).includes(x.dias);
      return `<div class="rounded-xl p-2 text-center border ${ok ? 'border-amber-400 bg-amber-400/10' : 'border-slate-700 opacity-50'}" title="${x.texto}">
        <div class="text-2xl ${ok ? '' : 'grayscale'}">${ok ? x.icono : '🔒'}</div><div class="text-[11px] text-slate-300 leading-tight mt-1">${x.nombre}</div><div class="text-[10px] text-slate-400">${x.dias} día${x.dias === 1 ? '' : 's'}</div></div>`;
    }).join('')}</div>`;
}

// ---------- Invita a un amigo ----------
export const codigoDe = (uid) => 'KR' + String(uid).slice(0, 6).toUpperCase();
const CLAVE_REF = 'kronos_ref';
export function codigoGuardado() { try { return (localStorage.getItem(CLAVE_REF) || '').toUpperCase(); } catch (e) { return ''; } }

// Al iniciar sesión: guarda el código propio y, si llegó invitado, registra quién lo invitó (una sola vez).
export async function registrarReferido(user, datos = {}) {
  const propio = codigoDe(user.uid);
  const cambios = {};
  if (datos.codigoReferido !== propio) cambios.codigoReferido = propio;
  const ref = codigoGuardado();
  if (ref && !datos.referidoPor && ref !== propio && /^KR[A-Z0-9]{6}$/.test(ref)) {
    cambios.referidoPor = ref;
    try {
      await setDoc(doc(db, 'referidos', user.uid), {
        codigo: ref, nombre: (datos.nombre || user.displayName || 'Un amigo').split(' ')[0],
        estado: 'registrado', fecha: serverTimestamp(),
      });
    } catch (e) { console.warn('No se pudo registrar la invitación:', e); }
  }
  if (Object.keys(cambios).length) await setDoc(doc(db, 'users', user.uid), cambios, { merge: true }).catch(console.warn);
  return Object.assign({}, datos, cambios);
}

export async function pintarReferidos(el, user, datos = {}) {
  const codigo = codigoDe(user.uid);
  const liga = `https://kronosmedicine.com.mx/?ref=${codigo}`;
  let lista = [];
  try { lista = (await getDocs(query(collection(db, 'referidos'), where('codigo', '==', codigo)))).docs.map((d) => d.data()); } catch (e) { /* reglas aún no publicadas */ }
  const suscritos = lista.filter((x) => x.estado === 'suscrito').length;
  const ganado = datos.saldoReferidos || suscritos * DESCUENTO_REFERIDO_MXN;
  const msg = encodeURIComponent(`Estoy estudiando medicina con KronosMedicine: cursos, flash cards y simulacros tipo ENARM/EGEL. Regístrate con mi código ${codigo} aquí: ${liga}`);
  el.innerHTML = `
    <p class="text-slate-300 text-sm">Comparte tu código. Por cada amigo que se suscriba a un plan, te descontamos <b class="text-amber-300">$${DESCUENTO_REFERIDO_MXN} MXN</b> en tu siguiente pago.</p>
    <div class="flex flex-wrap items-center gap-3 mt-4">
      <span class="font-mono text-2xl font-extrabold tracking-widest bg-slate-950 border border-dashed border-teal-400 text-teal-300 rounded-xl px-4 py-2">${codigo}</span>
      <button type="button" id="refCopiar" class="inline-flex items-center justify-center min-h-[44px] bg-teal-400 hover:bg-teal-300 text-slate-900 font-bold px-4 py-2.5 rounded-lg text-sm">Copiar liga</button>
      <a href="https://wa.me/?text=${msg}" target="_blank" rel="noopener" class="inline-flex items-center justify-center min-h-[44px] bg-green-700 hover:bg-green-600 text-white font-bold px-4 py-2.5 rounded-lg text-sm">Enviar por WhatsApp</a>
    </div>
    <div class="grid grid-cols-3 gap-3 mt-5 text-center">
      <div class="bg-slate-900 rounded-xl p-3"><b class="block text-2xl text-white">${lista.length}</b><span class="text-xs text-slate-400">amigos registrados</span></div>
      <div class="bg-slate-900 rounded-xl p-3"><b class="block text-2xl text-white">${suscritos}</b><span class="text-xs text-slate-400">se suscribieron</span></div>
      <div class="bg-slate-900 rounded-xl p-3"><b class="block text-2xl text-amber-300">$${ganado}</b><span class="text-xs text-slate-400">de descuento ganado</span></div>
    </div>
    ${lista.length ? `<p class="text-xs text-slate-400 mt-3">Tus invitados: ${lista.map((x) => `${String(x.nombre || 'Amigo').replace(/[<>&"]/g, '')} ${x.estado === 'suscrito' ? '✅' : '⏳'}`).join(' · ')}</p>` : ''}`;
  el.querySelector('#refCopiar').addEventListener('click', (e) => {
    navigator.clipboard.writeText(liga).then(() => { e.target.textContent = '¡Copiada!'; setTimeout(() => (e.target.textContent = 'Copiar liga'), 2000); });
  });
}
