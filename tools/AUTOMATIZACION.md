# Actualización automática de KronosMedicine

Instrucciones para la tarea programada que actualiza la plataforma de lunes a viernes.
Cada corrida empieza sin memoria: todo lo que necesita está aquí y en `tools/estado_automatizacion.json`.

## Reglas que nunca se rompen
- Contenido médico correcto según GPC mexicanas / guías internacionales vigentes. Si un mapa de Lucid trae un error, se corrige; lo que no sea de la especialidad se omite.
- Nada copiado: casos, resúmenes y preguntas se escriben con palabras propias. No reproducir texto de libros, PDFs ni páginas web.
- No subir nunca credenciales ni `php/config.php`, ni `generador.html`, `inyector.html`, `inyector-shorts.html` o `politica-privacidad-autopost.html`, ni correos personales.
- No tocar `admin.html`, reglas de Firestore, Stripe, `.github/` ni `assets/js/proteccion.js` (salvo para corregir un error que rompa la página).
- No quitar ni debilitar la protección de contenido (`assets/js/proteccion.js` debe seguir incluido en index, curso, catalogo, egreso, app, shorts, aula y planes).
- No borrar cursos, módulos ni preguntas existentes; solo agregar o corregir.
- Si una prueba falla, no se publica ese cambio. Nunca dejar la página a medias.

## Qué hacer en cada corrida
1. **Revisión de la página** (siempre): servir el repo con `python3 -m http.server`, abrir con Playwright index, catalogo, egreso y cada `curso.html?id=<curso>` (rutas: inicio, clases, resumenes, flashcards, examenes). Buscar errores de consola, enlaces o imágenes rotas (404 en archivos locales), textos con `undefined`/`NaN`/decimales largos, y JSON inválido en `content/`. Corregir lo que se encuentre.
2. **Un bloque de contenido según el día** (fecha en America/Mexico_City):
   - Lunes, miércoles y viernes → **curso nuevo desde Lucid**: tomar el siguiente mapa pendiente de `estado_automatizacion.json` (`lucid_pendientes`), leerlo con el conector de Lucid (`fetch` por regiones; el resultado grande se guarda en archivo y se extrae con Python) y crear el curso completo con el mismo formato de `tools/cursos/neumologia.py`: 14–20 módulos, cada uno con titulo, corto, podcast, objetivos (2), temas (3–5), puntos (5), perla, flash (4) y preguntas (3, opción correcta primero; el builder baraja). Agregar su diagrama en `FLUJOS` de `tools/build_graficos.py`. Correr `python3 tools/build_course.py <id>`, `python3 tools/build_graficos.py <id>`, `python3 tools/build_pdfs.py <id>` y `python3 tools/build_catalogo.py <todos los ids de content/*.json que sean cursos>`. Mover el mapa a `lucid_hechos`. Quitar el curso de `content/proximamente.json` (tarjetas "Próximamente" del catálogo) y, en `content/plataforma.json` → `cursos`, cambiar su entrada a `"disponible": true, "premium": true` con `horas` y `recursos` reales (sin `fecha`). Si ya no hay mapas pendientes, ese día se dedica a **mejorar un curso existente** (ver abajo), empezando por los más pequeños (Alergología).
   - Martes y jueves → **20 preguntas nuevas para "Preparación para tus exámenes de egreso"** en `content/egreso.json`: casos clínicos originales tipo EGEL/ENARM de temas que tengan menos preguntas (contar por `area`), 3 opciones, `correcta` = índice correcto (variar la posición), explicación de una o dos frases, `n` consecutivo. Sin repetir casos existentes.
3. **Probar** con Playwright lo que se cambió (el curso abre y muestra sus módulos; egreso inicia y califica) y validar todos los JSON.
4. **Reporte**: agregar arriba de `tools/REPORTE_CAMBIOS.md` una entrada con la fecha y lo que cambió (cifras), y actualizar `tools/estado_automatizacion.json`.
5. **Publicar**: commit "Actualización automática AAAA-MM-DD: <resumen corto>" y push a `main` (GitHub Pages y el FTP a kronosmedicine.com.mx se publican solos). Revisar con `gh api repos/KronosLNBP/kronos-demo-ddc/actions/runs?per_page=3` que el deploy terminó en success. Si "Publicar demo" falla en "Subir por FTP" con "Timeout (control socket)" o el diagnóstico dice "FALLA: no hay conexión" (el hosting no respondió), reintentar UNA vez con `gh api -X POST repos/KronosLNBP/kronos-demo-ddc/actions/runs/<run_id>/rerun-failed-jobs` y volver a revisar; si vuelve a fallar, avisarlo en el reporte.

