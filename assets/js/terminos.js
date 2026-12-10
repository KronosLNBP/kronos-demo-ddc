// Términos y condiciones (desplegable) + créditos académicos. Se agrega al final de cada página
// (o dentro de un elemento con el atributo data-terminos). Texto genérico: debe revisarlo un abogado antes de darlo por definitivo.
(function () {
  var CLINICA = 'https://www.clinicaderodillas.com.mx/';
  var html =
    '<p class="kt-creditos">Contenido académico elaborado a partir de los mapas conceptuales del <strong>Dr. Díaz Campuzano</strong> · ' +
    '<a href="' + CLINICA + '" target="_blank" rel="noopener">Clínica de Rodillas – Especialistas en Tercera Edad ↗</a></p>' +
    '<details class="kt-terminos" id="terminos">' +
    '<summary>Términos y condiciones de uso de los cursos</summary>' +
    '<div class="kt-cuerpo">' +
    '<p><strong>Última actualización:</strong> 10 de diciembre de 2026.</p>' +
    '<ol>' +
    '<li><strong>Contenido hecho con inteligencia artificial.</strong> Los resúmenes, flash cards, preguntas, diagramas, podcast, videos y el glosario de KronosMedicine se elaboran con apoyo de herramientas de inteligencia artificial a partir de material de médicos colaboradores y de Guías de Práctica Clínica. Aunque se revisan, pueden contener errores u omisiones.</li>' +
    '<li><strong>Herramienta complementaria de estudio.</strong> KronosMedicine es un apoyo para repasar y practicar. No sustituye tus clases, tus prácticas clínicas, el internado, la supervisión de tus profesores ni la consulta de libros de texto y bibliografía oficial.</li>' +
    '<li><strong>No es consejo médico.</strong> El contenido es solo educativo. No debe usarse para diagnosticar, tratar ni decidir el manejo de pacientes reales. Verifica siempre dosis, indicaciones y recomendaciones en la Guía de Práctica Clínica vigente y con tus profesores.</li>' +
    '<li><strong>Sin garantía de resultados.</strong> Usar la plataforma no garantiza aprobar exámenes profesionales, el EGEL, el ENARM ni ningún otro examen.</li>' +
    '<li><strong>Uso personal.</strong> Tu acceso es personal e intransferible. No está permitido compartir tu cuenta, copiar, descargar, grabar, capturar, revender ni distribuir el contenido.</li>' +
    '<li><strong>Propiedad del contenido.</strong> Los textos, diseños, videos y materiales pertenecen a KronosMedicine o a sus colaboradores y se usan con autorización.</li>' +
    '<li><strong>Suscripciones.</strong> Los cursos Premium requieren una suscripción activa según el plan contratado. Las condiciones de pago y renovación se indican en la página de planes.</li>' +
    '<li><strong>Cambios.</strong> El contenido y estos términos pueden actualizarse en cualquier momento. Usar la plataforma implica aceptar la versión vigente.</li>' +
    '</ol>' +
    '</div></details>';

  var css =
    '.kt-wrap{max-width:1100px;margin:0 auto;padding:18px 24px 34px;color:#9aa4c7;font-size:.88rem;line-height:1.55}' +
    '.kt-wrap a{color:#4fd1c5}' +
    '.kt-creditos{margin:0 0 12px}' +
    '.kt-terminos{border:1px solid rgba(154,164,199,.25);border-radius:12px;background:rgba(20,27,51,.6)}' +
    '.kt-terminos summary{cursor:pointer;padding:14px 16px;min-height:44px;box-sizing:border-box;font-weight:700;color:#e8ecf8;list-style-position:inside}' +
    '.kt-cuerpo{padding:0 18px 14px}.kt-cuerpo ol{padding-left:20px;margin:8px 0}.kt-cuerpo li{margin:0 0 8px}';

  function montar() {
    if (document.querySelector('.kt-terminos')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var destino = document.querySelector('[data-terminos]');
    var cont = document.createElement('div'); cont.className = 'kt-wrap'; cont.innerHTML = html;
    if (destino) destino.appendChild(cont);
    else document.body.appendChild(cont);
    var abrir = function () { var d = document.getElementById('terminos'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth' }); } };
    if (location.hash === '#terminos') abrir();
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href="#terminos"]'); if (a) { e.preventDefault(); abrir(); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
})();
