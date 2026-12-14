# Reporte de cambios de KronosMedicine

## 2026-12-14 (a pedido de Manuel)
- Versión 6.3: advertencia del modo gym con "velocidad 7" y "velocidad 10" como en el tablero de las caminadoras (Smart Fit).
- Versión 6.2: el modo gym muestra cada vez una advertencia de seguridad antes de empezar (7 km/h o más: no tocar la pantalla y usar voz; más de 10 km/h: mejor no usar el curso).
- Versión 6.1: Videos 3D con 5 a la vista, "Ver menos" para regresar (también en formatos) y 7 videos nuevos después de Melanoma (riñones, alvéolos, microcirculación ×2, diagramas y exámenes ×2). Los de anatomía también aparecen dentro de su curso.
- Versión 6.0: modo gym en los cursos (flash cards a pantalla completa, letras y botones grandes, avance automático, voz opcional, pantalla encendida); inicio simplificado (menú corto, una acción principal, 4 formatos y 4 videos con "Ver más", "Lista de cursos" y próximos cursos en una línea, sin la invitación final repetida); "Iniciar sesión" y "Regístrate gratis" por separado (login.html?modo=registro); cifras de los cursos en inicio actualizadas.
- Programados los cursos sin mapa: Medicina básica (experimental, obligatorio, lunes 21). Medicina deportiva y Psicología esperan la aprobación de Manuel.

## 2026-12-14 (mejora nocturna, lunes)
- Ortografía: revisión de los 9 cursos, egreso (175 casos), el glosario y las páginas de alumnos (acentos, palabras repetidas, signos de apertura, espacios y erratas comunes). Sin errores de ortografía que corregir. Contenido médico: en Alergología (resumen de rinitis alérgica) decía que la rinitis "se asocia a asma en cerca del 60 %"; se corrigió a que hasta 40 % de quienes tienen rinitis alérgica tienen asma y la mayoría de los asmáticos tiene rinitis (ARIA/GINA). También en `tools/cursos/alergologia.py`, curso reconstruido.
- Glosario: 30 términos nuevos (198 en total). Con esto los 9 cursos ya están en el glosario. Alergología (15): hipersensibilidad, IgE, mastocito, histamina, inmunocomplejo, atopia, urticaria, angioedema, rinorrea, eosinófilo, prueba cutánea (prick test), inmunoterapia, triptasa, adrenalina (epinefrina) y antihistamínico. Displasia del desarrollo de la cadera (15): acetábulo, cabeza femoral, luxación, subluxación, maniobra de Barlow, maniobra de Ortolani, signo de Galeazzi, abducción, oligohidramnios, presentación pélvica, arnés de Pavlik, necrosis avascular, índice acetabular, osteotomía y marcha de Trendelenburg. Sin categorías nuevas. Los 30 salen subrayados en sus cursos y abren su definición.
- UX/UI (revisión a 375 px táctil y 1280 px de inicio, catálogo, egreso, glosario, términos, nosotros, login y las 5 rutas de los 9 cursos): los enlaces del índice de Términos y condiciones (Historial de versiones, Contacto, Créditos académicos, Fuentes) medían 20 px de alto en celular y "← Volver al inicio" de login 40 px; ahora tienen área táctil de 44 px sin cambiar su aspecto. Sin desbordes horizontales, textos cortados, errores de consola ni 404 locales. Hojas de estilo con versión nueva (?v=20261214a).
- Versión 5.5.

