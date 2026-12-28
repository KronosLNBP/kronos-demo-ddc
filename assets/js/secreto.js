// Curso secreto (pedido de Manuel, 27 dic 2026; homenaje a los secretos de Club Penguin).
// No aparece en el catálogo, la página de inicio, el simulador ni el glosario.
// Formas de encontrarlo: 1) tocar la palabra "estudio" del título "Tu racha de estudio" en Mi perfil;
// 2) terminar el curso de Medicina marítima. Una vez desbloqueado, curso.html lo abre y, cuando el alumno
// avanza, aparece en "Tus cursos y reconocimientos" de Mi perfil como los demás.
export const ID = 'medicina-alternativa';
const CLAVE = 'kronos-secreto-' + ID;
const MARCA = 'alternativa';

export function desbloqueado(perfil) {
  try { if (localStorage.getItem(CLAVE) === '1') return true; } catch (e) { /* sin almacenamiento */ }
  return !!(perfil && Array.isArray(perfil.secretos) && perfil.secretos.includes(MARCA));
}

async function guardar(user) {
  try { localStorage.setItem(CLAVE, '1'); } catch (e) { /* sin almacenamiento */ }
  if (!user) return;
  try {
    const [{ db }, fs] = await Promise.all([
      import('./firebase.js'),
      import('https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js'),
    ]);
    await fs.setDoc(fs.doc(db, 'users', user.uid), { secretos: fs.arrayUnion(MARCA) }, { merge: true });
  } catch (e) { console.warn(e); }
}

function estilos() {
  if (document.getElementById('ks-estilos')) return;
  const css = document.createElement('style');
  css.id = 'ks-estilos';
  css.textContent =
    '#ks-secreto{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:16px;background:rgba(4,8,20,.72);animation:ks-in .25s ease-out}' +
    '#ks-secreto .ks-caja{position:relative;width:min(360px,100%);background:linear-gradient(180deg,#fff6c9,#f6d55c);border:6px solid #e0a21b;border-radius:22px;box-shadow:0 0 0 3px #fff3b0 inset,0 24px 60px rgba(0,0,0,.5);padding:56px 22px 22px;text-align:center;color:#3b2a05;font-family:Inter,"Segoe UI",Arial,sans-serif;animation:ks-pop .45s cubic-bezier(.2,1.4,.4,1)}' +
    '#ks-secreto .ks-cinta{position:absolute;left:50%;top:-22px;transform:translateX(-50%) rotate(-3deg);white-space:nowrap;background:linear-gradient(180deg,#f9c440,#d98c0b);color:#fff;font:900 1.35rem/1 "Trebuchet MS",Inter,sans-serif;padding:12px 22px;border-radius:14px;border:3px solid #fff1b8;text-shadow:0 2px 0 #9a5d00;box-shadow:0 6px 14px rgba(0,0,0,.25)}' +
    '#ks-secreto .ks-cinta small{display:block;font-size:.62rem;letter-spacing:.08em}' +
    '#ks-secreto .ks-ico{font-size:4.2rem;line-height:1;margin:0 0 6px;filter:drop-shadow(0 6px 8px rgba(0,0,0,.2));animation:ks-flota 2.4s ease-in-out infinite}' +
    '#ks-secreto h2{margin:6px 0 6px;font-size:1.2rem}' +
    '#ks-secreto p{margin:0 0 16px;font-size:.95rem;line-height:1.45}' +
    '#ks-secreto .ks-equipo{list-style:none;margin:0 0 14px;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;text-align:center;font-weight:800;font-size:.95rem}' +
    '#ks-secreto .ks-equipo li{background:rgba(255,255,255,.55);border-radius:10px;padding:8px 6px}' +
    '#ks-secreto .ks-sub{font-size:.8rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin:4px 0 6px;color:#7a5200}' +
    '#ks-secreto a.ks-ir{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 22px;border-radius:999px;background:#1c7c74;color:#fff;font-weight:800;text-decoration:none;border:3px solid #fff3b0;box-shadow:0 4px 0 #0f4f4a}' +
    '#ks-secreto .ks-x{position:absolute;right:10px;top:10px;width:44px;height:44px;border-radius:50%;border:3px solid #fff3b0;background:#e0a21b;color:#fff;font-size:1.2rem;font-weight:900;cursor:pointer}' +
    '@keyframes ks-in{from{opacity:0}}@keyframes ks-pop{from{transform:scale(.6) rotate(-6deg);opacity:0}}@keyframes ks-flota{50%{transform:translateY(-6px) rotate(4deg)}}' +
    '@media (prefers-reduced-motion:reduce){#ks-secreto,#ks-secreto .ks-caja,#ks-secreto .ks-ico{animation:none}}';
  document.head.appendChild(css);
}