## Supervisión y pedidos fuera de calendario (acordado con Manuel, supervisor, 2026-12-10)
- Manuel supervisa este chat y las corridas. El ritmo estándar sigue siendo: curso nuevo lunes, miércoles y viernes; preguntas de egreso martes y jueves.
- Además, cada vez que Manuel pida un curso en el chat, se hace ese mismo día, sin importar el día de la semana (con las mismas reglas, pruebas y reporte). Si es un curso del calendario (mapa de Lucid o Medicina básica), cuenta como avance; si es un curso a pedido (`"a_pedido": true`), no mueve el orden base.
- Los mapas de Lucid son copias (cuenta de Saúl Irving Alejo Ramírez) de los mapas del Dr. Díaz Campuzano.

## Tarea nocturna de mejoras (creada 2026-12-10, pedida por Manuel)
- "Mejoras nocturnas KronosMedicine" corre todos los días a las 12:56 a. m. (CDMX), en la nube. No crea cursos ni preguntas de egreso: corrige ortografía, agrega términos de glosario de 1–2 cursos existentes por noche (lleva el control en `glosario_cursos` de `estado_automatizacion.json`) y revisa diseño UX/UI. Sube el decimal de la versión si publica algo.
- La tarea de las 6:47 p. m. sigue igual (cursos L/Mi/V, egreso Ma/J).

## Glosario de términos (desde el viernes 2026-12-11, pedido por Manuel)
- `content/glosario.json` guarda términos médicos con definición en lenguaje sencillo (para alguien que apenas empieza en medicina). `assets/js/glosario.js` los subraya automáticamente en resúmenes, perlas, flash cards y explicaciones del examen; al tocarlos se abre `glosario.html?t=<id>` en otra pestaña, con enlace para buscar más en MedlinePlus.
- **Cada curso nuevo** debe agregar al glosario de 15 a 30 términos propios de su tema que un principiante no conozca (id sin acentos, termino, categoria, formas = todas las variantes que aparecen en el texto, definicion de 1–3 frases con palabras propias). No repetir ids ni formas ya existentes. Al mejorar un curso existente, agregar también los términos que le falten.
- Probar que los términos aparecen subrayados en el curso y que la página del glosario abre la definición.

