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
   - Lunes, miércoles y viernes → **curso nuevo desde Lucid**: tomar el siguiente mapa pendiente de `estado_automatizacion.json` (`lucid_pendientes`), leerlo con el conector de Lucid (`fetch` por regiones; el resultado grande se guarda en archivo y se extrae con Python) y crear el curso completo con el mismo formato de `tools/cursos/neumologia.py`: 14–20 módulos, cada uno con titulo, corto, podcast, objetivos (2), temas (3–5), puntos (5), perla, flash (4) y preguntas (3, opción correcta primero; el builder baraja). Agregar su diagrama en `FLUJOS` de `tools/build_graficos.py`. Correr `python3 tools/build_course.py <id>`, `python3 tools/build_graficos.py <id>`, `python3 tools/build_pdfs.py <id>` y `python3 tools/build_catalogo.py <todos los ids de content/*.json que sean cursos>`. Mover el mapa a `lucid_hechos`. Si ya no hay mapas pendientes, revisar si los mapas de los cursos existentes tienen temas que falten y agregar esos módulos.
   - Martes y jueves → **20 preguntas nuevas para "Preparación para tus exámenes de egreso"** en `content/egreso.json`: casos clínicos originales tipo EGEL/ENARM de temas que tengan menos preguntas (contar por `area`), 3 opciones, `correcta` = índice correcto (variar la posición), explicación de una o dos frases, `n` consecutivo. Sin repetir casos existentes.
3. **Probar** con Playwright lo que se cambió (el curso abre y muestra sus módulos; egreso inicia y califica) y validar todos los JSON.
4. **Reporte**: agregar arriba de `tools/REPORTE_CAMBIOS.md` una entrada con la fecha y lo que cambió (cifras), y actualizar `tools/estado_automatizacion.json`.
5. **Publicar**: commit "Actualización automática AAAA-MM-DD: <resumen corto>" y push a `main` (GitHub Pages y el FTP a kronosmedicine.com.mx se publican solos). Revisar con `gh api repos/KronosLNBP/kronos-demo-ddc/actions/runs?per_page=3` que el deploy terminó en success.

## Recordatorio para el reporte final
Los cursos nuevos ya salen en el catálogo (lee `content/catalogo.json`), pero la copia en Firestore se actualiza solo cuando un administrador da "Publicar todos" en admin.html: mencionarlo cuando se agregue un curso.