// Tarjeta dorada de "¡Descubriste un secreto!" con el contenido que se le pase.
function tarjetaSecreta({ ico, titulo, html, enlace }) {
  if (document.getElementById('ks-secreto')) return;
  estilos();
  const d = document.createElement('div');
  d.id = 'ks-secreto'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'ks-tit');
  d.innerHTML = `<div class="ks-caja">
      <div class="ks-cinta"><small>¡DESCUBRISTE UN</small>SECRETO!</div>
      <button class="ks-x" type="button" aria-label="Cerrar">✕</button>
      <div class="ks-ico" aria-hidden="true">${ico}</div>
      <h2 id="ks-tit">${titulo}</h2>
      ${html}
      ${enlace ? `<a class="ks-ir" href="${enlace.href}">${enlace.texto}</a>` : '<a class="ks-ir" href="#" data-cerrar>¡Gracias!</a>'}
    </div>`;
  document.documentElement.appendChild(d);
  const cerrar = () => d.remove();
  d.querySelector('.ks-x').onclick = cerrar;
  const cb = d.querySelector('[data-cerrar]'); if (cb) cb.onclick = (e) => { e.preventDefault(); cerrar(); };
  d.addEventListener('click', (e) => { if (e.target === d) cerrar(); });
  document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { cerrar(); document.removeEventListener('keydown', esc); } });
  d.querySelector('.ks-ir').focus();
}

function tarjeta(fuente) {
  tarjetaSecreta({
    ico: '🌿', titulo: 'Curso secreto desbloqueado',
    html: `<p>${fuente === 'maritima' ? 'Terminaste Medicina marítima y encontraste algo escondido en el fondo del mar…' : 'Encontraste la palabra escondida de tu perfil…'}<br><b>Medicina alternativa y homeopatía: lo que dice la evidencia.</b><br>No aparece en ningún otro lugar.</p>`,
    enlace: { href: `curso.html?id=${ID}`, texto: 'Abrir el curso secreto' },
  });
}

// Descubrir el secreto (desde el perfil, o al terminar Medicina marítima).
export async function descubrir(user, fuente) {
  await guardar(user);
  tarjeta(fuente);
}

// Segundo secreto: el equipo detrás de KronosMedicine (se abre tocando la palabra "Kronos" del primer párrafo de Nosotros).
// Solo nombres, sin puestos (pedido de Manuel, 27 dic 2026).
export const EQUIPO = ['Saúl', 'Manuel', 'Teresa', 'Laryza', 'Fernando Vargas', 'Dr. Díaz Campuzano', 'Yahir Molina'];
export const PRIMERAS_ESTUDIANTES = ['Amayrani', 'Aomee'];
export function mostrarEquipo() {
  const li = (n) => `<li>${n}</li>`;
  tarjetaSecreta({
    ico: '⏳', titulo: 'Quienes hacen KronosMedicine',
    html: `<ul class="ks-equipo">${EQUIPO.map(li).join('')}</ul>
      <p class="ks-sub">Nuestras primeras estudiantes de campo</p>
      <ul class="ks-equipo">${PRIMERAS_ESTUDIANTES.map(li).join('')}</ul>
      <p>Gracias por estudiar con nosotros.</p>`,
  });
}

// Al llegar al 100 % de Medicina marítima: se muestra una sola vez.
export async function alTerminarMaritima() {
  const VISTO = CLAVE + '-maritima';
  try { if (localStorage.getItem(VISTO) === '1') return; localStorage.setItem(VISTO, '1'); } catch (e) { /* sin almacenamiento */ }
  let user = null;
  try { const { auth } = await import('./firebase.js'); user = auth.currentUser; } catch (e) { /* sin sesión */ }
  descubrir(user, 'maritima');
}
