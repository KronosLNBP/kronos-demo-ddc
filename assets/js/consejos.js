// Pantalla de carga con consejos rápidos de estudio.
// Si la página tarda en estar lista (sesión de Firebase, catálogo, curso), muestra un consejo que cambia cada pocos segundos.
// Solo aparece si la espera dura más de 600 ms, para no parpadear en cargas rápidas.
(function () {
  var CONSEJOS = [
    'Estudia en bloques de 25 minutos y descansa 5 (técnica Pomodoro).',
    'Después de leer un tema, cierra el libro y trata de explicarlo con tus palabras.',
    'Repasa las flash cards poco a poco durante la semana: rinde más que un maratón la noche anterior.',
    'Contesta preguntas tipo examen desde el primer día; equivocarte también te enseña.',
    'Dormir bien fija lo que estudiaste: la memoria se consolida mientras duermes.',
    'Lee primero el resumen y la perla ENARM; después profundiza en lo que no entendiste.',
    'Enséñale el tema a alguien más: si puedes explicarlo, lo dominas.',
    'Escucha el podcast del tema en el transporte para repasar sin pantalla.',
    'Mezcla temas al repasar: alternar materias mejora la memoria a largo plazo.',
    'Los diagramas de flujo te ayudan a recordar el orden de diagnóstico y tratamiento.',
    'Antes de dormir repasa 10 flash cards; al despertar, otras 10.',
    'Toca las palabras subrayadas de los cursos para ver su definición en el glosario.',
    'En el gimnasio usa el modo gym con la voz activada y sin tocar la pantalla.',
    'Marca las tarjetas que fallas y repásalas primero la próxima vez.',
    'Haz el examen cronometrado al final de cada curso para medir tu avance real.',
    'Apaga las notificaciones mientras estudias: cada interrupción cuesta minutos de concentración.',
    'Toma agua y haz pausas activas: tu cerebro también se cansa.',
    'Relaciona cada enfermedad con un paciente que hayas visto: los casos reales se recuerdan mejor.',
    'Escribe tus dudas y búscalas en la Guía de Práctica Clínica vigente.',
    'Mantén tu racha de estudio: un poco todos los días vale más que mucho un solo día.',
    'Si un tema te cuesta, divídelo en partes pequeñas y avanza una por una.',
    'Revisa las explicaciones de las preguntas que acertaste: a veces acertaste por suerte.',
  ];
  var CLAVE = 'kronos-consejo';
  var inicio = 0;
  try { inicio = (Number(sessionStorage.getItem(CLAVE)) || Math.floor(Math.random() * CONSEJOS.length)) % CONSEJOS.length; } catch (e) { inicio = Math.floor(Math.random() * CONSEJOS.length); }

  var css = '#kc-carga{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;background:#070b1a;color:#e8ecf8;font-family:Inter,"Segoe UI",Roboto,Arial,sans-serif;opacity:0;transition:opacity .3s}' +
    '#kc-carga.kc-visible{opacity:1}' +
    '#kc-carga .kc-caja{max-width:520px;width:100%;text-align:center}' +
    '#kc-carga .kc-logo{width:64px;height:64px;animation:kc-pulso 1.6s ease-in-out infinite}' +
    '#kc-carga .kc-barra{height:4px;border-radius:99px;background:#1c2547;overflow:hidden;margin:22px auto 26px;max-width:240px}' +
    '#kc-carga .kc-barra span{display:block;height:100%;width:40%;background:linear-gradient(90deg,#7c8cff,#4fd1c5);animation:kc-carril 1.2s ease-in-out infinite}' +
    '#kc-carga .kc-eti{color:#4fd1c5;font-weight:800;font-size:.8rem;letter-spacing:.12em;text-transform:uppercase;margin:0 0 10px}' +
    '#kc-carga .kc-txt{font-size:clamp(1.05rem,4vw,1.3rem);line-height:1.5;margin:0;min-height:3em;transition:opacity .35s}' +
    '@keyframes kc-pulso{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.92);opacity:.75}}' +
    '@keyframes kc-carril{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}' +
    '@media (prefers-reduced-motion:reduce){#kc-carga .kc-logo,#kc-carga .kc-barra span{animation:none}}';

  var caja = null, cambio = null, mostrar = null, i = inicio, listo = false;

  function pintar() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    caja = document.createElement('div'); caja.id = 'kc-carga'; caja.setAttribute('role', 'status'); caja.setAttribute('aria-live', 'polite');
    caja.innerHTML = '<div class="kc-caja"><img class="kc-logo" src="assets/img/logo.png" alt=""><div class="kc-barra"><span></span></div>' +
      '<p class="kc-eti">Consejo rápido de estudio</p><p class="kc-txt" id="kc-txt"></p></div>';
    // Se agrega a <html> para que se vea aunque el <body> siga oculto mientras carga la sesión.
    document.documentElement.appendChild(caja);
    var txt = document.getElementById('kc-txt');
    txt.textContent = CONSEJOS[i];
    requestAnimationFrame(function () { caja.classList.add('kc-visible'); });
    cambio = setInterval(function () {
      txt.style.opacity = '0';
      setTimeout(function () { i = (i + 1) % CONSEJOS.length; txt.textContent = CONSEJOS[i]; txt.style.opacity = '1'; }, 350);
    }, 4000);
  }

  function quitar() {
    if (listo) return;
    listo = true;
    clearTimeout(mostrar); clearInterval(cambio);
    try { sessionStorage.setItem(CLAVE, String((i + 1) % CONSEJOS.length)); } catch (e) { /* sin almacenamiento */ }
    if (!caja) return;
    caja.classList.remove('kc-visible');
    setTimeout(function () { if (caja && caja.parentNode) caja.parentNode.removeChild(caja); }, 350);
  }

  // ¿Ya está lista la página? El cuerpo deja de estar oculto y, en los cursos, ya cargó el contenido.
  function estaLista() {
    var b = document.body;
    if (!b) return false;
    if (b.classList.contains('hidden')) return false;
    var crumb = document.getElementById('crumb');
    if (crumb && /^Cargando/.test(crumb.textContent.trim())) return false;
    return true;
  }

  function vigilar() {
    if (estaLista()) { quitar(); return; }
    mostrar = setTimeout(function () { if (!listo) pintar(); }, 600);
    var obs = new MutationObserver(function () { if (estaLista()) { obs.disconnect(); quitar(); } });
    obs.observe(document.body, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true, characterData: true });
    // Seguridad: nunca dejar la pantalla de carga más de 20 segundos.
    setTimeout(function () { obs.disconnect(); quitar(); }, 20000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vigilar); else vigilar();
})();
