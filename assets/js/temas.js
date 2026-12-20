// Temas de temporada: en fechas especiales cambia el color de acento y muestra una franja delgada con un saludo.
// Menos es más: solo un detalle de color, un emoji junto al logo y una franja que se puede cerrar.
// Fechas en hora del centro de México. Vista previa: agrega ?tema=<id> a cualquier página (por ejemplo ?tema=navidad).
(function () {
  // El orden importa: si dos temas coinciden, gana el primero (los días específicos van antes que las temporadas).
  var TEMAS = [
    { id: 'anio-nuevo', desde: [12, 31], hasta: [1, 1], emoji: '🎆', a: '#f6e05e', b: '#b794f4', txt: '¡Feliz Año Nuevo! Que este año estudies con todo y sin desvelos.' },
    { id: 'reyes', desde: [1, 6], hasta: [1, 6], emoji: '👑', a: '#f6e05e', b: '#b794f4', txt: 'Feliz Día de Reyes. Tu mejor regalo: diez flash cards antes de la rosca.' },
    { id: 'cancer', desde: [2, 4], hasta: [2, 4], emoji: '🎗️', a: '#b794f4', b: '#63b3ed', txt: '4 de febrero: Día Mundial contra el Cáncer. La prevención y la detección temprana salvan vidas.' },
    { id: 'amor', desde: [2, 14], hasta: [2, 14], emoji: '❤️', a: '#f687b3', b: '#fc8181', txt: 'Feliz Día del Amor y la Amistad. Cuida tu corazón… y repasa Cardiología.' },
    { id: 'primavera', desde: [3, 20], hasta: [3, 21], emoji: '🌸', a: '#f687b3', b: '#68d391', txt: '¡Llegó la primavera! Nuevas flores, nuevas metas de estudio.' },
    { id: 'nino', desde: [4, 30], hasta: [4, 30], emoji: '🎈', a: '#f6ad55', b: '#63b3ed', txt: 'Feliz Día del Niño. Nunca dejes de aprender con curiosidad.' },
    { id: 'trabajo', desde: [5, 1], hasta: [5, 1], emoji: '🛠️', a: '#f6ad55', b: '#4fd1c5', txt: 'Feliz Día del Trabajo a todo el personal de salud que nos cuida.' },
    { id: 'puebla', desde: [5, 5], hasta: [5, 5], emoji: '🇲🇽', a: '#48bb78', b: '#fc8181', txt: '5 de mayo: aniversario de la Batalla de Puebla.' },
    { id: 'madres', desde: [5, 10], hasta: [5, 10], emoji: '💐', a: '#f687b3', b: '#b794f4', txt: 'Feliz Día de las Madres a todas las mamás que estudian y cuidan.' },
    { id: 'maestro', desde: [5, 15], hasta: [5, 15], emoji: '🍎', a: '#68d391', b: '#f6e05e', txt: 'Feliz Día del Maestro a quienes nos enseñan medicina todos los días.' },
    { id: 'independencia', desde: [9, 15], hasta: [9, 16], emoji: '🇲🇽', a: '#48bb78', b: '#fc8181', txt: '¡Viva México! Aniversario del inicio de la lucha de Independencia.' },
    { id: 'paz', desde: [9, 21], hasta: [9, 21], emoji: '🌼', a: '#f6e05e', b: '#63b3ed', txt: '21 de septiembre: Día Internacional de la Paz, Día Mundial del Alzheimer y Día de la Lucha Libre mexicana. ¡Flores amarillas para ti!' },
    { id: 'otono', desde: [9, 22], hasta: [9, 22], emoji: '🍂', a: '#ed8936', b: '#f6e05e', txt: '¡Llegó el otoño! Buena temporada para ponerte al día con tus cursos.' },
    { id: 'cancer-mama', desde: [10, 19], hasta: [10, 19], emoji: '🎀', a: '#f687b3', b: '#fbb6ce', txt: '19 de octubre: Día Internacional de la Lucha contra el Cáncer de Mama. La autoexploración y la mastografía salvan vidas.' },
    { id: 'cancer-nacional', desde: [10, 26], hasta: [10, 26], emoji: '🎗️', a: '#b794f4', b: '#63b3ed', txt: '26 de octubre: Día Nacional de la Lucha contra el Cáncer. Hazte tus chequeos médicos.' },
    { id: 'halloween', desde: [10, 31], hasta: [10, 31], emoji: '🎃', a: '#f6ad55', b: '#b794f4', txt: 'Feliz Halloween. Lo único que debe dar miedo es no repasar.' },
    { id: 'muertos', desde: [11, 1], hasta: [11, 2], emoji: '💀', a: '#ed8936', b: '#f687b3', txt: 'Día de Muertos: honramos a quienes nos enseñaron. 🌼' },
    { id: 'cancer-pulmon', desde: [11, 17], hasta: [11, 17], emoji: '🫁', a: '#63b3ed', b: '#4fd1c5', txt: '17 de noviembre: Día Internacional de Lucha contra el Cáncer de Pulmón. Dejar de fumar es la mejor prevención.' },
    { id: 'revolucion', desde: [11, 20], hasta: [11, 20], emoji: '🇲🇽', a: '#48bb78', b: '#fc8181', txt: '20 de noviembre: aniversario del inicio de la Revolución Mexicana.' },
    { id: 'navidad', desde: [12, 24], hasta: [12, 25], emoji: '🎄', a: '#fc8181', b: '#68d391', txt: 'Feliz Nochebuena y Navidad de parte de KronosMedicine.' },
    // Temporada decembrina completa (12 dic – 6 ene); los días de arriba tienen prioridad.
    { id: 'fiestas', desde: [12, 12], hasta: [1, 6], emoji: '🎄', a: '#fc8181', b: '#68d391', txt: 'Felices fiestas de parte de KronosMedicine. Aprovecha las vacaciones para repasar a tu ritmo.' },
  ];

  function hoyMexico() {
    try {
      var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', month: 'numeric', day: 'numeric', year: 'numeric' }).formatToParts(new Date());
      var g = function (t) { return Number((p.find(function (x) { return x.type === t; }) || {}).value); };
      return { m: g('month'), d: g('day'), y: g('year') };
    } catch (e) { var n = new Date(); return { m: n.getMonth() + 1, d: n.getDate(), y: n.getFullYear() }; }
  }
  var num = function (md) { return md[0] * 100 + md[1]; };
  function temaDeHoy() {
    var forzado = new URLSearchParams(location.search).get('tema');
    if (forzado) return TEMAS.find(function (t) { return t.id === forzado; }) || null;
    var h = hoyMexico(), x = h.m * 100 + h.d;
    return TEMAS.find(function (t) {
      var a = num(t.desde), b = num(t.hasta);
      return a <= b ? (x >= a && x <= b) : (x >= a || x <= b); // rangos que cruzan el año (31 dic – 1 ene)
    }) || null;
  }

  // Solo en estas páginas (pedido de Manuel): inicio, glosario, nosotros y planes.
  var PAGINAS = ['', 'index.html', 'glosario.html', 'nosotros.html', 'planes.html'];
  // Tema del día para otros scripts (experimental.js colorea las etiquetas "experimental" con la temporada).
  try { window.KronosTema = temaDeHoy(); } catch (e) { window.KronosTema = null; }
  function aplicar() {
    var pagina = location.pathname.split('/').pop();
    if (PAGINAS.indexOf(pagina) < 0) return;
    var t = temaDeHoy();
    if (!t) return;
    // Color de acento de la temporada (páginas con styles.css).
    var st = document.createElement('style');
    st.textContent = ':root{--accent:' + t.a + ';--accent-2:' + t.b + '}' +
      '.kt-tema{position:relative;z-index:40;display:flex;align-items:center;justify-content:center;gap:10px;padding:8px 16px;overflow:hidden;max-height:120px;transition:opacity .5s,max-height .6s,padding .6s;min-height:40px;box-sizing:border-box;' +
      'background:linear-gradient(90deg,' + t.b + '33,' + t.a + '33);border-bottom:1px solid ' + t.a + '66;color:#eef2ff;font:600 .9rem/1.35 Inter,"Segoe UI",Roboto,Arial,sans-serif;text-align:center}' +
      '.kt-tema.kt-tema-sale{opacity:0;max-height:0;padding-top:0;padding-bottom:0;border-bottom-width:0}' +
      '.kt-tema-emoji{margin-left:6px;font-size:1.1em}';
    document.head.appendChild(st);
    // Emoji discreto junto al logo.
    var marca = document.querySelector('.brand, a[href="./"], a[href="index.html"]');
    if (marca && !marca.querySelector('.kt-tema-emoji')) { var e = document.createElement('span'); e.className = 'kt-tema-emoji'; e.setAttribute('aria-hidden', 'true'); e.textContent = t.emoji; marca.appendChild(e); }
    // Franja con el saludo: aparece y se va sola a los 10 segundos (una vez por página en cada visita al sitio).
    var forzado = !!new URLSearchParams(location.search).get('tema');
    var claveVista = 'kronos-tema-visto-' + t.id + '-' + (pagina || 'index.html');
    try { if (!forzado && sessionStorage.getItem(claveVista) === '1') return; sessionStorage.setItem(claveVista, '1'); } catch (err) { /* sin almacenamiento */ }
    var f = document.createElement('div'); f.className = 'kt-tema'; f.setAttribute('role', 'note');
    f.innerHTML = '<span aria-hidden="true">' + t.emoji + '</span><span></span>';
    f.children[1].textContent = t.txt;
    document.body.insertBefore(f, document.body.firstChild);
    setTimeout(function () { f.classList.add('kt-tema-sale'); setTimeout(function () { f.remove(); }, 600); }, 10000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aplicar); else aplicar();
})();
