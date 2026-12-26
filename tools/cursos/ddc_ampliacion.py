"""Ampliación del curso demo DDC (2026-12-25).

El curso DDC se armó a mano (content/ddc.json) antes de que existiera build_course.py, así que no se
regenera con el builder: este script AGREGA módulos nuevos sin tocar los 8 originales, sus resúmenes,
flash cards ni preguntas. Es idempotente: si un módulo nuevo ya existe, no lo vuelve a agregar.

Uso: python3 tools/cursos/ddc_ampliacion.py
"""
import json, os, random

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RUTA = os.path.join(RAIZ, 'content', 'ddc.json')

# Cada módulo nuevo: dónde va (después de qué módulo existente) y su contenido.
NUEVOS = [
    {
        "id": "m9", "despues_de": "m1", "resumen_id": "anatomia", "podcast_id": "p8",
        "titulo": "Anatomía y desarrollo normal de la cadera infantil", "corto": "Anatomía",
        "podcast": "Cómo crece una cadera sana", "video": 8, "lectura": 5, "pod": 6,
        "objetivos": ["Describir las estructuras de la cadera del recién nacido", "Relacionar la osificación y la irrigación de la cabeza femoral con el diagnóstico y las complicaciones"],
        "temas": ["Acetábulo: ilion, isquion, pubis y cartílago trirradiado", "Limbo (labrum), ligamento redondo, ligamento transverso y pulvinar", "Núcleo de osificación de la cabeza femoral: cuándo aparece y por qué importa", "Irrigación por la arteria circunfleja femoral medial", "La cabeza centrada moldea al acetábulo"],
        "puntos": [
            "La cadera es una articulación esférica (enartrosis). En el bebé, el acetábulo está formado por ilion, isquion y pubis unidos por el cartílago trirradiado, en forma de Y, que se cierra en la adolescencia.",
            "El limbo acetabular (labrum) es un anillo de fibrocartílago que hace más profunda la cavidad. Abajo, el ligamento transverso cierra la escotadura; en el fondo están el ligamento redondo y el pulvinar (tejido fibroadiposo).",
            "Al nacer, la cabeza femoral es de cartílago y no se ve en la radiografía. Su núcleo de osificación aparece entre los 4 y 6 meses (más tarde y más pequeño en la cadera displásica).",
            "La cabeza femoral recibe sangre sobre todo de la arteria circunfleja femoral medial. Las posiciones forzadas (abducción extrema o rotación interna) la comprimen y pueden causar necrosis avascular.",
            "El acetábulo crece y se hace profundo solo si la cabeza femoral está centrada. Esa capacidad de remodelación es máxima en los primeros meses de vida y disminuye mucho después de los 4 años.",
        ],
        "perla": "Ultrasonido antes de los 4 meses porque la cabeza todavía es cartílago; radiografía cuando ya hay núcleo de osificación.",
        "flash": [
            ("¿Qué huesos forman el acetábulo?", "Ilion, isquion y pubis, unidos por el cartílago trirradiado (en Y)."),
            ("¿Qué es el limbo acetabular (labrum)?", "Anillo de fibrocartílago en el borde del acetábulo que hace más profunda la cavidad."),
            ("¿Cuándo aparece el núcleo de osificación de la cabeza femoral?", "Entre los 4 y 6 meses; en la DDC aparece más tarde y es más pequeño."),
            ("Arteria principal de la cabeza femoral en el niño", "La circunfleja femoral medial."),
            ("¿Por qué urge centrar la cabeza femoral en el lactante?", "Porque el acetábulo solo se hace profundo si la cabeza está centrada, y esa capacidad disminuye con la edad."),
        ],
        "preguntas": [
            ("Un residente pregunta por qué a un lactante de 6 semanas se le pide ultrasonido y no radiografía de cadera.", "¿Cuál es la razón principal?", ["La cabeza femoral todavía es cartilaginosa y no se ve en la radiografía", "El ultrasonido es más barato en todos los hospitales", "La radiografía está prohibida en menores de 1 año", "El ultrasonido mide mejor el índice acetabular a cualquier edad"], 0, "Antes de que aparezca el núcleo de osificación (4–6 meses) la cabeza femoral no es visible en la radiografía; el ultrasonido sí la muestra."),
            ("Lactante tratado con inmovilización en abducción extrema y rotación interna; meses después hay fragmentación de la cabeza femoral.", "¿Qué estructura vascular se comprimió con más probabilidad?", ["Arteria circunfleja femoral medial", "Arteria del ligamento redondo", "Arteria femoral profunda en el muslo", "Arteria obturatriz en la pelvis"], 0, "La circunfleja femoral medial es la principal fuente de sangre de la cabeza femoral; las posiciones forzadas la comprimen y causan necrosis avascular."),
            ("Se explica a unos padres por qué su hija con DDC debe tratarse en los primeros meses y no esperar a que camine.", "¿Qué argumento es correcto?", ["El acetábulo se remodela mejor cuanto más pequeña es la niña, siempre que la cabeza esté centrada", "La cadera se corrige sola al caminar", "El tratamiento temprano evita todas las cirugías en cualquier caso", "El cartílago trirradiado se cierra a los 6 meses"], 0, "La capacidad del acetábulo para hacerse profundo es máxima en los primeros meses y disminuye con la edad; el cartílago trirradiado se cierra en la adolescencia."),
            ("En una pieza anatómica se identifica tejido fibroadiposo en el fondo del acetábulo.", "¿Cómo se llama y por qué importa en la DDC?", ["Pulvinar; puede ocupar el fondo e impedir la reducción", "Limbo; da irrigación a la cabeza", "Ligamento transverso; produce el signo de Galeazzi", "Cápsula articular; se osifica a los 4 meses"], 0, "El pulvinar es grasa fibrosa en el fondo del acetábulo; en la luxación crece y es uno de los obstáculos a la reducción."),
        ],
    },
    {
        "id": "m10", "despues_de": "m5", "resumen_id": "graf", "podcast_id": "p9",
        "titulo": "Ultrasonido de Graf y mediciones radiográficas", "corto": "Graf y mediciones",
        "podcast": "El ángulo alfa sin miedo", "video": 10, "lectura": 6, "pod": 7,
        "objetivos": ["Interpretar la clasificación ecográfica de Graf", "Usar las mediciones radiográficas según la edad del paciente"],
        "temas": ["Ángulo alfa (techo óseo) y ángulo beta (techo cartilaginoso)", "Tipos de Graf: I, IIa, IIb, IIc, D, III y IV", "Ultrasonido dinámico y porcentaje de cobertura", "Momento ideal del ultrasonido en niños con factores de riesgo", "Clasificación radiográfica IHDI, ángulo centro-borde y ángulo de Tönnis"],
        "puntos": [
            "Graf mide en un corte coronal el ángulo alfa (inclinación del techo óseo del acetábulo; normal 60° o más) y el ángulo beta (techo cartilaginoso).",
            "Tipo I: cadera madura (alfa ≥ 60°). Tipo IIa: alfa de 50 a 59° antes de los 3 meses, inmadurez fisiológica que se vigila. Tipo IIb: el mismo alfa después de los 3 meses, ya es displasia.",
            "Tipo IIc (alfa 43–49°) y tipo D (cadera descentrada) son críticos; tipos III y IV son caderas luxadas. Desde IIb se trata, casi siempre con arnés de Pavlik si el niño tiene menos de 6 meses.",
            "Con factores de riesgo y exploración normal, el ultrasonido se hace entre las 4 y 6 semanas de vida: antes hay muchos hallazgos de inmadurez que se corrigen solos. Si la exploración es anormal, se refiere sin esperar.",
            "En radiografía, la clasificación IHDI ubica la metáfisis respecto a Hilgenreiner y Perkins (grado I normal a grado IV, por arriba de Hilgenreiner). En niños mayores y adultos se usan el ángulo centro-borde de Wiberg (anormal < 20°) y el ángulo de Tönnis (anormal > 10°).",
        ],
        "perla": "Alfa ≥ 60° es cadera madura. IIa (< 3 meses) se vigila; IIb, IIc, D, III y IV se tratan.",
        "flash": [
            ("¿Qué mide el ángulo alfa de Graf?", "La inclinación del techo óseo del acetábulo; normal ≥ 60°."),
            ("Graf tipo IIa", "Alfa de 50 a 59° antes de los 3 meses: inmadurez fisiológica; se vigila con ultrasonido."),
            ("Graf tipo IIb", "Alfa de 50 a 59° después de los 3 meses: displasia que requiere tratamiento."),
            ("Momento ideal del ultrasonido en un bebé con factores de riesgo y exploración normal", "Entre las 4 y 6 semanas de vida."),
            ("Ángulo centro-borde de Wiberg anormal", "Menor de 20°: indica poca cobertura de la cabeza femoral (displasia)."),
        ],
        "preguntas": [
            ("Lactante de 5 semanas, primogénita, nacida en presentación pélvica, con exploración normal. El ultrasonido reporta alfa de 55° y cadera centrada.", "¿Qué tipo de Graf es y qué se hace?", ["IIa; vigilancia con ultrasonido de control", "IIb; arnés de Pavlik inmediato", "III; reducción cerrada", "I; alta sin seguimiento"], 0, "Alfa de 50–59° antes de los 3 meses es IIa (inmadurez fisiológica): se repite el ultrasonido; la mayoría madura sola."),
            ("Lactante de 4 meses con ultrasonido de cadera izquierda: alfa de 54°, cadera centrada.", "¿Cómo se interpreta?", ["Graf IIb: displasia que debe tratarse", "Graf IIa: inmadurez normal para la edad", "Graf I: cadera madura", "Graf IV: luxación con limbo invertido"], 0, "El mismo ángulo alfa (50–59°) después de los 3 meses ya no es inmadurez fisiológica sino displasia (IIb)."),
            ("Recién nacido de 2 días con antecedente de hermano con DDC y exploración de caderas normal.", "¿Cuándo es más útil pedir el ultrasonido?", ["Entre las 4 y 6 semanas de vida", "Hoy mismo, antes del alta", "A los 12 meses, cuando camine", "No se pide; basta la radiografía al nacer"], 0, "Con factores de riesgo y exploración normal, el ultrasonido se programa a las 4–6 semanas para evitar falsos positivos por inmadurez fisiológica."),
            ("Mujer de 24 años con dolor inguinal al correr. En la radiografía AP de pelvis el ángulo centro-borde lateral mide 15°.", "¿Qué sugiere este hallazgo?", ["Displasia acetabular residual", "Cadera normal", "Pinzamiento por exceso de cobertura", "Epifisiolistesis"], 0, "Un ángulo centro-borde menor de 20° indica cobertura insuficiente de la cabeza femoral: displasia acetabular."),
        ],
    },
    {
        "id": "m11", "despues_de": "m7", "resumen_id": "complicaciones", "podcast_id": "p10",
        "titulo": "Necrosis avascular, reluxación y displasia residual", "corto": "Complicaciones",
        "podcast": "Cuando la cadera no sale como se esperaba", "video": 10, "lectura": 6, "pod": 7,
        "objetivos": ["Prevenir y reconocer la necrosis avascular de la cabeza femoral", "Indicar el seguimiento y las osteotomías en la displasia residual"],
        "temas": ["Necrosis avascular: causa iatrogénica y zona segura de Ramsey", "Signos radiográficos y clasificación de Kalamchi y MacEwen", "Reluxación después de la reducción", "Displasia residual: seguimiento hasta la madurez esquelética", "Osteotomías de Salter, Pemberton, Dega y periacetabular; acortamiento femoral"],
        "puntos": [
            "La necrosis avascular de la cabeza femoral es casi siempre iatrogénica: aparece por inmovilizar en abducción forzada o reducir a la fuerza. No ocurre en caderas sin tratar.",
            "Para evitarla se inmoviliza dentro de la zona segura de Ramsey (entre la abducción que mantiene reducida la cadera y la que la comprime), en la llamada «posición humana»: flexión cercana a 100° y abducción moderada, sin pasar de unos 60°.",
            "Se sospecha cuando el núcleo de osificación no aparece o no crece en el año siguiente a la reducción, o cuando el cuello se ensancha o la cabeza se fragmenta. Kalamchi y MacEwen la clasifican de I (leve) a IV (afecta toda la epífisis).",
            "Displasia residual: el acetábulo no termina de remodelarse aunque la cadera esté reducida. Por eso se vigila con radiografías hasta la madurez esquelética, no solo hasta que el niño camina.",
            "Si persiste se corrige con osteotomías: Salter o Pemberton/Dega en niños pequeños (con cartílago trirradiado abierto), osteotomía periacetabular de Ganz cuando ya cerró; en luxaciones altas de niños mayores se agrega acortamiento femoral para no reducir a tensión.",
        ],
        "perla": "La necrosis avascular la causa el tratamiento, no la enfermedad: nunca abducción forzada.",
        "flash": [
            ("Causa principal de necrosis avascular en la DDC", "Iatrogénica: inmovilización en abducción forzada o reducción a la fuerza."),
            ("¿Qué es la zona segura de Ramsey?", "El rango de abducción entre la posición que mantiene reducida la cadera y la que la comprime; se inmoviliza dentro de él."),
            ("Signo radiográfico temprano de necrosis avascular tras la reducción", "El núcleo de osificación no aparece o no crece en el año siguiente."),
            ("¿Hasta cuándo se vigila a un niño tratado por DDC?", "Con radiografías hasta la madurez esquelética, por el riesgo de displasia residual."),
            ("Osteotomía pélvica cuando el cartílago trirradiado ya cerró", "Osteotomía periacetabular de Ganz."),
        ],
        "preguntas": [
            ("Lactante de 10 meses con reducción cerrada y yeso pelvipodálico. Un año después, el núcleo de osificación de la cadera tratada no ha crecido y el cuello femoral es más ancho.", "¿Qué complicación se sospecha?", ["Necrosis avascular de la cabeza femoral", "Artritis séptica", "Epifisiolistesis", "Reacción normal al yeso"], 0, "La falta de crecimiento del núcleo y el ensanchamiento del cuello un año después de la reducción sugieren necrosis avascular."),
            ("Durante una reducción cerrada se observa que la cadera solo se mantiene reducida con abducción de 85°.", "¿Cuál es la conducta más adecuada?", ["Tenotomía de aductores para ampliar la zona segura y evitar la abducción extrema", "Enyesar en 85° de abducción", "Enyesar en extensión y aducción", "Suspender el tratamiento hasta que camine"], 0, "La abducción extrema causa necrosis avascular; la tenotomía de aductores amplía la zona segura de Ramsey para inmovilizar en abducción moderada."),
            ("Niña de 4 años tratada con Pavlik al nacer. Camina normal y la radiografía muestra cabeza reducida con índice acetabular aumentado para su edad.", "¿Cuál es el plan más adecuado?", ["Seguimiento radiográfico y valorar osteotomía si la displasia persiste", "Alta definitiva porque ya camina normal", "Reducción abierta urgente", "Arnés de Pavlik de nuevo"], 0, "Es displasia residual con cadera reducida: se vigila hasta la madurez esquelética y, si no se corrige, se indica osteotomía pélvica."),
            ("Niño de 4 años con luxación alta de cadera no tratada; se planea reducción abierta.", "¿Qué procedimiento se agrega para disminuir el riesgo de necrosis avascular y reluxación?", ["Acortamiento femoral", "Artroplastia total de cadera", "Arnés de Pavlik después de la cirugía", "Artroscopia aislada"], 0, "En luxaciones altas de niños mayores, acortar el fémur evita reducir la cabeza a tensión, lo que protege su irrigación."),
        ],
    },
    {
        "id": "m12", "despues_de": "m11", "resumen_id": "adulto", "podcast_id": "p11",
        "titulo": "Displasia de cadera en el adolescente y el adulto joven", "corto": "Adolescente y adulto",
        "podcast": "La displasia que llega tarde", "video": 8, "lectura": 5, "pod": 6,
        "objetivos": ["Reconocer la displasia no diagnosticada en la infancia", "Elegir entre cirugía que preserva la cadera y artroplastia"],
        "temas": ["Displasia como causa de artrosis de cadera en el adulto joven", "Dolor inguinal, signo de la «C» y lesión del limbo", "Radiografía en bipedestación, falso perfil de Lequesne y artrorresonancia", "Osteotomía periacetabular de Ganz", "Artroplastia total de cadera y clasificación de Crowe"],
        "puntos": [
            "La displasia que no se detectó o no se corrigió en la infancia es una de las causas más frecuentes de artrosis de cadera antes de los 50 años, sobre todo en mujeres.",
            "Clínica: dolor inguinal o lateral que empeora con la actividad, cansancio de la cadera, chasquidos y cojera. El paciente suele señalar la cadera rodeándola con la mano en forma de «C». El limbo se sobrecarga y se rompe.",
            "Estudios: radiografía AP de pelvis de pie (ángulo centro-borde < 20°, ángulo de Tönnis > 10°), falso perfil de Lequesne para la cobertura anterior y artrorresonancia para el limbo y el cartílago.",
            "Si el cartílago está bien y no hay artrosis avanzada, se ofrece la osteotomía periacetabular de Ganz, que reorienta el acetábulo y preserva la cadera. La artroscopia sola no corrige la displasia y puede empeorar la inestabilidad.",
            "Con artrosis avanzada se indica artroplastia total de cadera. La clasificación de Crowe (I a IV) mide cuánto subió la cabeza femoral y ayuda a planear la cirugía, que es más compleja en las luxaciones altas.",
        ],
        "perla": "Mujer joven con dolor inguinal y ángulo centro-borde < 20°: displasia; si no hay artrosis, osteotomía periacetabular.",
        "flash": [
            ("Causa frecuente de artrosis de cadera antes de los 50 años", "Displasia del desarrollo de la cadera no diagnosticada o no corregida."),
            ("¿Qué es el signo de la «C»?", "El paciente rodea la cadera con el pulgar y los dedos al señalar el dolor; sugiere origen intraarticular."),
            ("Tratamiento de la displasia sintomática del adulto joven sin artrosis avanzada", "Osteotomía periacetabular de Ganz."),
            ("Tratamiento con artrosis avanzada por displasia", "Artroplastia total de cadera."),
            ("¿Qué valora la clasificación de Crowe?", "Cuánto ascendió la cabeza femoral en la displasia del adulto (grados I a IV)."),
        ],
        "preguntas": [
            ("Mujer de 28 años con dolor inguinal derecho de 1 año que empeora al correr. Ángulo centro-borde de 14° y ángulo de Tönnis de 18°; espacio articular conservado.", "¿Cuál es el tratamiento más adecuado?", ["Osteotomía periacetabular", "Artroplastia total de cadera", "Artroscopia aislada para reparar el limbo", "Reposo indefinido sin seguimiento"], 0, "Displasia sintomática sin artrosis en adulta joven: la osteotomía periacetabular corrige la cobertura y preserva la cadera."),
            ("Mujer de 56 años con displasia conocida, dolor incapacitante y pérdida casi total del espacio articular.", "¿Qué tratamiento se indica?", ["Artroplastia total de cadera", "Osteotomía periacetabular", "Arnés de abducción", "Osteotomía de Salter"], 0, "Con artrosis avanzada, reorientar el acetábulo ya no sirve; se indica artroplastia total de cadera."),
            ("Mujer de 22 años con dolor de cadera. Señala la zona rodeándola con el pulgar y los dedos.", "¿Qué sugiere este gesto?", ["Dolor de origen intraarticular de la cadera", "Radiculopatía lumbar", "Bursitis del pie", "Dolor referido de la rodilla"], 0, "El signo de la «C» orienta a patología intraarticular de la cadera, como displasia o lesión del limbo."),
            ("Se revisa la radiografía de un adulto con displasia antes de una artroplastia.", "¿Qué clasificación se usa para describir cuánto ascendió la cabeza femoral?", ["Crowe", "Graf", "Kalamchi y MacEwen", "Kocher"], 0, "Crowe clasifica la displasia del adulto según el ascenso de la cabeza femoral; Graf es ecográfica en lactantes."),
        ],
    },
    {
        "id": "m13", "despues_de": "m12", "resumen_id": "diferencial", "podcast_id": "p12",
        "titulo": "Diagnóstico diferencial de la cadera pediátrica", "corto": "Diagnóstico diferencial",
        "podcast": "El niño que cojea: no todo es displasia", "video": 10, "lectura": 6, "pod": 7,
        "objetivos": ["Distinguir la DDC de otras causas de cojera y dolor de cadera por edad", "Reconocer la urgencia de la artritis séptica"],
        "temas": ["Sinovitis transitoria", "Artritis séptica y criterios de Kocher", "Enfermedad de Legg-Calvé-Perthes", "Epifisiolistesis femoral proximal", "Cadera neuromuscular y coxa vara congénita"],
        "puntos": [
            "Sinovitis transitoria: niño de 3 a 8 años, a menudo después de una infección viral, con cojera y dolor leve, sin fiebre alta ni mal estado general. Se trata con reposo relativo y antiinflamatorio; cede en días.",
            "Artritis séptica: urgencia. Fiebre, rechazo a apoyar y cadera en flexión, abducción y rotación externa. Criterios de Kocher: fiebre > 38.5 °C, no apoya, VSG > 40 mm/h y leucocitos > 12,000; con 3 o 4 la probabilidad es alta. Se punciona, se drena y se dan antibióticos (S. aureus es el germen más común; Kingella kingae en menores de 4 años).",
            "Legg-Calvé-Perthes: necrosis idiopática de la cabeza femoral, más en varones de 4 a 8 años; cojera poco dolorosa, dolor que se refiere a la rodilla y limitación de la abducción y la rotación interna.",
            "Epifisiolistesis femoral proximal: adolescente, con frecuencia con obesidad, dolor de rodilla o muslo y signo de Drehmann (al flexionar la cadera, el muslo rota hacia afuera). Radiografía AP y lateral; se fija in situ con tornillo, sin manipular.",
            "Otras: luxación progresiva en parálisis cerebral (vigilancia radiográfica de la migración de la cabeza), luxación teratológica en mielomeningocele o artrogriposis y coxa vara congénita (marcha de Trendelenburg sin luxación).",
        ],
        "perla": "Niño que cojea y se queja de la rodilla: explora siempre la cadera.",
        "flash": [
            ("Criterios de Kocher para artritis séptica de cadera", "Fiebre > 38.5 °C, no apoya, VSG > 40 mm/h y leucocitos > 12,000."),
            ("Edad típica de la sinovitis transitoria", "3 a 8 años, a menudo después de una infección viral."),
            ("Enfermedad de Legg-Calvé-Perthes", "Necrosis idiopática de la cabeza femoral en niños de 4 a 8 años, más en varones."),
            ("Signo de Drehmann", "Al flexionar la cadera, el muslo rota hacia afuera; sugiere epifisiolistesis femoral proximal."),
            ("Tratamiento de la epifisiolistesis femoral proximal", "Fijación in situ con tornillo, sin intentar reducirla."),
        ],
        "preguntas": [
            ("Niño de 3 años con fiebre de 39.2 °C, rechazo a apoyar la pierna derecha, VSG 55 mm/h y leucocitos de 16,000. La cadera está en flexión y rotación externa.", "¿Cuál es la conducta inmediata?", ["Punción y drenaje articular urgente con antibiótico", "Reposo y antiinflamatorio en casa", "Arnés de Pavlik", "Radiografía de control en 1 mes"], 0, "Cumple los 4 criterios de Kocher: alta probabilidad de artritis séptica, que es una urgencia quirúrgica."),
            ("Niño de 5 años con cojera leve desde hace 3 días, una semana después de un resfriado. Afebril, apoya la pierna y los laboratorios son normales.", "¿Cuál es el diagnóstico más probable?", ["Sinovitis transitoria de cadera", "Artritis séptica", "Epifisiolistesis", "DDC no diagnosticada"], 0, "Cojera posviral, sin fiebre y con laboratorios normales en preescolar: sinovitis transitoria."),
            ("Varón de 13 años con obesidad, dolor de rodilla izquierda de 3 semanas y cojera. Al flexionar la cadera izquierda, el muslo rota hacia afuera.", "¿Qué diagnóstico se sospecha?", ["Epifisiolistesis femoral proximal", "Enfermedad de Osgood-Schlatter", "Sinovitis transitoria", "DDC típica"], 0, "Adolescente con obesidad, dolor referido a rodilla y signo de Drehmann: epifisiolistesis femoral proximal."),
            ("Niño de 6 años con cojera poco dolorosa de 2 meses y dolor en la rodilla. Limitación de la abducción y de la rotación interna de la cadera; afebril.", "¿Cuál es el diagnóstico más probable?", ["Enfermedad de Legg-Calvé-Perthes", "Artritis séptica", "Epifisiolistesis", "Sinovitis transitoria"], 0, "Escolar varón con cojera crónica poco dolorosa y limitación de la movilidad de la cadera: Perthes (necrosis idiopática de la cabeza femoral)."),
        ],
    },
    {
        "id": "m14", "despues_de": "m13", "resumen_id": "prevencion", "podcast_id": "p13",
        "titulo": "Prevención, crianza y acompañamiento a la familia", "corto": "Prevención y familia",
        "podcast": "Lo que los papás necesitan saber", "video": 8, "lectura": 5, "pod": 6,
        "objetivos": ["Orientar sobre envoltura y portabebés que cuidan la cadera", "Enseñar a la familia el cuidado del arnés y del yeso y sus señales de alarma"],
        "temas": ["Envoltura saludable: piernas libres, flexionadas y abiertas", "Portabebés en posición «M»", "Cuidados del arnés de Pavlik en casa", "Cuidados del yeso pelvipodálico", "Señales de alarma y seguimiento a largo plazo"],
        "puntos": [
            "Envoltura saludable para la cadera: se puede envolver el tronco, pero las piernas deben quedar libres para flexionarse y abrirse. Envolver con las piernas juntas y estiradas aumenta el riesgo de DDC.",
            "Los portabebés y rebozos deben sostener al bebé con las rodillas más altas que la cadera y los muslos abiertos (posición «M»), no con las piernas colgando juntas.",
            "Arnés de Pavlik en casa: se usa como lo indicó el ortopedista (al inicio, casi todo el día), sin quitarlo ni ajustar las correas por cuenta propia. Se cambia el pañal con el arnés puesto, se revisa la piel en pliegues y rodillas, y se acude a las revisiones cada 1 a 2 semanas.",
            "Señales de alarma con el arnés: que el bebé deje de patear o no extienda la rodilla (posible lesión del nervio femoral), heridas o enrojecimiento que no cede. Con el yeso: olor fétido, fiebre, dedos fríos, pálidos o hinchados.",
            "El seguimiento continúa aunque el tratamiento haya terminado: revisiones y radiografías hasta la madurez esquelética. En primer nivel, la cadera se explora en cada consulta del niño sano y toda sospecha se refiere.",
        ],
        "perla": "Piernas libres en «M»: así se envuelve y se carga a un bebé sin dañar su cadera.",
        "flash": [
            ("¿Cómo debe ser la envoltura saludable para la cadera?", "Tronco envuelto si se desea, pero piernas libres para flexionarse y abrirse."),
            ("Posición correcta en portabebés y rebozos", "Posición «M»: rodillas más altas que la cadera y muslos abiertos."),
            ("Bebé con arnés de Pavlik que deja de extender la rodilla", "Sospechar lesión del nervio femoral y avisar al ortopedista de inmediato."),
            ("¿Pueden los padres ajustar las correas del Pavlik?", "No; solo el ortopedista las ajusta. En casa se cambia el pañal con el arnés puesto."),
            ("Señales de alarma con yeso pelvipodálico", "Olor fétido, fiebre, o dedos fríos, pálidos o hinchados."),
        ],
        "preguntas": [
            ("Una madre pregunta cómo envolver a su recién nacido para que duerma tranquilo sin dañar sus caderas.", "¿Qué recomendación es correcta?", ["Envolver el tronco dejando las piernas libres para flexionarse y abrirse", "Envolver con las piernas juntas y estiradas «como taquito»", "No cargarlo nunca en portabebés", "Mantenerlo siempre boca abajo con las piernas extendidas"], 0, "La envoltura con piernas juntas y extendidas aumenta el riesgo de DDC; las piernas deben moverse libremente en flexión y abducción."),
            ("Lactante de 2 meses con arnés de Pavlik desde hace 10 días. La madre nota que ya no patea con la pierna derecha y no estira la rodilla.", "¿Qué complicación se sospecha?", ["Lesión del nervio femoral", "Necrosis avascular inmediata", "Artritis séptica", "Fractura de clavícula"], 0, "La flexión excesiva en el Pavlik puede comprimir el nervio femoral: el bebé deja de extender la rodilla. Se avisa al ortopedista para reajustar."),
            ("Padres de una bebé con Pavlik preguntan si pueden quitárselo para bañarla y cambiarle el pañal.", "¿Qué se les indica?", ["Seguir exactamente la indicación del ortopedista; el pañal se cambia con el arnés puesto", "Quitarlo cada vez que llore", "Aflojar las correas en casa si se ve incómoda", "Usarlo solo de noche desde el primer día"], 0, "El arnés funciona por uso continuo y bien ajustado; los padres no deben quitarlo ni ajustarlo sin indicación."),
            ("Niño de 9 meses con yeso pelvipodálico desde hace 3 semanas; llega con fiebre y mal olor que sale del yeso.", "¿Qué se debe hacer?", ["Valoración urgente y abrir o retirar el yeso para revisar la piel", "Perfumar el yeso y continuar", "Esperar a la cita programada del próximo mes", "Dar antipirético en casa y no revisar"], 0, "Fiebre y olor fétido sugieren úlcera infectada bajo el yeso: requiere revisión urgente de la piel."),
        ],
    },
]