## Términos y condiciones, créditos, pie de página y videos
- Los términos y condiciones (contenido hecho con IA, herramienta complementaria, no es consejo médico) y los créditos al Dr. Díaz Campuzano con enlace a https://www.clinicaderodillas.com.mx/ están en `terminos.html`. No quitarlos.
- `nosotros.html` tiene misión, visión, filosofía, "¿Para quién es KronosMedicine?" y valores (aprobada por Manuel).
- Créditos: el contenido académico se atribuye al **Grupo Empresarial Díaz** (https://grupoempresarialdiaz.com.mx/), dirigido por su fundador, el Dr. Díaz Campuzano; la Clínica de Rodillas es una de sus empresas (cambio pedido por Manuel, 2026-12-15).

## Equipo de desarrollo en Nosotros (CONDICIONAL: desde la versión 16.0)
- NO publicar nombres del equipo mientras la versión de `content/version.json` sea menor a 16.0, salvo orden de Manuel.
- Al llegar a la 16.0, agregar en nosotros.html una sección "Nuestro equipo" con: Saúl, Manuel, Teresa, Laryza, Fernando Vargas, Dr. Díaz Campuzano y Yahir Molina. Antes de publicarla, confirmar con Manuel la escritura de los nombres y el puesto de cada uno; no inventar cargos. Mantenerla discreta (menos es más).
- La traducción al inglés sigue condicionada a la versión 15.0.
- `assets/js/terminos.js` pinta el pie compacto (Glosario · Términos y condiciones · Nosotros · redes sociales) en todas las páginas; en index solo llena los íconos de `[data-redes]`. Manuel pidió un pie poco saturado: no agregar bloques grandes al pie. Debe seguir incluido junto a `proteccion.js`. Íconos del pie: SOLO Facebook, Instagram y TikTok (TikTok en "Próximamente" hasta que pongan su URL en `REDES`). KronosMedicine es un producto digital sin oficinas: no agregar Google Maps, dirección física ni ícono de correo al pie (pedido del equipo, 2026-12-11). El correo de contacto de Kronos que aparece en `terminos.html#contacto` fue autorizado por Manuel (2026-12-10) como correo público oficial: no quitarlo ni confundirlo con un correo personal. Se arma con JavaScript para dificultar el spam. No agregar otros correos.
- Los videos `assets/videos/intro-*.mp4` se publicaron el 2026-12-14 en la sección Videos 3D de inicio (entradas `kronos-*` en `videos3d` de `plataforma.json`, después de Melanoma). `intro-circulacion-sistemica.mp4` también se publicó (2026-12-15). Videos nuevos del equipo: comprimir a 720×1280 H.264 (CRF 26, -preset veryfast).

## Panel de administración (admin.html)
- El 2026-12-10, a petición de Manuel, se agregó a admin.html publicar/actualizar/quitar cada curso por separado y que "Publicar todos" no se detenga si un curso falla. Las tareas automáticas siguen sin tocar admin.html.
- Al terminar un curso nuevo, el reporte debe recordar a Manuel publicarlo desde admin.html (botón "Publicar" de ese curso o "Publicar todos").

## Fuentes de referencia (créditos)
- `terminos.html#fuentes` lista el equipo y las guías e instituciones en las que se basan los cursos (pedido de Manuel, 2026-12-11). Cuando un curso nuevo use una guía o institución que no esté en la lista, agregarla en la línea de su curso. Solo fuentes realmente consultadas; nunca inventar nombres de personas.

## Acceso y cuenta (pedido de Manuel, 2026-12-11)
- login.html: Google + "entrar con enlace por correo" (Firebase, proveedor Correo con vínculo sin contraseña; lo activa Manuel en la consola). Apple descartado por costo. Facebook queda pendiente (requiere app de Meta y política de privacidad). SMS solo si pasan al plan Blaze.
- app.html: "Eliminar mi cuenta". Si hay Premium vigente se bloquea y pide cancelar la suscripción por correo (no se toca Stripe). Pide escribir ELIMINAR y confirmar identidad con Google; intenta borrar users/{uid} y, si las reglas no lo permiten, borra los datos personales y marca cuentaEliminada; luego borra el acceso.

## "Boleto dorado" (idea de Manuel, en pausa hasta 2028)
- NO implementar antes de 2028, salvo orden expresa de Manuel. Ni código, ni textos, ni anuncios.
- Idea: una vez al año, de forma secreta, una persona que se registre en un momento elegido al azar gana una suscripción Premium de un año gratis; al registrarse le aparece en automático la pantalla de "¡Ganaste!" para canjearla. No se repite hasta el año siguiente.
- Antes de hacerlo: revisión legal (en México puede considerarse sorteo: Ley Federal de Juegos y Sorteos/SEGOB y bases de promoción ante Profeco) y hacerlo del lado del servidor, porque desde el navegador se puede descubrir o manipular y las reglas de Firebase no permiten activar Premium desde la página.

## Versión de la plataforma
- `content/version.json` guarda la versión actual y el historial que se muestra en `terminos.html#versiones`. Entero = cambio grande (nuevas funciones, páginas o secciones); decimal = cambio pequeño (curso nuevo, preguntas de egreso, correcciones). En cada corrida que publique algo, subir la versión (normalmente el decimal: 3.1 → 3.2) y agregar la entrada arriba del historial con fecha y resumen.

## Cursos sin mapa de Lucid (pedido de Manuel, 2026-12-14)
- Cuando `lucid_pendientes` quede vacío, el siguiente día de curso (L/Mi/V) se toma el primer elemento de `cursos_sin_mapa` en `estado_automatizacion.json` que tenga `"aprobado": true`. Se construye con el mismo formato y reglas (14–20 módulos, GPC y fuentes reconocidas, palabras propias), sin mapa de Lucid, y se marca como experimental: en el título del catálogo y de "Próximamente" se agrega "(experimental)" y en el subtítulo se aclara que es un curso de introducción.
- Primero va **Medicina básica** (obligatorio, introducción para quien va a estudiar medicina o algo relacionado; ver su `nota`).
- **Historia de la medicina** (experimental, a pedido) se hizo el 2026-12-15.
- **Medicina deportiva**, **Psicología** y **Primeros auxilios** (experimentales, `"a_pedido": true`) NO entran en el calendario automático. Se hacen solo cuando Manuel lo ordene en el chat, cualquier día, y **no mueven el orden base**: ese día se hacen además del bloque normal (si toca), no cuentan como el curso del día ni recorren los mapas pendientes ni Medicina básica. Mientras tanto aparecen en "Próximamente" con "fecha por confirmar".
- Al terminar un curso sin mapa, quitarlo de `cursos_sin_mapa` y anotarlo en `cursos_hechos_sin_mapa`.
- Psicología: contenido educativo, sin diagnósticos ni consejos personales; incluir cuándo buscar ayuda profesional y la Línea de la Vida (800 911 2000) verificada con fuente oficial antes de publicarla.

## Modo gym
- `curso.html` tiene un modo gym (botón "🏋️ Modo gym" en Inicio del curso y en Flash cards): flash cards a pantalla completa con letras grandes, avance automático, lectura en voz alta opcional y pantalla encendida. Funciona con las flash cards de cualquier curso, sin pasos extra. Antes de empezar muestra siempre una advertencia de seguridad con solo dos reglas (velocidad mayor a 7: no tocar la pantalla; 10 o más: concentrarse en correr) y las recomendaciones completas están en terminos.html#gym (pedido de Manuel): no quitarla, no hacerla opcional ni agregarle más texto.

## Pantalla de carga con consejos (pedido de Manuel, 2026-12-15)
- `assets/js/consejos.js` muestra consejos rápidos de estudio mientras cargan curso, catálogo, perfil, planes, aula y shorts. Se pueden agregar consejos a la lista `CONSEJOS` (frases cortas, prácticas, con palabras propias). Incluirlo en páginas nuevas que esperen la sesión de Firebase.

## Temas de temporada (pedido de Manuel, 2026-12-15)
- `assets/js/temas.js` (solo en inicio, glosario, nosotros y planes) cambia el color de acento y muestra una franja con saludo que se va sola a los 10 segundos (sin botón de cerrar) en fechas especiales, en hora del centro de México. La lista completa está en `TEMAS`: Año Nuevo, Reyes, Día Mundial contra el Cáncer (4 feb), Amor y Amistad, primavera (20–21 mar), Día del Niño, Trabajo, Puebla, Madres, Maestro, Independencia, 21 sep (Paz, Alzheimer, Lucha Libre, flores amarillas), otoño (22 sep), Cáncer de Mama (19 oct), Lucha contra el Cáncer (26 oct), Halloween, Muertos, Cáncer de Pulmón (17 nov), Revolución, Navidad (24–25 dic) y la temporada de fiestas (12 dic – 6 ene). Los días específicos tienen prioridad sobre la temporada. Vista previa con `?tema=<id>`. Para agregar fechas, sumar un elemento a `TEMAS`; mantenerlo discreto (menos es más).

## Traducción al inglés — "arma secreta" de Manuel (CONDICIONAL, no hacer antes)
- NO traducir nada mientras la versión de `content/version.json` sea menor a 15.0, salvo que Manuel lo ordene en el chat.
- Cuando la versión llegue a 15.0 o más, la tarea nocturna empieza la traducción al inglés de toda la plataforma, poco a poco (1–2 cursos por noche):
  1. Estructura: cada curso traducido en `content/en/<id>.json` (mismo formato), glosario en `content/en/glosario.json`, textos de la interfaz en un archivo de traducciones; el español sigue siendo el idioma principal.
  2. En Mi perfil (app.html), opción para cambiar el idioma (Español / English), guardada en la cuenta del alumno; al cambiarlo, toda la plataforma se muestra en inglés: cursos, resúmenes, flash cards, preguntas, glosario, menús, términos y condiciones y páginas de información.
  3. Excepción: los videos no se traducen (se quedan como están).
  4. Términos y condiciones: versión en inglés y una cláusula que explique que la traducción se hizo con apoyo de inteligencia artificial y que, ante cualquier diferencia, prevalece la versión en español.
  5. Traducción médica cuidadosa (terminología correcta en inglés, sin copiar textos de terceros) y pruebas con Playwright en ambos idiomas antes de publicar.

## Cursos "Próximamente"
- `content/proximamente.json` lista los cursos pendientes con su fecha estimada; el catálogo los muestra como "Próximamente" y la página de inicio también (entradas con `"disponible": false` en `plataforma.json`). Si cambia el calendario, actualizar las fechas.

## Qué significa "mejorar un curso existente"
Cuando ya no haya mapas pendientes (o Manuel lo pida), mejorar un curso por corrida en estos frentes:
1. **Videos**: integrar en los módulos los videos que ya existan en `assets/videos/` o en `content/plataforma.json` (clases, cápsulas, videos 3D) y que correspondan al tema. Solo enlazar videos propios de KronosMedicine; no descargar ni insertar videos de terceros. Si un módulo no tiene video, anotarlo en el reporte como pendiente de producción.
2. **Investigación médica y referencias**: revisar las preguntas y resúmenes contra la GPC mexicana vigente o guías internacionales actuales; corregir lo desactualizado, mejorar distractores y explicaciones, y agregar al curso una lista de referencias (nombre de la guía, institución y año), sin copiar texto.
3. **Ortografía**: corregir acentos, faltas y erratas en títulos, resúmenes, flash cards y preguntas (también en la revisión diaria).
4. **UX/UI**: detectar y corregir problemas de uso y diseño (textos cortados, contraste, botones, vista en celular a 375 px, navegación entre secciones) sin tocar `admin.html`, Firebase, Stripe ni `assets/js/proteccion.js`.
No borrar módulos ni preguntas: corregirlos o agregar. Registrar en el reporte qué curso se mejoró y en qué.

## Recordatorio para el reporte final
Los cursos nuevos salen de inmediato en inicio (lee `content/plataforma.json`) y abren con `curso.html?id=<id>`, pero `catalogo.html` lee SOLO Firestore: el curso no aparece ahí hasta que un administrador da "Publicar" o "Publicar todos" en admin.html (que toma los datos de `content/catalogo.json`). Mencionarlo siempre que se agregue un curso.

## Prueba con sesión simulada (2026-12-16)
En el entorno de la tarea no hay acceso a gstatic.com ni al CDN de Tailwind: sin simularlos, curso, catálogo, perfil, aula, planes y shorts quedan ocultos o sin estilos y la revisión no ve nada. Interceptar esas direcciones con `page.route` de Playwright (solo en la prueba, nunca en el repositorio) y confirmar que `#app-body` está visible.

## Racha y referidos (no romper)
- `assets/js/logros.js` maneja la racha de estudio (localStorage + users/{uid}.racha) y el programa "Invita a un amigo" (código KR + 6 caracteres del uid). Se usa en curso.html, egreso.html, app.html y planes.html; `terminos.js` guarda `?ref=` en localStorage. No quitar ni cambiar el monto ($10 MXN) sin pedido del equipo. La acreditación la hace el webhook en `functions/index.js`.

## Módulo ENARM, simulador y Mi avance (versión 7.0)
- Al publicar un curso nuevo, agregar su id en `content/enarm.json` (en `areas[].cursos` y, si aplica, en el mes del `plan`). El simulador toma solo los cursos de `catalogo.json` (excepto historia-medicina).
- Los casos de alta complejidad de `content/enarm.json` siguen el formato de 3 preguntas (diagnóstico, confirmación, tratamiento), redactados con palabras propias y conforme a las GPC.
- No agregar cobro por examen, alianzas con universidades ni shorts (Manuel los descartó). No usar frases sin respaldo: "40 % más rápido", "la plataforma más importante", "récord Guinness", "+30 médicos / +20 ingenieros".
- Las cifras de la página de inicio "+30 médicos editores" y "+20 ingenieros" se quedan como están (decisión de Manuel, 17 dic 2026: es la meta del equipo). No quitarlas ni repetirlas en páginas nuevas.

## Cursos experimentales, respaldos y Fisioterapia (pedido de Manuel, 20 dic 2026)
- **Fisioterapia (experimental)**: se construye el **lunes 1 de febrero de 2027**, pase lo que pase con el calendario (además del curso del día si toca). Temas de fisioterapia y rehabilitación (anatomía funcional, valoración, ejercicio terapéutico, agentes físicos, rehabilitación de rodilla, hombro y columna, prótesis articulares, prevención de lesiones), redactados con palabras propias a partir de guías y fuentes reconocidas. Mientras tanto aparece en "Próximamente" con "febrero de 2027". Al publicarlo, conectar los videos que tengan `"curso": "fisioterapia"` en `content/plataforma.json`.
- **Qué significa experimental** (terminos.html#experimental): curso creado con IA, sin mapa de los médicos colaboradores y sin respaldo principal ni convenio. Excepciones con respaldo indirecto: **Psicología** (Centro Psicológico Integral · Erika Rincón, https://centropsicolgicointegral.lovable.app/) y **Fisioterapia** (@therapyandbody, https://www.instagram.com/therapyandbody/).
- **Colores** (assets/js/experimental.js): el texto "(experimental)" y la insignia "CURSO EXPERIMENTAL" se ven normales y SOLO al pasar el puntero (o tocar) la palabra toma el color de la temporada de temas.js (Navidad, San Valentín…) y azul en fechas no festivas; Psicología y Fisioterapia siempre amarillo. Todo curso experimental nuevo debe llevar "(experimental)" en el título para que tome el color. Páginas nuevas con cursos deben cargar temas.js y experimental.js antes de proteccion.js.
- Los 3 videos de "Cómo estudiar" (kronos-diagramas, kronos-examenes, kronos-examenes-2) se ven en DOS lugares: Videos 3D de inicio y junto a su paso en cada curso (campo "paso"). Solo esos tres (Manuel, 20 dic).

## Cambios del 27 dic 2026 (pedido de Manuel)
- **Historia de la medicina** ya no es "experimental" sino **"(especial)"**: curso de conocimiento histórico, no de práctica. experimental.js pinta "especial" de morado al pasar el puntero. Términos lo explican (cláusula #experimental).
- **Pantalla de carga** (assets/js/consejos.js): mezcla al azar consejos de estudio, curiosidades de KronosMedicine y datos curiosos de medicina. **Solo datos verdaderos y comprobables**; en cifras que crecen usar "más de". No inventar fechas de la plataforma (por ejemplo, NO existe una "primera versión de 2021").
- **Inicio de sesión con correo y contraseña** (login.html): al registrarse se envía un correo de verificación y la cuenta no entra hasta verificarlo (firebase.js → requireUser lo bloquea). Hay "¿Olvidaste tu contraseña?" y "Reenviar correo". Requiere activar en Firebase Console → Authentication → Método de acceso → **Correo electrónico/contraseña**.
- **Modo sin conexión**: sw.js (en la raíz) guarda lo ya visitado; assets/js/offline.js registra el service worker, muestra avisos de conexión y permite **descargar un curso** (caché "kronos-cursos"). El acceso Premium se recuerda 30 días para abrir cursos descargados sin red; el avance se sube a la cuenta al volver la conexión. Si se cambia mucho la estructura de archivos, subir `VERSION` en sw.js.
- **Reconocimiento imprimible** (certificado.html?curso=<id>): al 100 % de la ruta. Nombre real o apodo (campo "Apodo" en Mi perfil). Esta página NO carga proteccion.js para poder imprimirse (no debilita la protección de los cursos).
- **Medicina marítima (experimental)**: ya construido (tools/cursos/medicina-maritima.py, content/medicina-maritima.json). Se publica el **1 de enero de 2027** (tarea programada): agregarlo a catalogo.json (build_catalogo con su id), cambiar su entrada de plataforma.json a `"disponible": true, "premium": true` con horas y recursos reales, quitarlo de proximamente.json. Manuel lo publica después en admin.html. Hasta esa fecha NO incluirlo en build_catalogo.
- **Curso secreto** "Medicina alternativa y homeopatía: lo que dice la evidencia" (id `medicina-alternativa`): **NUNCA** agregarlo a catalogo.json, plataforma.json, proximamente.json, enarm.json, simulador, glosario, mapas del sitio ni reportes públicos. Al correr build_catalogo con "todos los cursos", excluir `medicina-alternativa`. Se desbloquea tocando la palabra "estudio" del título "Tu racha de estudio" en Mi perfil o al terminar Medicina marítima (assets/js/secreto.js). No requiere Premium. Ya empezado, aparece en "Tus cursos y reconocimientos" de Mi perfil.
- **Versión 35.0 — portugués**: igual que el inglés de la 15.0, como idioma opcional (selector en Mi perfil); los videos se quedan en español. No traducir antes salvo orden de Manuel. Desde la 35.0 la tarea nocturna traduce poco a poco.
- **Recordatorio para Manuel**: cuando se resuelva el tema de los videos (dónde guardarlos y cómo hacerlos llegar), recordarle los cursos a pedido que dejó para 2027: Medicina deportiva, Psicología y Primeros auxilios.
- **Videos en cursos especiales y experimentales** (Manuel, 27 dic): los cursos **especiales** (Historia de la medicina y el curso secreto) **no llevan videos** (`"sinVideos": True` en el CURSO del .py; build_course.py ya no agrega la actividad "Clase"). La mayoría de los experimentales tampoco deberían llevar muchos videos: solo se hacen videos con fuentes verificadas (los mapas del Dr. Díaz Campuzano). No asignarles videos 3D sin orden de Manuel.
- **El curso secreto también es "(especial)"** y, aunque no pide Premium, **sí pide cuenta** (curso.html exige sesión), porque aparece en el perfil y cuenta para la racha.
- **Navegación del curso (Manuel, 27 dic)**: la Ruta de estudio tiene tres vistas: `#clases` (solo la explicación de la Dra. Torres y "Siguiente"), `#clases/modulos` (módulos numerados con barra de avance) y `#clases/mN` (un módulo a la vez). Abajo hay una barra fija estilo Platzi ("Módulo 3 de 15 · …" con ◀, ☰ Módulos y Siguiente) que reemplaza los botones Anterior/Siguiente. En Resúmenes, el índice de temas es tipo "elevador" (se queda pegado arriba y marca el tema actual). No regresar al formato anterior.
- **Mi perfil → "Tus cursos y reconocimientos"** muestra todos los cursos que el alumno abrió (users.cursosAbiertos y localStorage) o agregó, aunque vayan en 0 %.
- **Videos 3D faltantes**: los 9 archivos de `assets/videos/3d/` (fractura, ciclo cardiaco, conducción ×2, DDC, anafilaxia, IAM, colecistitis, melanoma) siguen sin subirse; los cursos muestran "no disponible por ahora". Es parte del tema de videos que Manuel resolverá al final.
- **Equipo (antes previsto para la versión 16.0) ahora es un SECRETO** (Manuel, 27 dic): en nosotros.html, tocar la palabra "Kronos" del primer párrafo muestra la tarjeta dorada con los nombres, sin puestos: Saúl, Manuel, Teresa, Laryza, Fernando Vargas, Dr. Díaz Campuzano, Yahir Molina, y "nuestras primeras estudiantes de campo": Amayrani y Aomee (assets/js/secreto.js → EQUIPO y PRIMERAS_ESTUDIANTES). No publicar los nombres en ningún otro lugar ni agregar puestos.
- **Términos**: cláusula #plan-individual (cada suscripción es de una sola persona; no hay planes familiares por ahora).
- **Botones de los cursos** (catálogo y Mi perfil, assets/js/estado-cursos.js): "Comenzar curso" si nunca lo abrió, "Continuar aprendiendo" con barra si ya empezó y "¡Terminado! Repasar" al 100 %.
- **Avance automático** (curso.js): leer un resumen (8 s en pantalla o llegar a su perla), ver una infografía (4 s) o pasar por todas las tarjetas de un tema marca esa actividad de la ruta. Elegir un tema en Flash cards o Resúmenes no debe mover la página hacia arriba.
- **Integridad del avance (Manuel, 27 dic)**: ya **no hay palomitas manuales** en la ruta. Las actividades se completan solas al estudiar (resumen, infografía, flash cards del tema, video o podcast escuchado al 90 %, examen cronometrado **aprobado**). La única forma de completar un módulo sin estudiarlo es el **examen para saltarlo** (todas las preguntas del módulo correctas). Las clases en video y podcast que siguen "en producción" no cuentan para el avance ni para el reconocimiento. No volver a agregar casillas para marcar.
- **Mi perfil**: "Mis cursos activos" ordenados del más reciente al más antiguo (users.actividad / localStorage kronos-actividad), cada uno con dos barras: el avance del curso y el del módulo más reciente. Aparte, "Mis reconocimientos" con los cursos terminados.
- **Términos**: los créditos y las fuentes llevan enlace a la página oficial de cada institución.
