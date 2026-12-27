// Pantalla de carga con consejos rápidos de estudio, curiosidades de KronosMedicine y datos curiosos de medicina.
// Si la página tarda en estar lista (sesión de Firebase, catálogo, curso), muestra un texto que cambia cada pocos segundos,
// mezclando al azar los tres tipos. SOLO datos verdaderos: las curiosidades de la plataforma deben ser reales y
// los datos de medicina, comprobables (pedido de Manuel, 27 dic 2026).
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
  // Curiosidades de la plataforma (todas reales; usar "más de" en cifras que crecen).
  var PLATAFORMA = [
    'El nombre de KronosMedicine viene de Cronos, el dios griego del tiempo: la idea es que estudies mejor en menos tiempo.',
    'La Dra. Torres es la guía que te explica cómo usar cada sección de los cursos.',
    'El glosario de KronosMedicine ya tiene más de 600 términos médicos, y en los cursos puedes tocarlos para ver su definición.',
    'La preparación para tus exámenes de egreso ya tiene más de 250 casos clínicos con su explicación.',
    'El modo gym nació en diciembre de 2026 para que puedas repasar flash cards en la caminadora, la bici o las escaleras.',
    'El contenido académico parte de los mapas conceptuales del Grupo Empresarial Díaz, dirigido por su fundador, el Dr. Díaz Campuzano.',
    'El curso de Displasia del desarrollo de la cadera es gratis: es el curso demo para conocer la plataforma.',
    'Cada flash card que marcas como "La sé" vuelve al día siguiente, a los 3 días y a los 7 días para que no se te olvide.',
    'En la versión de la plataforma, el número entero sube con los cambios grandes y el decimal con los pequeños.',
    'El simulador junta preguntas de todos los cursos en un examen de 100 preguntas cronometradas.',
    'En fechas especiales la página cambia de color y te saluda con un tema de temporada.',
  ];
  // Datos curiosos de medicina (comprobables).
  var DATOS = [
    'La primera vacuna efectiva contra la poliomielitis la desarrolló el Dr. Jonas Salk entre 1952 y 1955, y se autorizó en Estados Unidos el 12 de abril de 1955.',
    'Alexander Fleming descubrió la penicilina en 1928, al notar que un hongo impedía crecer a las bacterias de una placa olvidada.',
    'Edward Jenner probó en 1796 la primera vacuna, contra la viruela, usando material de la viruela de las vacas; de ahí viene la palabra "vacuna".',
    'René Laennec inventó el estetoscopio en 1816: al principio era un simple tubo de papel enrollado y después de madera.',
    'Wilhelm Röntgen descubrió los rayos X en 1895; una de las primeras radiografías fue la mano de su esposa.',
    'Christiaan Barnard hizo el primer trasplante de corazón entre humanos en 1967, en Ciudad del Cabo, Sudáfrica.',
    'La Organización Mundial de la Salud declaró erradicada la viruela en 1980: la primera enfermedad humana eliminada en todo el mundo.',
    'Entre 1803 y 1806 la expedición de Balmis trajo la vacuna de la viruela a América, incluida la Nueva España, llevándola viva en niños que se vacunaban uno tras otro durante el viaje.',
    'En 1847 Ignaz Semmelweis demostró que lavarse las manos entre pacientes reducía muchísimo las muertes por fiebre puerperal.',
    'Frederick Banting y Charles Best aislaron la insulina en 1921, en Toronto; al año siguiente salvó la vida de un adolescente con diabetes.',
    'El primer trasplante de riñón exitoso se hizo en 1954 en Boston, entre dos gemelos idénticos.',
    'El 16 de octubre de 1846 se hizo la primera demostración pública de anestesia con éter, en el Hospital General de Massachusetts.',
    'El Hospital de Jesús, en la Ciudad de México, se fundó en 1524 y se considera el hospital más antiguo de América que sigue funcionando.',
    'El Instituto Mexicano del Seguro Social (IMSS) se creó en 1943.',
    'En 1951 el químico mexicano Luis Ernesto Miramontes sintetizó la noretisterona, base de las primeras píldoras anticonceptivas.',
    'Un corazón adulto late alrededor de 100 000 veces al día.',
    'Los glóbulos rojos viven unos 120 días antes de ser retirados por el bazo y el hígado.',
    'Un adulto tiene 206 huesos; un recién nacido tiene cerca de 300, porque muchos se fusionan al crecer.',
    'El estribo, en el oído medio, es el hueso más pequeño del cuerpo.',
    'La piel es el órgano más grande del cuerpo humano.',
    'La córnea no tiene vasos sanguíneos: recibe oxígeno directamente del aire y nutrientes de las lágrimas y el humor acuoso.',
    'El hígado puede regenerarse: después de quitar una parte, el resto crece hasta recuperar casi su tamaño.',
  ];
  var TIPOS = { consejo: 'Consejo rápido de estudio', plataforma: '¿Sabías que…? · KronosMedicine', dato: 'Dato curioso de medicina' };
  // Mezcla los tres tipos al azar.
  var LISTA = [].concat(
    CONSEJOS.map(function (t) { return { tipo: 'consejo', txt: t }; }),
    PLATAFORMA.map(function (t) { return { tipo: 'plataforma', txt: t }; }),
    DATOS.map(function (t) { return { tipo: 'dato', txt: t }; })
  );
  for (var k = LISTA.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)); var tmp = LISTA[k]; LISTA[k] = LISTA[r]; LISTA[r] = tmp; }
  var inicio = 0;

  var css = '#kc-carga{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;background:#070b1a;color:#e8ecf8;font-family:Inter,"Segoe UI",Roboto,Arial,sans-serif;opacity:0;transition:opacity .3s}' +
    '#kc-carga.kc-visible{opacity:1}' +
    '#kc-carga .kc-caja{max-width:520px;width:100%;text-align:center}' +
    '#kc-carga .kc-logo{width:64px;height:64px;animation:kc-pulso 1.6s ease-in-out infinite}' +
    '#kc-carga .kc-barra{height:4px;border-radius:99px;background:#1c2547;overflow:hidden;margin:22px auto 26px;max-width:240px}' +
    '#kc-carga .kc-barra span{display:block;height:100%;width:40%;background:linear-gradient(90deg,#7c8cff,#4fd1c5);animation:kc-carril 1.2s ease-in-out infinite}' +
    '#kc-carga .kc-eti{color:#4fd1c5;font-weight:800;font-size:.8rem;letter-spacing:.12em;text-transform:uppercase;margin:0 0 10px;transition:opacity .35s}' +
    '#kc-carga .kc-txt{font-size:clamp(1.05rem,4vw,1.3rem);line-height:1.5;margin:0;min-height:3em;transition:opacity .35s}' +
    '@keyframes kc-pulso{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.92);opacity:.75}}' +
    '@keyframes kc-carril{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}' +
    '@media (prefers-reduced-motion:reduce){#kc-carga .kc-logo,#kc-carga .kc-barra span{animation:none}}';

  var caja = null, cambio = null, mostrar = null, i = inicio, listo = false;

  function pintar() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    caja = document.createElement('div'); caja.id = 'kc-carga'; caja.setAttribute('role', 'status'); caja.setAttribute('aria-live', 'polite');
    caja.innerHTML = '<div class="kc-caja"><img class="kc-logo" src="assets/img/logo.png" alt=""><div class="kc-barra"><span></span></div>' +
      '<p class="kc-eti" id="kc-eti"></p><p class="kc-txt" id="kc-txt"></p></div>';
    // Se agrega a <html> para que se vea aunque el <body> siga oculto mientras carga la sesión.
    document.documentElement.appendChild(caja);
    var txt = document.getElementById('kc-txt'), eti = document.getElementById('kc-eti');
    var poner = function () { eti.textContent = TIPOS[LISTA[i].tipo]; txt.textContent = LISTA[i].txt; };
    poner();
    requestAnimationFrame(function () { caja.classList.add('kc-visible'); });
    cambio = setInterval(function () {
      txt.style.opacity = '0'; eti.style.opacity = '0';
      setTimeout(function () { i = (i + 1) % LISTA.length; poner(); txt.style.opacity = '1'; eti.style.opacity = '1'; }, 350);
    }, 5000);
  }

  function quitar() {
    if (listo) return;
    listo = true;
    clearTimeout(mostrar); clearInterval(cambio);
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