## 2026-12-13 (mejora nocturna, domingo)
- Ortografía: revisión de los 9 cursos, egreso (175 casos), el glosario y las páginas de alumnos (acentos, eñes, palabras repetidas, signos de apertura, espacios y erratas comunes). 1 corrección: "Vitíligo" → "vitiligo" (forma de la RAE y la que usa el resto del curso) en una opción de pregunta de Dermatología (también en `tools/cursos/dermatologia.py`, curso reconstruido). Lo demás ya estaba correcto.
- Glosario: 30 términos nuevos (168 en total). Cirugía General (15): colecistitis, colelitiasis, colangitis, coledocolitiasis, diverticulitis, vólvulo, fístula, hernia encarcelada y estrangulada, claudicación intermitente, índice tobillo-brazo, peritonitis, íleo, choque, escala de coma de Glasgow y FAST. Dermatología (15): mácula, pápula, pústula, comedón, prurito, eritema, liquenificación, signo de Nikolsky, dermatoscopia, índice de Breslow, isotretinoína, fenómeno de Koebner, síndrome de Stevens-Johnson, telangiectasia y melanocito. Categoría nueva "Lesiones de la piel" (ícono 🔍 en glosario.html). "Mácula" solo se marca en plural ("máculas") para no confundirla con la mácula densa del riñón (Control de la circulación); "vesícula" no se agregó porque en Cirugía significa vesícula biliar. Los 30 salen subrayados en sus cursos y abren su definición.
- UX/UI (revisión a 375 px táctil y 1280 px de inicio, catálogo, egreso, glosario, términos, nosotros y las 5 rutas de los 9 cursos): sin desbordes horizontales, textos cortados, contraste bajo, errores de consola ni 404 locales; áreas táctiles de 44 px en celular (los únicos enlaces menores son términos del glosario dentro del texto de las flash cards, exentos por ser enlaces en línea). No hubo nada que corregir.
- Versión 5.4.

## 2026-12-12 (mejora nocturna, sábado)
- Ortografía: revisión de los 9 cursos, egreso (175 casos) y las páginas de alumnos con diccionario de español de México. 3 correcciones: "hepatopatas" → "hepatópatas" (Microbiología, hepatitis A), "se costre" → "forme costra" (Microbiología, opción de pregunta de herpes zóster) y "cefepime" → "cefepima" (Neumología, neumonía asociada a ventilador). Los errores de los casos 151 y 153 de egreso ("alacran", "violáseos", "incitava") son intencionales: son distractores de preguntas de redacción.
- Glosario: 30 términos nuevos (138 en total). Neumología (15): asma, EPOC, broncodilatador, atelectasia, derrame pleural, empiema, tromboembolia pulmonar, dímero D, bronquiectasia, enfisema, sibilancia, hipercapnia, toracocentesis, exudado y estridor. Microbiología (15): tinción de Gram (con grampositivo/gramnegativo), bacilo, coco, espora, toxina, endotoxina, zoonosis, periodo de incubación, parásito, plásmido, anaerobio, virulencia, antígeno, anticuerpo y antibiograma. "TEP" no se usa como forma porque en Cirugía significa la técnica totalmente extraperitoneal de hernia.
- UX/UI (revisión a 375 px táctil y 1280 px de inicio, catálogo, egreso, glosario, términos, nosotros y las 5 rutas de los 9 cursos): las casillas "Marcar como hecha" de la ruta de estudio medían 24 px en celular; ahora tienen área táctil de 44 px sin cambiar su aspecto. El enlace "Entrar" del pie de inicio medía 41 px de ancho; ahora 44 px (pie sin rediseñar). Sin desbordes horizontales, textos cortados, contraste bajo (la marca de agua de proteccion.js es tenue a propósito), errores de consola ni 404 locales. Hojas de estilo con versión nueva (?v=20261212a).
- Versión 5.3.

