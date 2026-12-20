// Landing de KronosMedicine: lee content/plataforma.json
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Secciones de la plataforma que tienen su equivalente dentro del curso demo.
const EN_CURSO = { resumenes: 'resumenes', diagramas: 'diagramas', flashcards: 'flashcards', examenes: 'examenes', 'clases-grabadas': 'clases' };

fetch('content/plataforma.json')
  .then((r) => r.json())
  .then(init)
  .catch(() => {});

function init(data) {
  const p = data.presentacion;
  $('heroVideo').innerHTML = `<video src="${esc(p.video)}" poster="${esc(p.poster)}" controls preload="metadata" playsinline title="${esc(p.titulo)}"></video>
    <p class="caption">▶ ${esc(p.titulo)}</p>`;

  $('features').innerHTML = data.secciones.map((s, i) => `
    <button class="feature" data-i="${i}">
      <span class="thumb" style="background-image:url('${esc(s.poster)}')"><span class="play">▶</span></span>
      <span class="feature-body">
        <span class="feature-ico">${esc(s.icono)}</span>
        <strong>${esc(s.titulo)}</strong>
        <span class="muted">${esc(s.texto)}</span>
      </span>
    </button>`).join('');
  // Menos es más: se muestran unos cuantos y el resto con "Ver más" / "Ver menos".
  const recortar = (cont, sel, boton, n) => {
    const items = [...document.getElementById(cont).querySelectorAll(sel)];
    if (items.length <= n) return;
    const b = document.getElementById(boton), txtMas = b.textContent;
    let abierto = false;
    const pintar = () => {
      items.slice(n).forEach((el) => { el.hidden = !abierto; });
      b.textContent = abierto ? 'Ver menos' : txtMas;
      b.setAttribute('aria-expanded', String(abierto));
    };
    b.hidden = false; pintar();
    b.addEventListener('click', () => {
      abierto = !abierto; pintar();
      if (!abierto) document.getElementById(cont).scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };
  recortar('features', '.feature', 'masFeatures', 4);
  $('features').addEventListener('click', (e) => {
    const b = e.target.closest('.feature');
    if (b) abrirModal(data.secciones[Number(b.dataset.i)]);
  });

  const v3d = (data.videos3d || []).filter((v) => !v.soloCurso); // los videos soloCurso viven dentro de los cursos
  $('v3d').innerHTML = v3d.map((v, i) => `
    <button class="v3d" data-i="${i}" style="background-image:url('${esc(v.poster)}')" aria-label="Ver video: ${esc(v.titulo)}">
      <span class="play">▶</span>
      <span class="v3d-txt"><small>${esc(v.especialidad)}</small><strong>${esc(v.titulo)}</strong></span>
    </button>`).join('');
  recortar('v3d', '.v3d', 'masV3d', 5);
  $('v3d').addEventListener('click', (e) => {
    const b = e.target.closest('.v3d');
    if (!b) return;
    const v = v3d[Number(b.dataset.i)];
    abrirModal({ video: v.video, poster: v.poster, icono: v.especialidad, titulo: v.titulo,
      texto: v.texto || (v.curso === 'ddc' ? 'Forma parte del curso demo gratuito.' : 'Forma parte del curso completo para miembros Premium.'), curso: v.curso || (v.texto ? 'ddc' : undefined) });
  });

  // Lista de cursos: los disponibles en tarjetas; los que vienen, en una sola línea.
  const proximos = data.cursos.filter((c) => !c.disponible);
  if (proximos.length && $('proximos')) {
    $('proximos').innerHTML = `<strong>Próximamente:</strong> ${proximos.map((c) => esc(c.titulo) + (c.fecha ? ` <span class="muted">(${esc(c.fecha)})</span>` : '')).join(' · ')}`;
    $('proximos').hidden = false;
  }
  $('catalogo').innerHTML = data.cursos.filter((c) => c.disponible).map((c) => c.disponible ? `
    <a class="course-card" href="curso.html?id=${esc(c.id)}">
      <span class="badge ${c.premium ? '' : 'ok'}">${c.premium ? 'Premium' : 'Demo gratis'}</span>
      <h3>${esc(c.titulo)}</h3>
      <p class="muted">${esc(c.especialidad)} · ${esc(c.horas)} horas</p>
      <ul class="chips">${c.recursos.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
      <span class="btn">Entrar al curso</span>
    </a>` : `
    <div class="course-card disabled">
      <span class="badge">Próximamente</span>
      <h3>${esc(c.titulo)}</h3>
      <p class="muted">${esc(c.especialidad)}${c.fecha ? ` · Disponible a partir del ${esc(c.fecha)}` : ''}</p>
    </div>`).join('');

  // Menú móvil
  $('burger').addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    $('burger').setAttribute('aria-expanded', String(open));
  });
  $('toplinks').addEventListener('click', (e) => { if (e.target.closest('a')) document.body.classList.remove('nav-open'); });

  $('modalClose').addEventListener('click', cerrarModal);
  $('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') cerrarModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarModal(); });
}

function abrirModal(s) {
  $('modalVideo').innerHTML = `<video src="${esc(s.video)}" poster="${esc(s.poster)}" controls autoplay playsinline></video>`;
  // Si el archivo del video no está en el servidor, se avisa en lugar de dejar el reproductor vacío.
  $('modalVideo').querySelector('video').addEventListener('error', (e) => {
    e.target.outerHTML = `<img src="${esc(s.poster)}" alt="" style="display:block;width:100%"><p class="muted center" role="status">Este video no está disponible por ahora.</p>`;
  });
  $('modalIcono').textContent = s.icono;
  $('modalTitulo').textContent = s.titulo;
  $('modalTexto').textContent = s.texto;
  const destino = EN_CURSO[s.id];
  if (s.curso) {
    $('modalCta').hidden = false;
    $('modalCta').textContent = 'Ver el curso';
    $('modalCta').href = `curso.html?id=${encodeURIComponent(s.curso)}`;
  } else {
    $('modalCta').textContent = 'Verlo en el curso demo';
    $('modalCta').hidden = !destino;
    if (destino) $('modalCta').href = `curso.html?id=ddc#${destino}`;
  }
  $('modal').hidden = false;
  document.body.classList.add('no-scroll');
}

function cerrarModal() {
  if ($('modal').hidden) return;
  $('modalVideo').innerHTML = '';
  $('modal').hidden = true;
  document.body.classList.remove('no-scroll');
}