REFERENCIAS = [
    "GPC mexicana del catálogo CENETEC-IMSS: diagnóstico y tratamiento oportuno de la displasia del desarrollo de la cadera (consultar la versión vigente).",
    "American Academy of Pediatrics (AAP): Evaluation and Referral for Developmental Dysplasia of the Hip in Infants, Pediatrics, 2016.",
    "American Academy of Orthopaedic Surgeons (AAOS): guía de práctica clínica para la detección y el manejo de la DDC en menores de 6 meses (consultar la versión vigente).",
    "Método de ultrasonido de cadera infantil de Graf (clasificación ecográfica por ángulos alfa y beta).",
    "International Hip Dysplasia Institute (IHDI): clasificación radiográfica y recomendaciones de envoltura y portabebés saludables para la cadera.",
]


NOMBRES_PROPIOS = ('Graf',)


def minus(t):
    """Primera letra en minúscula, salvo que empiece con un nombre propio (p. ej. Graf)."""
    return t if t.split()[0] in NOMBRES_PROPIOS else t[0].lower() + t[1:]


def main():
    d = json.load(open(RUTA, encoding='utf-8'))
    ids = {m['id'] for m in d['modulos']}
    rnd = random.Random('ddc-ampliacion')
    agregados = 0
    for n in NUEVOS:
        if n['id'] in ids:
            continue
        corto = n['corto']
        acts = [
            {"tipo": "video", "titulo": f"Clase: {n['titulo'][0].lower() + n['titulo'][1:]}", "minutos": n['video'], "destino": ""},
            {"tipo": "lectura", "titulo": f"Resumen: {minus(corto)}", "minutos": n['lectura'], "destino": n['resumen_id']},
            {"tipo": "podcast", "titulo": f"Episodio {n['podcast_id'][1:]}: {n['podcast'][0].lower() + n['podcast'][1:]}", "minutos": n['pod'], "destino": n['podcast_id']},
            {"tipo": "flashcards", "titulo": f"Flash cards: {minus(corto)}", "minutos": 3, "destino": corto},
        ]
        mod = {"id": n['id'], "titulo": n['titulo'], "minutos": sum(a['minutos'] for a in acts), "video": "",
               "objetivos": n['objetivos'], "temas": n['temas'], "actividades": acts}
        # Módulo: después del indicado
        pos = next(i for i, m in enumerate(d['modulos']) if m['id'] == n['despues_de']) + 1
        d['modulos'].insert(pos, mod)
        # Resumen: después del resumen al que apunta la lectura del módulo anterior
        prev = d['modulos'][pos - 1]
        prev_res = next((a['destino'] for a in prev['actividades'] if a['tipo'] == 'lectura'), None)
        rpos = next((i for i, r in enumerate(d['resumen']) if r['id'] == prev_res), len(d['resumen']) - 1) + 1
        d['resumen'].insert(rpos, {"id": n['resumen_id'], "titulo": n['titulo'], "puntos": n['puntos'], "perla": n['perla']})
        # Podcast: al final, para que los episodios 1–7 conserven su número
        d['podcast'].append({"id": n['podcast_id'], "titulo": n['podcast'], "minutos": n['pod'], "audio": ""})
        for f, r in n['flash']:
            d['flashcards'].append({"tema": corto, "frente": f, "reverso": r})
        for caso, preg, ops, ok, exp in n['preguntas']:
            correcta = ops[ok]
            otras = [o for k, o in enumerate(ops) if k != ok]
            p = rnd.randrange(len(ops))
            otras.insert(p, correcta)
            d['examen']['preguntas'].append({"tema": corto, "modulo": n['id'], "caso": caso, "pregunta": preg, "opciones": otras, "correcta": p, "explicacion": exp})
        ids.add(n['id']); agregados += 1

    # Datos generales que dependen del tamaño del curso
    d['examen']['cantidad'] = 20  # el cronometrado sigue siendo de 20 preguntas, ahora sacadas de un banco más grande
    d['duracionMin'] = sum(m['minutos'] for m in d['modulos'])
    d['referencias'] = REFERENCIAS
    nm, horas = len(d['modulos']), d['duracionMin'] / 60
    for s in d['secciones']:
        if s['id'] == 'clases':
            s['titulo'] = f"Ruta de estudio ({horas:.1f} h)"
            s['intro'] = f"{nm} módulos que combinan video, lectura, infografía, podcast, flash cards y examen. Sigue el orden y marca cada actividad al terminarla: de la exploración del recién nacido a la cadera del adulto joven."
        if s['id'] == 'podcast':
            s['intro'] = f"Escucha el tema mientras te arreglas, vas en el transporte o estás en el gym. {len(d['podcast'])} episodios cortos que siguen la ruta de estudio."
        if s['id'] == 'examenes':
            s['intro'] = f"Mide lo que aprendiste. El examen muestra es gratis; el cronometrado saca 20 preguntas distintas en cada intento de un banco de {len(d['examen']['preguntas'])} y al final te da tu resultado completo por tema."
    json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(f"ddc: {agregados} módulos agregados · {nm} módulos · {d['duracionMin']} min · {len(d['flashcards'])} flash cards · {len(d['examen']['preguntas'])} preguntas · {len(d['podcast'])} episodios")


if __name__ == '__main__':
    main()