## 2026-12-11 (automática, viernes)
- Revisión de la página: 51 vistas revisadas (inicio, catálogo, egreso, planes, glosario, términos, nosotros, login, app, shorts, aula y las 5 rutas de los 8 cursos) sin errores locales, enlaces o imágenes rotas, `undefined`/`NaN` ni JSON inválido. Protección de contenido presente en las 8 páginas de alumnos. No hubo nada que corregir.
- Curso nuevo: Control de la circulación (Fisiología; 19 módulos, 76 flash cards, 57 preguntas, ~7.4 h), desde el mapa de Lucid "CONTROL DE LA CIRCULACION", con infografía, diagrama de flujo "Respuesta a la caída de la presión arterial", PDFs y portada. Ya no aparece como "Próximamente".
- Errores del mapa corregidos: PAM = GC × RVP (el mapa decía "GC + RVP" y confundía la PAM con el gasto cardiaco); parasimpático = NC III, VII, IX y X + S2–S4 (no VI ni S1); el seno carotídeo va por el nervio de Hering (IX) y el arco aórtico por el vago (no ambos por el glosofaríngeo); la renina, no la "angiotensinasa", convierte el angiotensinógeno; la ADH se sintetiza en el hipotálamo y se libera en la neurohipófisis; el reflejo cardiopulmonar inhibe la ADH pero aumenta el péptido natriurético. Se omitió la relación "colon irritable–hipertensión", que no está establecida.
- Glosario: 28 términos nuevos de Control de la circulación (108 en total), en la categoría nueva "Fisiología": barorreceptor, barorreflejo, quimiorreceptor, gasto cardiaco, presión arterial media, resistencia vascular, arteriola, simpático, parasimpático, nervio vago, centro vasomotor, renina, angiotensina II, aldosterona, vasopresina, péptido natriurético, óxido nítrico, endotelio, endotelina, autorregulación, vasoconstricción, vasodilatación, natriuresis, osmolaridad, hipotensión ortostática, reflejo de Cushing, poscarga y precarga.
- Fuentes de referencia: se agregaron las guías de hipertensión de la ESC/ESH, de insuficiencia cardiaca de la ESC y AHA/ACC/HFSA y la recomendación de sal de la OMS.
- Versión 5.2.
- Pendiente: dar "Publicar todos" (o "Publicar" en Control de la circulación) en admin.html para copiar el curso a Firestore.

## 2026-12-11 (a pedido de Manuel)
- Versión 5.1: en Términos solo se muestra la versión actual; las anteriores quedan en un desplegable.
- Versión 5.0: entrar con enlace por correo en login (falta activar el proveedor en Firebase) y botón "Eliminar mi cuenta" en Mi perfil (bloqueado si hay Premium vigente).
- Versión 4.1: en Términos y condiciones, nueva sección "Equipo y fuentes de referencia" con las guías e instituciones en las que se basan los cursos (GPC de México, OMS/OPS, GINA, GOLD, AHA/ACC, ADA, Bethesda, ATLS, Guías de Tokio, Sepsis-3, CDC y escalas clínicas), con la aclaración de que no implican respaldo.

## 2026-12-11 (funciones nuevas, a pedido del equipo)
- **Racha de estudio con medallas** (estilo Duolingo/TikTok): cada día que el alumno abre un curso o hace un examen de egreso suma a su racha. Aviso "🔥 ¡Llevas 16 días seguidos estudiando! Síguele.", chip 🔥 con los días junto a su nombre en los cursos y panel en "Mi perfil" con los últimos 7 días y 7 medallas/personajes: Estudiante (1 día), Interno (3), Residente (7), Especialista (14), Jefe de servicio (30), Profesor (60) y Leyenda Kronos (100).
- **Invita a un amigo**: cada alumno tiene un código (KR + 6 caracteres) y una liga para compartir por WhatsApp desde "Mi perfil". Si un amigo se registra con su liga o escribe el código en Planes y se suscribe, quien invitó recibe $10 MXN de saldo a favor en Stripe que se descuenta solo en su siguiente pago. El perfil muestra amigos registrados, suscritos y descuento ganado.
- Para activar el descuento en producción hay que publicar las reglas nuevas de firestore.rules y volver a desplegar el webhook (functions/).
- Versión 4.0.

## 2026-12-11 (a pedido del equipo)
- Pie de página solo con Facebook, Instagram y TikTok (TikTok como "Próximamente" hasta tener la cuenta). Se quitan Google Maps, el ícono de correo del pie y la dirección física de términos: KronosMedicine es un producto digital, sin oficinas. El correo de contacto sigue en términos y condiciones.
- Versión 3.5.

## 2026-12-11 (mejora nocturna)
- Ortografía: revisión automática de los 9 cursos, egreso (175 casos) y las páginas de alumnos (acentos, palabras repetidas, signos de interrogación, espacios): sin errores que corregir. Los errores de "El alacran mas peligroso…" del caso 151 de egreso son intencionales (es el distractor de una pregunta de redacción).
- Glosario: 30 términos nuevos (80 en total). Cardiología (15): aterosclerosis, troponina, angina de pecho, isquemia, fibrilación, anticoagulante, ecocardiograma, taponamiento cardiaco, pericardio, estenosis, disección aórtica, marcapasos, trombólisis, betabloqueador y síncope. Endocrinología (15): hipotiroidismo, hipertiroidismo, bocio, TSH, hipófisis, adenoma, cetoacidosis diabética, HbA1c, hipoglucemia, acantosis nigricans, síndrome metabólico, osteoporosis, cortisol, síndrome de Cushing y feocromocitoma. Ya salen subrayados en ambos cursos.
- UX/UI (revisión a 375 px táctil y 1280 px de inicio, catálogo, egreso, glosario, términos, nosotros y las 5 rutas de los 9 cursos): en celulares, área de toque de 44 px para los botones Anterior/Siguiente/Empezar, el menú (☰), el logo y "Volver al catálogo" de los cursos, el índice de resúmenes, los enlaces e íconos del pie (sin cambiar su diseño) y "Mi perfil", "Salir" y el logo del catálogo. Sin desbordes horizontales, textos cortados, errores de consola ni 404 locales. Hojas de estilo con versión nueva (?v=20261211a) para que se vea sin recargar a la fuerza.
- Versión 3.4.

## 2026-12-10 (automática, jueves)
- Revisión de la página: 51 vistas revisadas (inicio, catálogo, egreso, planes, shorts, app, aula, glosario, términos, nosotros, login y las 5 rutas de los 8 cursos) sin errores locales, enlaces o imágenes rotas, `undefined`/`NaN` ni JSON inválido; sin erratas comunes detectadas. Protección de contenido presente en las 8 páginas de alumnos. No hubo nada que corregir.
- Egreso: 20 casos clínicos nuevos (n.º 156–175; total 175) en las áreas con menos preguntas: Otorrinolaringología (epistaxis anterior, VPPB), Medicina familiar (confirmación de hipertensión), Nefrología (hiperpotasemia con cambios en ECG, síndrome nefrótico), Neurología (trombólisis en EVC isquémico, migraña), Epidemiología (valor predictivo positivo, tasa de ataque), Sistemas de salud, Salud global (Reglamento Sanitario Internacional), Oncología (BI-RADS 5, cáncer colorrectal), Salud sexual (anticoncepción de emergencia), Neumología (exacerbación de EPOC), Infectología (profilaxis en VIH), Urgencias (anafilaxia), Cirugía (hernia estrangulada), Salud ocupacional (saturnismo) y Urología (litiasis ureteral). Respuesta correcta repartida (7 A, 7 B, 6 C).
- Versión 3.3.

## 2026-12-10 (a pedido de Manuel)
- UX/UI: la barra superior de los cursos ya cabe en celular (antes el avance se encimaba en el logo y "Salir" quedaba fuera de pantalla); botones y enlaces pequeños con área táctil de 44 px.
- Términos y condiciones de uso en un desplegable al pie de todas las páginas (contenido hecho con IA y herramienta complementaria de estudio), con crédito al Dr. Díaz Campuzano y enlace a la Clínica de Rodillas. El enlace "Términos" de login ya abre este texto.
- Sección "Bienvenida" en la página de inicio con 8 videos cortos (comprimidos de ~40 MB a ~2–3 MB cada uno).
- Glosario médico nuevo (glosario.html, 50 términos): las palabras técnicas se subrayan en resúmenes, flash cards y explicaciones de todos los cursos y, al tocarlas, abren su definición en lenguaje sencillo.
- Pie de página: íconos de Facebook, Instagram y TikTok en todas las páginas (aún sin cuentas: muestran "Próximamente"; las URL se ponen en `REDES` de `assets/js/terminos.js`) y enlaces Glosario y Términos en el pie de inicio.
- Sesión: la página de inicio ya reconoce si iniciaste sesión y muestra tu nombre, "Mi perfil" y "Mis cursos" en lugar de "Iniciar sesión".
- Catálogo y perfil: el bloque de términos va dentro del área con scroll para no quitarle espacio a los cursos en celular.
- Ajustes pedidos por Manuel: los términos y condiciones pasan a su propia página (terminos.html, con los créditos al Dr. Díaz Campuzano y la Clínica de Rodillas); el pie de las demás páginas queda en una sola línea (Glosario · Términos y condiciones · redes). Se quitó la sección "Conoce Kronos en 18 segundos"; los 8 videos siguen en `assets/videos/intro-*.mp4` en espera de decidir dónde van. En inicio, con sesión iniciada, se muestra la foto de Google (o la inicial) junto al nombre.
- Foto de perfil de Google con tamaño fijo de 30 px (antes se veía enorme por la caché del navegador); hojas de estilo con número de versión para que los cambios se vean sin recargar a la fuerza. Pie de inicio sin el enlace "kronosmedicine.com.mx" y con más espacio entre íconos. Cursos pendientes visibles como "Próximamente" en catálogo e inicio (inicio también muestra ya Endocrinología, Neumología y Microbiología). Glosario con íconos por categoría y filtros.
- Términos: se agregan pagos procesados por Stripe y política de no devoluciones. Redes: Facebook e Instagram ya enlazan a las cuentas de Kronos (TikTok sigue como "Próximamente"). Nueva página "Nosotros" (misión, visión, filosofía y valores, en borrador) enlazada en el pie.
- Pie: el ícono de TikTok se cambia por Google Maps (ubicación de Kronos) y se agrega el ícono de correo de contacto. Términos: nueva sección "Contacto y ubicación".
- Versión de la plataforma: 3.1, con historial en términos y condiciones. Modo invitado del curso demo: ya no se pierde al abrir una liga directa del curso (hallazgo de la revisión con Claude en Chrome).
- Versión 3.2 (pedido de Manuel): en admin.html cada curso se puede publicar, actualizar o quitar del catálogo por separado, con su estado (No publicado / Publicado / Publicado con datos viejos); "Publicar todos" sigue con los demás aunque uno falle.
- El curso de Control de la circulación no se pudo crear hoy (la respuesta se interrumpió); lo hará la corrida automática del viernes 11.

## 2026-12-09 (automática)
- Revisión de la página: 42 vistas revisadas (inicio, catálogo, egreso, planes, shorts, app, aula y las 5 rutas de cada curso) sin errores locales, enlaces rotos, `undefined`/`NaN` ni JSON inválido. Protección de contenido presente en todas las páginas de alumnos. Observación: los 9 videos 3D de `content/plataforma.json` no están en el repositorio (los `.mp4` se excluyen de git); confirmar que estén subidos por FTP.
- Curso nuevo: Microbiología (20 módulos, 80 flash cards, 60 preguntas, ~7.8 h), desde el mapa de Lucid "MICROBIOLOGIA", con infografía, diagrama de flujo de meningitis bacteriana, PDFs y portada. Se corrigieron errores del mapa (p. ej., Mycobacterium y no "Mycoplasma" tuberculosis; toxina alfa de C. perfringens = gangrena gaseosa; R. rickettsii en fiebre manchada; E. coli como primera causa de IVU; criterios SIRS y tríada de meningitis; hepatitis B con tenofovir/entecavir; lepra multibacilar 12 meses).
- Pendiente: dar "Publicar todos" en admin.html para copiar el curso a Firestore.

## 2026-12-09
- Protección de contenido en todas las páginas de alumnos: sin copiar texto, sin clic derecho, sin descargar videos, sin imprimir; los videos se ocultan al cambiar de ventana o al presionar Impr Pant, y llevan marca de agua con el nombre del alumno.
- Inicia la actualización automática de lunes a viernes (ver tools/AUTOMATIZACION.md).

## 2026-12-05
- Nueva sección "Preparación para tus exámenes de egreso" (155 casos, 2 min por pregunta).
- Cursos nuevos: Neumología (17 módulos) y Endocrinología (18 módulos).
- Cirugía General +9 módulos (25) y Dermatología +5 módulos (25).
- Corrección de la duración mostrada en las páginas de curso.
