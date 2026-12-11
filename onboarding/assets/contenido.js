/* Contenido del Onboarding Arestora.
   Cada cápsula: estado "publicada" (tiene vídeo), "produccion" o "pendiente".
   Las preguntas de cada cápsula sirven para su autoevaluación y para el test final.
   Nada de cifras sin fuente ni datos de clientes. */
window.CONTENIDO = {
  version: "2026-12-11e",
  itinerarios: {
    comun: { nombre: "Tronco común", descripcion: "Para todo el personal" },
    seleccion: { nombre: "Itinerario Selección", descripcion: "Para el equipo de selección" }
  },
  // Duración de la entrada y el cierre de marca de cada vídeo (segundos).
  // En el modo «todo seguido» se saltan entre cápsula y cápsula.
  marca: { entrada: 4.4, cierre: 6 },
  // Documentos para todo el personal. Los sube un administrador desde el Panel.
  // Carta de bienvenida de la dirección: se muestra antes de empezar (la primera vez, a las personas en acogida)
  // y queda accesible desde Inicio y desde las cápsulas indicadas. Con publicada: false no aparece en ningún sitio.
  bienvenida: {
    publicada: true,
    foto: "assets/img/juancho-bienvenida.webp",
    titulo: "Te damos la bienvenida a",
    acento: "Grupo Arestora.",
    parrafos: [
      "Me alegra mucho que, desde hoy, formes parte de este equipo.",
      "Desde 2009 ayudamos a las empresas a encontrar a las personas adecuadas y a que esas personas rindan y estén bien. Lo hacemos con método, con criterio y con trato humano, y eso solo es posible gracias a quienes trabajamos aquí. Ahora, también gracias a ti.",
      "En Arestora el cómo es tan importante como el qué. Cuando algo falla, no buscamos culpables: buscamos soluciones. Venimos del alto rendimiento, y por eso nos importan los objetivos claros, la confianza en el equipo y saber gestionar la presión.",
      "Este onboarding te lleva, paso a paso, por quiénes somos, cómo nos organizamos, qué hacemos y cómo trabajamos. Tómatelo con calma y pregunta a tu responsable todo lo que necesites: nadie empieza sabiéndolo todo.",
      "Hay una frase que vas a oír a menudo y que resume cómo entendemos el trabajo: si no mejoras, empeoras.",
      "Un abrazo, y mucha suerte en esta nueva etapa."
    ],
    firma: "Juancho Armental",
    cargo: "Director General y Técnico de Grupo Arestora",
    capsulas: ["C1", "C3"]
  },
  documentosGenerales: [
    { nombre: "Manual de Acogida", ruta: "docs/Manual-de-Acogida.pdf", tipo: "PDF", capsulas: ["C3", "C12", "C13"] },
    { nombre: "Valores de un/a Arestor", ruta: "docs/Valores-de-un-Arestor.pdf", tipo: "PDF", capsulas: ["C3"] },
    { nombre: "Protocolo de prevención del acoso (infografía)", ruta: "docs/Protocolo-acoso-infografia.pdf", tipo: "PDF", capsulas: ["C16"] },
    { nombre: "Protocolo de prevención y tratamiento del acoso", ruta: "docs/Protocolo-acoso.pdf", tipo: "PDF", capsulas: ["C16"] }
  ],
  bloques: [
    {
      id: "B1", itinerario: "comun", titulo: "De dónde venimos",
      kicker: "Bloque 1", foto: "assets/img/ARE-11.webp",
      capsulas: [
        {
          id: "C1", titulo: "Cómo funciona este onboarding", duracion: "1:07",
          estado: "publicada", video: "videos/C1.mp4", subtitulos: "videos/C1.vtt",
          resumen: [
            "El onboarding está dividido en bloques y cada bloque en cápsulas cortas de vídeo. Puedes verlas una a una o todas seguidas, y siempre retomas donde lo dejaste.",
            "Debajo de cada vídeo tienes un resumen, la infografía de la cápsula y los documentos que vas a usar en tu día a día. Al terminar cada cápsula, una autoevaluación corta te dice si te has quedado con lo importante.",
            "Al final hay un test. Se aprueba con un 80 %. Si no llegas, solo repites las cápsulas de las preguntas que has fallado. Si tampoco sale a la segunda, lo hablas con tu responsable: el objetivo es que lo entiendas, no que lo memorices."
          ],
          claves: ["Cápsulas cortas, una a una o seguidas", "Autoevaluación al final de cada cápsula", "Test final: 80 % para aprobar", "Si fallas, repites solo lo que has fallado", "Al aprobar, recibes tu certificado"],
          infografia: { tipo: "flujo" },
          documentos: [],
          preguntas: [
            { p: "¿Qué nota hace falta para aprobar el test final?", o: ["El 50 %", "El 70 %", "El 80 %", "El 100 %"], c: 2 },
            { p: "Si suspendes el test final, ¿qué tienes que repetir?", o: ["Todo el onboarding", "Solo las cápsulas de las preguntas falladas", "Solo el último bloque", "Nada, se repite el test directamente"], c: 1 },
            { p: "¿Qué pasa si no apruebas el test por segunda vez?", o: ["Se bloquea el acceso", "Empiezas de cero", "Lo hablas con tu responsable", "Apruebas igualmente"], c: 2 }
          ]
        },
        {
          id: "C2", titulo: "De dónde venimos", duracion: "1:14",
          estado: "publicada", video: "videos/C2.mp4", subtitulos: "videos/C2.vtt",
          resumen: [
            "Grupo Arestora nace del alto rendimiento deportivo. De ahí viene la idea que hoy nos define: lo que hace rendir a un equipo de élite (objetivos claros, confianza y saber gestionar la presión) funciona igual en una oficina, en una fábrica o en un equipo comercial.",
            "En 2009 nace Grupo Arestora, en Boiro, con una idea sencilla: llevar la psicología del alto rendimiento a las personas y a las organizaciones. Primero llegó la selección de personal, con un método propio, el TMS. Después vinieron la formación y la consultoría, el PAMEE contra el absentismo y Arestora Seguro® con sus sellos para proteger a los menores."
          ],
          claves: ["Origen: el alto rendimiento deportivo", "2009: nace Grupo Arestora en Boiro", "Selección con método propio: el TMS", "Formación, consultoría y PAMEE", "Arestora Seguro® y sus sellos"],
          infografia: {
            tipo: "linea",
            hitos: [
              { anio: "Antes", titulo: "El origen", texto: "La psicología del alto rendimiento en el deporte profesional." },
              { anio: "2009", titulo: "Nace Grupo Arestora", texto: "En Boiro. Llevar el alto rendimiento a las personas y a las organizaciones." },
              { anio: "", titulo: "Selección de personal", texto: "Con un método propio: el TMS." },
              { anio: "", titulo: "Formación y consultoría", texto: "Desarrollo de equipos y organización." },
              { anio: "", titulo: "PAMEE", texto: "Programa propio contra el absentismo." },
              { anio: "", titulo: "Arestora Seguro®", texto: "Protección de menores (LOPIVI): Deporte, Educa, Concello y Fitness Seguro." },
              { anio: "Hoy", titulo: "Una red", texto: "Desde Boiro, con presencia en Santiago, A Coruña, Vigo, Madrid, Valencia y Alicante." }
            ]
          },
          documentos: [],
          preguntas: [
            { p: "¿Dónde nace Grupo Arestora?", o: ["En Vigo", "En Boiro", "En Santiago", "En Madrid"], c: 1 },
            { p: "¿En qué año nace Grupo Arestora?", o: ["2002", "2009", "2015", "2020"], c: 1 },
            { p: "¿De dónde viene la idea que define a Arestora?", o: ["De la consultoría tradicional", "Del alto rendimiento deportivo", "De la tecnología", "Del sector inmobiliario"], c: 1 },
            { p: "¿Cómo se llama el método propio de selección?", o: ["PAMEE", "TMS", "LOPIVI", "CRM"], c: 1 }
          ]
        }
      ]
    },
    {
      id: "B2", itinerario: "comun", titulo: "Quiénes somos", kicker: "Bloque 2", foto: "assets/img/ARE-03.webp",
      capsulas: [
        {"id": "C3", "titulo": "Carta del director, mentalidad y valores", "duracion": "1:26", "estado": "publicada", "video": "videos/C3.mp4", "subtitulos": "videos/C3.vtt", "resumen": ["En Arestora el cómo es tan importante como el qué. Buscamos soluciones, no justificar problemas: si algo falla, la pregunta no es de quién es la culpa, sino qué hacemos para arreglarlo.", "Venimos del alto rendimiento, y se nota en tres cosas: objetivos claros, confianza en el equipo y saber gestionar la presión.", "Tenemos tres lemas: «Si no mejoras, empeoras», «Primero lo hacemos bien; después ya lo mejoraremos» y «¿Arestoras? Luego existes».", "Y catorce valores que definen a un/a Arestor: rapidez e inmediatez, cuidar los detalles, accesibilidad, ser agradecido, cercanía, cumplimiento, honestidad, pasión, resolución, preocupación, valentía, humildad, reconocerse ignorantes, y adaptabilidad y flexibilidad. Los tienes también en Documentos."], "claves": ["El cómo es tan importante como el qué", "Soluciones, no justificar problemas", "Objetivos, confianza y gestión de la presión", "Lema principal: «Si no mejoras, empeoras»", "14 valores de un/a Arestor"], "documentos": [], "preguntas": [{"p": "¿Qué buscamos cuando algo falla?", "o": ["Al culpable", "Soluciones", "Una excusa", "Que lo arregle otro"], "c": 1}, {"p": "¿Cuál es el lema principal de Grupo Arestora?", "o": ["Primero, el cliente", "Si no mejoras, empeoras", "Siempre adelante", "Juntos llegamos más lejos"], "c": 1}, {"p": "¿Cuál de estos es uno de los 14 valores de un/a Arestor?", "o": ["Competitividad interna", "Reconocerse ignorantes", "Perfeccionismo", "Jerarquía"], "c": 1}]}
      ]
    },
    {
      id: "B3", itinerario: "comun", titulo: "Organización", kicker: "Bloque 3", foto: "assets/img/ARW-13.webp",
      capsulas: [
        {"id": "C4", "titulo": "Equipo, cargos y cómo contactar", "duracion": "1:18", "estado": "publicada", "video": "videos/C4.mp4", "subtitulos": "videos/C4.vtt", "resumen": ["Grupo Arestora tiene su sede en Boiro y agrupa dos sociedades: Arestora Consultores S.L. y Arestora Formación S.L.", "La Dirección General cuenta con una Adjunta a Dirección. De ella dependen cuatro áreas: Técnica y Operaciones, Administración y Finanzas, Comercial, Desarrollo y Marketing, y RRHH (las personas del propio equipo).", "El Área Técnica coordina Igualdad, Formación, Consultoría y PAMEE, y Selección y Head Hunting; por debajo de las coordinaciones está el equipo técnico. Del Área Comercial dependen los delegados y, por debajo de ellos, los consultores homologados. Nombres y correos, en la página de Organigrama.", "Fuera de la oficina trabajamos con delegados y con consultores homologados, que no son lo mismo: los consultores homologados son colaboradores subcontratados y son nuestra imagen en los proyectos. El teléfono de cualquier delegación es siempre el de la oficina de Boiro, nunca el de un delegado."], "claves": ["Sede en Boiro", "Dos sociedades: Consultores y Formación", "Cuatro áreas bajo la Dirección General", "Delegados ≠ consultores homologados", "Teléfono de contacto: siempre el de la oficina"], "documentos": [], "preguntas": [{"p": "¿Dónde está la sede de Grupo Arestora?", "o": ["Vigo", "Boiro", "Madrid", "Santiago"], "c": 1}, {"p": "¿Qué son los consultores homologados?", "o": ["Delegados de zona", "Colaboradores subcontratados que son nuestra imagen en los proyectos", "Clientes habituales", "Personal de administración"], "c": 1}, {"p": "¿Qué teléfono se da como contacto de una delegación?", "o": ["El del delegado", "El de la oficina de Boiro", "Ninguno", "El del cliente"], "c": 1}], "infografia": {"tipo": "organigrama"}}
      ]
    },
    {
      id: "B4", itinerario: "comun", titulo: "Qué hacemos", kicker: "Bloque 4", foto: "assets/img/ARW-12.webp",
      capsulas: [
        {"id": "C5", "titulo": "Selección y head hunting", "duracion": "1:08", "estado": "publicada", "video": "videos/C5.mp4", "subtitulos": "videos/C5.vtt", "resumen": ["Selección de personal y head hunting es una de nuestras líneas principales: directivos, mandos intermedios y personal cualificado para empresas de toda España.", "Trabajamos con un método propio, el TMS (Talent Match System), y solo con «currículums calientes»: personas interesadas, disponibles y dispuestas a cambiar. El TMS busca el encaje entre persona, puesto y cultura de la empresa, y que cada candidato, también el que no resulta elegido, viva un proceso cuidado que deje en buen lugar a la empresa como empleadora. Su núcleo son tres entrevistas: conductual estructurada, de valores y convencional; se completan con habilidad mental, Big Five y pruebas específicas si el puesto lo exige.", "Al cliente le entregamos una terna con informes amplios: dónde puntuará alto cada candidato y dónde tendrá limitaciones. Quien trabaje en el área tiene, además, el itinerario de Selección (S1 a S11)."], "claves": ["Directivos, mandos y personal cualificado", "Método propio TMS (Talent Match System)", "Currículums calientes", "Evaluación completa", "Terna con informes amplios"], "documentos": [], "preguntas": [{"p": "¿Qué son los «currículums calientes»?", "o": ["Candidaturas antiguas de la base de datos", "Personas interesadas, disponibles y dispuestas a cambiar", "Candidatos recomendados por el cliente", "Currículums recibidos esta semana"], "c": 1}, {"p": "¿Cómo se llama nuestro método de selección?", "o": ["PAMEE", "TMS", "MATO", "DISC"], "c": 1}, {"p": "¿Qué entregamos al cliente?", "o": ["Un solo candidato", "Una terna con informes amplios", "Todos los currículums recibidos", "Solo los teléfonos"], "c": 1}]},
        {"id": "C6", "titulo": "PAMEE y absentismo", "duracion": "1:10", "estado": "publicada", "video": "videos/C6.mp4", "subtitulos": "videos/C6.vtt", "resumen": ["El PAMEE es el marco de trabajo de Grupo Arestora para mejorar la experiencia del empleado y reducir el absentismo. Su fondo es el bienestar y el desarrollo de habilidades de directivos y mandos; cada programa se adapta a la empresa, pero el marco es el mismo.", "Empieza con un diagnóstico y sigue con talleres grupales de habilidades, mentorías individuales, mentorías en el puesto y mejoras sistémicas con RRHH y prevención. Nuestros consultores son mentores, no coaches.", "Distinguimos dos planos: lo sistémico (cómo funciona la empresa: comunicación, organización, cargas) y la transformación (cómo funcionan los mandos). En la web hay un autodiagnóstico gratuito que suele ser la puerta de entrada."], "claves": ["Marco propio contra el absentismo", "Bienestar y habilidades de mandos", "Diagnóstico, talleres, mentorías y mejoras", "Mentores, no coaches", "Autodiagnóstico gratuito en la web"], "documentos": [], "preguntas": [{"p": "¿Qué son los consultores del PAMEE?", "o": ["Coaches", "Mentores que entrenan habilidades", "Auditores", "Comerciales"], "c": 1}, {"p": "¿Con qué empieza el PAMEE?", "o": ["Con un diagnóstico", "Con una charla a toda la plantilla", "Con una auditoría económica", "Con un test de personalidad"], "c": 0}, {"p": "¿Qué es «lo sistémico» en el PAMEE?", "o": ["Cómo funcionan los mandos", "Cómo funciona la empresa: comunicación, organización, cargas", "Los resultados económicos", "Los sistemas informáticos"], "c": 1}]},
        {"id": "C7", "titulo": "Formación", "duracion": "0:53", "estado": "publicada", "video": "videos/C7.mp4", "subtitulos": "videos/C7.vtt", "resumen": ["La formación es, junto a la selección y la consultoría, una de nuestras tres patas. Diseñamos formación a medida, sobre todo de directivos y mandos, y gestionamos la bonificación de FUNDAE, que tramitamos con terceros.", "La Escuela Arestora (grupoarestoraformacion.com) es nuestra plataforma de cursos online propios: un vídeo por lección y lecciones que se desbloquean una a una. El primer curso trata sobre absentismo.", "Para nosotros formar no es dar una charla: es entrenar habilidades hasta que cambian la forma de trabajar."], "claves": ["Formación a medida", "Bonificación FUNDAE (con terceros)", "Escuela Arestora: cursos online", "Formar es entrenar"], "documentos": [], "preguntas": [{"p": "¿Cómo gestionamos la bonificación de FUNDAE?", "o": ["No la ofrecemos", "La tramitamos con terceros", "La paga el alumno", "Solo para cursos online"], "c": 1}, {"p": "¿Qué es la Escuela Arestora?", "o": ["Una academia presencial", "Nuestra plataforma de cursos online propios", "Un máster universitario", "Un blog"], "c": 1}, {"p": "Para nosotros, formar es…", "o": ["Dar una charla", "Entrenar habilidades hasta que cambian la forma de trabajar", "Repartir manuales", "Hacer exámenes"], "c": 1}]},
        {"id": "C8", "titulo": "Arestora Seguro®", "duracion": "0:58", "estado": "publicada", "video": "videos/C8.mp4", "subtitulos": "videos/C8.vtt", "resumen": ["La LOPIVI obliga a clubes, centros y entidades a proteger a niños y adolescentes. Arestora Seguro® es nuestra plataforma paraguas para ayudarles, con un sello para cada ámbito: Deporte Seguro, EducaSeguro, ConcelloSeguro y Fitness Seguro.", "Deporte Seguro es la base y la prioridad: de él parten los demás sellos, con la misma herramienta adaptada a cada contexto.", "El nombre correcto es Arestora Seguro®, nunca «Arestora Segura»."], "claves": ["LOPIVI: protección de menores", "Plataforma paraguas con sellos", "Deporte Seguro: la base", "Nombre: Arestora Seguro®"], "documentos": [], "preguntas": [{"p": "¿Qué ley da origen a Arestora Seguro®?", "o": ["La LOPD", "La LOPIVI", "El Estatuto de los Trabajadores", "La ley de PRL"], "c": 1}, {"p": "¿Qué sello es la base de los demás?", "o": ["EducaSeguro", "Deporte Seguro", "ConcelloSeguro", "Fitness Seguro"], "c": 1}, {"p": "¿Cuál es el nombre correcto?", "o": ["Arestora Segura", "Arestora Seguro®", "Seguro Arestora", "Arestora Safe"], "c": 1}]},
        {"id": "C9", "titulo": "Back to Win", "duracion": "0:53", "estado": "publicada", "video": "videos/C9.mp4", "subtitulos": "videos/C9.vtt", "resumen": ["Back to Win es el área de psicología del deporte y del alto rendimiento de Grupo Arestora, y la fuente del método del resto de servicios. Trabaja con deportistas, entrenadores y clubes: intervención, formación y charlas.", "Tiene siete divisiones: Atletas, Coach, Executive, Corporate, Life, School y Talks.", "La Red Back to Win (red.grupoarestora.com) conecta a deportistas, familias y clubes con psicólogos del deporte colegiados. Back to Win tiene marca propia, en naranja, y su propia página en LinkedIn."], "claves": ["Psicología del deporte y alto rendimiento", "Fuente del método de Arestora", "Siete divisiones", "Red Back to Win", "Marca propia en naranja"], "documentos": [], "preguntas": [{"p": "¿Qué es Back to Win?", "o": ["Una tienda de deporte", "El área de psicología del deporte y alto rendimiento", "Un club de fútbol", "Un programa contra el absentismo"], "c": 1}, {"p": "¿Cuántas divisiones tiene Back to Win?", "o": ["3", "5", "7", "10"], "c": 2}, {"p": "¿A quién conecta la Red Back to Win?", "o": ["A empresas con candidatos", "A deportistas, familias y clubes con psicólogos del deporte", "A delegados con clientes", "A alumnos con profesores"], "c": 1}]},
        {"id": "C10", "titulo": "Innovation Lab", "duracion": "0:51", "estado": "publicada", "video": "videos/C10.mp4", "subtitulos": "videos/C10.vtt", "resumen": ["Arestora Innovation Lab es el departamento de investigación, desarrollo e innovación de Grupo Arestora. Investiga con los datos de nuestras intervenciones y encuestas: datos, no relatos.", "Publica estudios, barómetros, la pregunta del mes y el puesto del mes, con marca propia en verde azulado.", "Al equipo le toca gestionar el dato que piden los estudios y los colaboradores, así que cada registro cuenta. No decimos que somos referentes: queremos que lo digan los demás."], "claves": ["Departamento de I+D+i", "Datos, no relatos", "Estudios, barómetros, pregunta y puesto del mes", "El equipo gestiona el dato"], "documentos": [], "preguntas": [{"p": "¿Cuál es la idea que guía al Innovation Lab?", "o": ["Relatos, no datos", "Datos, no relatos", "Rapidez ante todo", "Opinión del cliente"], "c": 1}, {"p": "¿Qué papel tiene el equipo en el Lab?", "o": ["Ninguno", "Gestionar el dato que piden los estudios y colaboradores", "Diseñar los logos", "Firmar los estudios"], "c": 1}, {"p": "¿Cómo comunicamos nuestra posición en el sector?", "o": ["Decimos que somos los líderes", "Queremos que lo digan los demás", "Con anuncios", "No la comunicamos"], "c": 1}]},
        {"id": "C11", "titulo": "Maritime y Peritaje", "duracion": "0:56", "estado": "publicada", "video": "videos/C11.mp4", "subtitulos": "videos/C11.vtt", "resumen": ["Arestora Maritime Services selecciona oficiales para tripulaciones, sobre todo de atuneros, con clientes fidelizados desde hace años.", "El peritaje lo hacemos solo para empresas, nunca para trabajadores, y en colaboración con despachos de abogados: el despacho propone el peritaje a sus clientes, que son quienes pagan los honorarios. Los contactos con despachos los lleva Desarrollo de Negocio.", "Son líneas en crecimiento: si conoces armadores o despachos, coméntalo con el equipo."], "claves": ["Maritime: oficiales para tripulaciones", "Sobre todo atuneros", "Peritaje solo para empresas", "Con despachos de abogados"], "documentos": [], "preguntas": [{"p": "¿Qué hace Arestora Maritime Services?", "o": ["Transporte marítimo", "Selección de oficiales para tripulaciones", "Seguros de barcos", "Formación náutica"], "c": 1}, {"p": "¿Para quién hacemos peritajes?", "o": ["Para trabajadores", "Solo para empresas", "Para particulares", "Para la administración"], "c": 1}, {"p": "¿Con quién colaboramos en el peritaje?", "o": ["Con despachos de abogados", "Con mutuas", "Con sindicatos", "Con aseguradoras"], "c": 0}]}
      ]
    },
    {"id": "BA", "itinerario": "comun", "titulo": "Las áreas a fondo", "kicker": "Bloque 4 · A fondo", "foto": "assets/img/ARE-03.webp", "capsulas": [{"id": "A1", "titulo": "Selección y head hunting, a fondo", "duracion": "3:02", "estado": "publicada", "video": "videos/A1.mp4", "subtitulos": "videos/A1.vtt", "resumen": ["Selección acompaña a Grupo Arestora desde 2009. Trabajamos sobre todo para empresas de toda España de más de 30 M€ de facturación (industria, alimentación, logística y servicios) y buscamos directivos, mandos intermedios y perfiles de alta cualificación.", "Solo trabajamos con CVs calientes: personas interesantes para el puesto, interesadas en el proyecto y disponibles hoy. No reciclamos bases de datos antiguas, porque una candidatura se enfría con los días; por eso pedimos agilidad al cliente.", "Nuestro método propio, el TMS (Talent Match System), persigue dos cosas a la vez: el encaje entre persona, puesto y cultura, y una experiencia cuidada para cada candidato, porque cómo se le trata también es la imagen del cliente como empleador. Su núcleo son tres entrevistas complementarias: la conductual estructurada (cómo actúa la persona en situaciones reales), la de valores (si comparte la cultura de la empresa) y la convencional (experiencia, motivación y ajuste técnico). Se completan con habilidad mental general, Big Five y pruebas del puesto. En un proceso directivo dura unos 90 días: 30 de reclutamiento, 30 de evaluación y 30 de contratación. Al cliente le llega una terna con un informe completo de cada candidatura.", "En head hunting mapeamos el mercado y contactamos de forma confidencial: protegemos el nombre de la empresa y el del candidato. Damos hasta 6 meses de garantía de reposición, según la posición. El área depende de Técnica y Operaciones (Cristina Ces) y la coordina Ángela Davila; la red de consultores homologados no participa en selección."], "claves": ["Solo CVs calientes", "TMS: talento que encaja, imagen que inspira", "Tres entrevistas: conductual, de valores y convencional", "Método TMS: unos 90 días", "Terna con informe completo", "Head hunting con doble discreción", "Sin honorarios en materiales públicos"], "documentos": [], "preguntas": [{"p": "¿Qué es un CV caliente?", "o": ["Un currículum reciente de nuestra base de datos", "Una persona interesante para el puesto, interesada y disponible hoy", "Un candidato recomendado por el cliente", "Un candidato que ya trabajó con nosotros"], "c": 1}, {"p": "¿Qué recibe el cliente al final de la evaluación?", "o": ["Todos los currículos recibidos", "Un solo candidato", "Una terna con un informe completo de cada candidatura", "Una lista de 10 perfiles"], "c": 2}, {"p": "¿Qué tres entrevistas forman el núcleo del TMS?", "o": ["Telefónica, grupal y final", "Conductual estructurada, de valores y convencional", "Técnica, psicotécnica y de salida", "De valores, salarial y de referencias"], "c": 1}, {"p": "¿Qué persigue el TMS, además del encaje entre persona, puesto y cultura?", "o": ["Cubrir el puesto al menor coste", "Que la experiencia del candidato deje en buen lugar al cliente como empleador", "Presentar el mayor número posible de candidatos", "Que el cliente no tenga que entrevistar"], "c": 1}, {"p": "¿Quién participa en los procesos de selección?", "o": ["La red de consultores homologados", "Solo el equipo de selección de Arestora, de principio a fin", "Los delegados de cada zona", "El propio cliente"], "c": 1}]}, {"id": "A2", "titulo": "PAMEE, a fondo", "duracion": "2:40", "estado": "publicada", "video": "videos/A2.mp4", "subtitulos": "videos/A2.vtt", "resumen": ["PAMEE es el Programa Avanzado de Mejora de la Experiencia del Empleado. Nace para reducir el absentismo desde su causa: el bienestar de las personas y las habilidades de quienes las dirigen. Antes de una baja suele haber señales (desconexión, pequeñas ausencias, rendimiento que cae) que casi ninguna empresa sabe leer.", "Distinguimos dos planos: lo sistémico (cómo funciona la empresa: comunicación, organización del trabajo, cargas y equipos) y la transformación (cómo funcionan los mandos, incluido el trato que dan). PAMEE mide y actúa en los dos.", "Fases: talleres grupales con mandos según el diagnóstico, mentorías individuales, mentoría en el puesto cuando se puede, mejoras en la organización con RRHH y prevención, y sensibilización a la plantilla. Los consultores son mentores, no coaches. Lo trabajado queda en Empleo Seguro.", "Caso real anonimizado: una organización del sector sanitario cerró su primer año con 7 puntos menos de absentismo de los que marcaba su tendencia (fuente: informes de diagnóstico de Grupo Arestora, 2024 y 2025). Puertas de entrada: autodiagnóstico gratuito, calculadora de absentismo, diagnóstico de malestar y kit PAMEE para RRHH."], "claves": ["Reduce el absentismo desde su causa", "Plano sistémico y plano de transformación", "Consultores mentores, no coaches", "Todo a medida, sin nº de sesiones", "Casos anónimos, sin precios del programa, en verde PAMEE"], "documentos": [], "preguntas": [{"p": "¿Qué distingue el plano sistémico del de transformación?", "o": ["Nada, son lo mismo", "Lo sistémico es cómo funciona la empresa; la transformación, cómo funcionan los mandos", "Lo sistémico es la formación; la transformación, la selección", "Lo sistémico lo hace RRHH y la transformación, prevención"], "c": 1}, {"p": "¿Cómo trabajan los consultores del PAMEE?", "o": ["Como coaches", "Como mentores que entrenan habilidades hasta que se asimilan", "Como auditores", "Dando charlas a toda la plantilla"], "c": 1}, {"p": "Al hablar de PAMEE, ¿qué NO hacemos?", "o": ["Contar casos anónimos", "Usar su verde", "Dar el número de sesiones o el precio del programa", "Recomendar el autodiagnóstico"], "c": 2}]}, {"id": "A3", "titulo": "Back to Win, a fondo", "duracion": "3:12", "estado": "publicada", "video": "videos/A3.mp4", "subtitulos": "videos/A3.vtt", "resumen": ["Back to Win es el área de psicología y salud mental de Grupo Arestora. Nace dentro del deporte profesional: su dirección técnica viene del fútbol profesional y fundó el departamento de psicología deportiva del RC Celta, con más de 25 años acompañando a deportistas, entrenadores y directivos.", "Lo que funciona en el alto rendimiento (presión, confianza, cohesión, recuperación tras el error) funciona también en la empresa: Back to Win es la fuente del método con el que trabaja todo el grupo.", "Tiene siete divisiones con un mismo método: Atletas, Coach, Executive, Corporate, Life, School y Talks. Se apoya en la pirámide del rendimiento de Pep Marí y en herramientas propias como la PODA (pilares, objetivos, dedicación y ajuste).", "Los kits (deportistas, entrenadores, familias y psicólogos, con Back to Win Pro) existen porque muchos deportistas no dan el paso de ir al psicólogo al principio. La Red Back to Win reúne psicólogos del deporte colegiados y verificados, con sesiones por videollamada dentro de la plataforma; trabaja el rendimiento, no la salud mental clínica, y arranca en España. Completan el área DiarioBTW y su propia página de LinkedIn."], "claves": ["Psicología y salud mental del grupo", "Fuente del método de todo Arestora", "7 divisiones, un mismo método", "Kits para empezar y Red para seguir", "Naranja y carbón; no solo fútbol"], "documentos": [], "preguntas": [{"p": "¿Por qué existen los kits de Back to Win?", "o": ["Para sustituir al psicólogo", "Porque muchos deportistas no dan el paso de ir al psicólogo al principio", "Solo para clubes profesionales", "Porque son gratis"], "c": 1}, {"p": "¿Qué trabaja la Red Back to Win?", "o": ["Salud mental clínica", "El rendimiento deportivo, con psicólogos verificados", "Urgencias", "Selección de deportistas"], "c": 1}, {"p": "¿Cómo se comunica Back to Win?", "o": ["En azul Arestora y solo para futbolistas", "En naranja y carbón, en su propia página, para deportistas, entrenadores y clubes", "En verde, desde la página de Grupo Arestora", "Sin color propio"], "c": 1}]}, {"id": "A4", "titulo": "Innovation Lab, a fondo", "duracion": "2:41", "estado": "publicada", "video": "videos/A4.mp4", "subtitulos": "videos/A4.vtt", "resumen": ["El Arestora Innovation Lab es el departamento de I+D+i de Grupo Arestora, constituido en septiembre de 2026, con imagen propia en verde azulado. Nace para ganar prestigio técnico, optar a proyectos y subvenciones, tener contenido de valor y estar en los foros que importan. Regla: no decimos que somos referentes; que lo digan los demás.", "Funciona como un ciclo: las herramientas del grupo registran datos, con ellos hacemos preguntas, los hallazgos se contrastan con método y lo aprendido vuelve al servicio. Cuatro líneas: protección y cumplimiento; bienestar y absentismo; talento y selección; organización y futuro del trabajo (prioritaria).", "Trabajo hecho y en marcha: asistencia técnica al estudio de absentismo en Galicia de las universidades de Vigo y Santiago para la Xunta, Barómetro de mandos, el puesto del mes y el estudio «¿Dónde nace el malestar?».", "Del Lab salen Mente y Personas (portal de psicología con guías con fuentes y la serie Voces de la Red) y el Ranking Arestora de Direcciones de RRHH, con criterios objetivos y públicos, en el que Grupo Arestora no participa. Toda cifra lleva fuente, muestra y periodo."], "claves": ["I+D+i de Grupo Arestora", "«Que lo digan los demás»", "Ciclo dato → pregunta → hallazgo → servicio", "Mente y Personas y el Ranking de Direcciones de RRHH", "Cifras con fuente, muestra y periodo"], "documentos": [], "preguntas": [{"p": "¿Qué es el Arestora Innovation Lab?", "o": ["Una agencia externa", "El departamento de I+D+i de Grupo Arestora", "Un curso online", "Una red de psicólogos"], "c": 1}, {"p": "¿Qué debe llevar cada cifra que publica el Lab?", "o": ["Solo el logotipo", "Fuente, tamaño de muestra y periodo", "Un gráfico de colores", "La firma de un cliente"], "c": 1}, {"p": "En el Ranking de Direcciones de RRHH, Grupo Arestora…", "o": ["Participa como candidata", "Define los criterios, pero no participa", "Elige a dedo a los ganadores", "Cobra por aparecer"], "c": 1}]}, {"id": "A5", "titulo": "Cómo comunicamos", "duracion": "2:27", "estado": "publicada", "video": "videos/A5.mp4", "subtitulos": "videos/A5.vtt", "resumen": ["Arestora no necesita gritar para parecer importante. Todo lo que publicamos debe hacer sentir tres cosas: aquí saben lo que hacen, aquí entienden a las personas y con ellos podemos avanzar.", "La marca: una sola tipografía (Poppins), la flor del logotipo como recurso y un ritmo que alterna espacios oscuros de impacto y claros para explicar. Cada área tiene su color: azul para Grupo Arestora, verde para PAMEE, verde azulado para el Innovation Lab, naranja para Back to Win y el azul de Arestora Seguro® con un color por sello.", "El blog publica cada semana un artículo por línea de negocio, pensado para buscadores y búsquedas con IA, y lo firma el equipo técnico. LinkedIn de Grupo Arestora se centra en RRHH; Back to Win tiene su página. El Perfil de Google recoge opiniones y Actualidad cuenta charlas, colaboraciones y alianzas. Buena parte está automatizada.", "Tono de consultor que explica lo complejo con sencillez: cercano, claro y seguro, empezando por la realidad del cliente. Reglas: ninguna cifra sin fuente, sin precios de servicios, casos anónimos, sin fotos de stock ni clichés. Ante la duda, simplifica."], "claves": ["Saben, entienden, avanzamos", "Poppins, flor y ritmo claro/oscuro", "Un color por área", "Blog semanal firmado por el equipo", "Ninguna cifra sin fuente; sin precios de servicios"], "documentos": [], "preguntas": [{"p": "¿Qué color identifica a Back to Win?", "o": ["Verde", "Azul", "Naranja", "Verde azulado"], "c": 2}, {"p": "¿Quién firma las entradas del blog?", "o": ["El equipo técnico de Grupo Arestora", "Cada cliente", "Una agencia externa", "Nadie"], "c": 0}, {"p": "¿Cuál de estas es una regla que no se rompe?", "o": ["Usar fotos de banco de imágenes", "Publicar precios de los servicios", "Ninguna cifra sin fuente", "Contar casos con el nombre del cliente"], "c": 2}]}]},
    {
      id: "B5", itinerario: "comun", titulo: "Cómo trabajamos aquí", kicker: "Bloque 5", foto: "assets/img/ARE-05.webp",
      capsulas: [
        {"id": "C12", "titulo": "Condiciones de trabajo", "duracion": "0:47", "estado": "publicada", "video": "videos/C12.mp4", "subtitulos": "videos/C12.vtt", "resumen": ["Nuestro convenio de referencia es el de empresas de consultoría.", "Tienes 23 + 1 días de vacaciones, que se piden con 15 días de antelación.", "El horario es flexible, con una franja fija de 9:30 a 14:00. La jornada es de 38 h 30 min a la semana, con salida anticipada el viernes. Las dudas sobre contrato y condiciones, en Administración."], "claves": ["Convenio de consultoría", "23 + 1 días de vacaciones", "Aviso de 15 días", "Franja fija de 9:30 a 14:00", "38 h 30 min, viernes con salida anticipada"], "documentos": [], "preguntas": [{"p": "¿Con cuánta antelación se piden las vacaciones?", "o": ["2 días", "7 días", "15 días", "30 días"], "c": 2}, {"p": "¿Cuál es la franja horaria fija?", "o": ["8:00-15:00", "9:30-14:00", "10:00-13:00", "No hay franja fija"], "c": 1}, {"p": "¿Cuál es el convenio de referencia?", "o": ["Oficinas y despachos", "Empresas de consultoría", "Comercio", "Metal"], "c": 1}]},
        {"id": "C13", "titulo": "Normas del día a día", "duracion": "0:48", "estado": "publicada", "video": "videos/C13.mp4", "subtitulos": "videos/C13.vtt", "resumen": ["Las normas del día a día son sencillas y todas importan. La primera, la puntualidad: con clientes, candidatos y equipo.", "Todo se registra: la gestión de clientes y la gestión interna van en Odoo, y la jornada se ficha.", "Las ausencias se comunican siempre y las vacaciones se piden con 15 días de aviso. El detalle de cada norma está en el Manual de Acogida."], "claves": ["Puntualidad", "Odoo para clientes y gestión interna", "Fichaje de la jornada", "Ausencias siempre comunicadas", "Vacaciones con 15 días de aviso"], "documentos": [], "preguntas": [{"p": "¿Dónde se registra la gestión de clientes?", "o": ["En papel", "En Odoo", "En WhatsApp", "No se registra"], "c": 1}, {"p": "¿Qué se hace con las ausencias?", "o": ["Se comunican siempre", "Solo si duran más de un día", "Se recuperan sin avisar", "Nada"], "c": 0}, {"p": "¿Dónde está el detalle de las normas?", "o": ["En el Manual de Acogida", "En LinkedIn", "En el convenio", "En la web pública"], "c": 0}]},
        {"id": "C14", "titulo": "Herramientas y uso responsable", "duracion": "0:49", "estado": "publicada", "video": "videos/C14.mp4", "subtitulos": "videos/C14.vtt", "resumen": ["Recibes equipos informáticos, correo corporativo, móvil, acceso al sistema de gestión de candidaturas y a Odoo, nuestro ERP y CRM.", "Son herramientas de trabajo: úsalas para trabajar y cuida los equipos como si fueran tuyos.", "En redes sociales también representas a Grupo Arestora: cuida lo que publicas y la imagen de la empresa. Ante la duda, pregunta antes de improvisar."], "claves": ["Equipos, correo, móvil, gestión de candidaturas y Odoo", "Herramientas de trabajo, para trabajar", "Cuida los equipos", "Redes: también representas a la empresa"], "documentos": [], "preguntas": [{"p": "¿Qué es Odoo?", "o": ["Nuestro ERP y CRM", "Un portal de empleo", "Una red social", "Un antivirus"], "c": 0}, {"p": "En redes sociales…", "o": ["Nada de lo que publiques afecta a la empresa", "También representas a Grupo Arestora", "Está prohibido tener redes", "Debes publicar a diario"], "c": 1}, {"p": "Ante una duda sobre una herramienta…", "o": ["Improvisa", "Pregunta antes de improvisar", "No la uses nunca", "Instala otra"], "c": 1}]},
        {"id": "C15", "titulo": "Confidencialidad, datos y prevención", "duracion": "0:52", "estado": "publicada", "video": "videos/C15.mp4", "subtitulos": "videos/C15.vtt", "resumen": ["Trabajamos con datos de personas y de empresas, y protegerlos es parte de nuestro trabajo. Los documentos se guardan en el servidor de la oficina y no se saca información de ahí sin autorización.", "Si trabajas con portátil, cuídalo y protégelo: lleva información confidencial. Candidatos, clientes e informes son confidenciales y solo los ven quienes participan en cada proceso.", "Tu seguridad también cuenta: recibirás tu ficha de prevención de riesgos laborales, y nuestra mutua es Mutua Gallega."], "claves": ["Documentos en el servidor de la oficina", "No extraer información sin autorización", "Portátiles protegidos", "Todo es confidencial", "Ficha de prevención y Mutua Gallega"], "documentos": [], "preguntas": [{"p": "¿Dónde se guardan los documentos de trabajo?", "o": ["En el escritorio del portátil", "En el servidor de la oficina", "En un USB personal", "En el correo"], "c": 1}, {"p": "¿Quién puede ver los informes de candidatos?", "o": ["Cualquiera de la empresa", "Solo quienes participan en el proceso", "Los candidatos de otros procesos", "Nadie"], "c": 1}, {"p": "¿Cuál es nuestra mutua?", "o": ["Fremap", "Mutua Gallega", "Asepeyo", "MC Mutual"], "c": 1}]},
        {"id": "C16", "titulo": "Respeto y prevención del acoso", "duracion": "1:22", "estado": "publicada", "video": "videos/C16.mp4", "subtitulos": "videos/C16.vtt", "resumen": ["Trabajamos con personas, y eso empieza por cómo nos tratamos entre nosotros. Por eso tenemos un protocolo de prevención del acoso que cubre cuatro formas: el acoso sexual, el acoso por razón de sexo, el discriminatorio y el acoso moral o mobbing.", "Si lo sufres o lo ves, tienes dos vías: la interna, dentro de la empresa, y la externa (Inspección de Trabajo o juzgados). La interna empieza con una queja por escrito al correo intervencion@grupoarestora.com o ante la comisión instructora: Ángela Davila y, como suplente, María José Chouza.", "Después hay una fase informal, si la víctima lo quiere, y una formal: investigación (máximo 15 días naturales), informe de la comisión y resolución de la dirección. La denuncia es confidencial, no puede ser anónima y nunca puede generar represalias. Tienes el protocolo completo y su infografía en Documentos."], "claves": ["Cuatro formas de acoso", "Vía interna o externa", "intervencion@grupoarestora.com", "Comisión: Ángela Davila (suplente, María José Chouza)", "Confidencial, no anónima, sin represalias"], "documentos": [], "preguntas": [{"p": "¿Qué ocurre si denuncias un posible caso de acoso por la vía interna?", "o": ["La denuncia puede ser anónima y se publica", "Es confidencial, no anónima, y no puede generar represalias", "Solo se tramita si hay testigos", "Se resuelve directamente en los juzgados"], "c": 1}, {"p": "¿A qué correo se dirige una queja por acoso por la vía interna?", "o": ["admon@grupoarestora.com", "intervencion@grupoarestora.com", "seleccion@grupoarestora.com", "presupuestos@grupoarestora.com"], "c": 1}, {"p": "¿Qué vías tienes ante un posible caso de acoso?", "o": ["Solo hablarlo con tu responsable", "La interna (en la empresa) y la externa (Inspección de Trabajo o juzgados)", "Solo la vía judicial", "Publicarlo en redes"], "c": 1}]}
      ]
    },
    {
      id: "BS", itinerario: "seleccion", titulo: "Itinerario Selección", kicker: "Selección", foto: "assets/img/ARE-01.webp",
      capsulas: [
        {
          "id": "S1",
          "titulo": "Catálogo de procesos",
          "duracion": "1:37",
          "estado": "publicada",
          "video": "videos/S1.mp4",
          "subtitulos": "videos/S1.vtt",
          "resumen": [
            "En selección trabajamos con dos familias de servicio. El reclutamiento multipublicación tiene tarifa fija: publicamos la oferta en varios portales y, durante 30 días, enviamos al cliente todas las candidaturas inscritas, sin filtrar y sin garantía de reposición.",
            "El proceso de selección tiene tres niveles acumulativos. En todos nos comprometemos a presentar 2-3 perfiles aptos según el profesiograma. Básico incluye entrevista telefónica; Estándar suma entrevistas convencional y conductual e informes, con garantía de 3 meses; Premium añade informe completo, test de habilidad mental y presentación a los responsables, con garantía de 6 meses.",
            "Cada nivel se contrata con tarifa mixta (adelanto al empezar y el resto al contratar) o a éxito (solo si el cliente contrata). Conviene tener claras las condiciones: el perfil acordado no se cambia sin cerrar el proceso, los candidatos son confidenciales y, si el cliente contrata a uno de ellos en los 12 meses siguientes, se facturan nuestros honorarios. El detalle, incluidas las horas de referencia, está en la guía."
          ],
          "claves": [
            "Multipublicación: 30 días, sin filtrar, tarifa fija",
            "Básico, Estándar y Premium: 2-3 perfiles aptos",
            "Tarifa mixta o a éxito",
            "Garantía: Estándar 3 meses, Premium 6",
            "Perfil cerrado y candidatos confidenciales"
          ],
          "documentos": [
            {
              "nombre": "Tipos de procesos de selección",
              "ruta": "docs/S1-Tipos-de-procesos-de-seleccion.docx",
              "tipo": "DOCX"
            }
          ],
          "preguntas": [
            {
              "p": "¿Qué recibe el cliente en el reclutamiento multipublicación?",
              "o": [
                "2-3 perfiles aptos con informe",
                "Todas las candidaturas inscritas, sin filtrar, durante 30 días",
                "Una terna con test de habilidad mental",
                "Solo los candidatos de LinkedIn"
              ],
              "c": 1
            },
            {
              "p": "¿Qué nivel de selección incluye garantía de reposición de 6 meses?",
              "o": [
                "Básico",
                "Estándar",
                "Premium",
                "Multipublicación"
              ],
              "c": 2
            },
            {
              "p": "¿Qué ocurre si el cliente cambia el perfil acordado a mitad de proceso?",
              "o": [
                "Se adapta sin coste",
                "Se cierra el proceso y se presupuesta uno nuevo",
                "Se amplía el plazo un mes",
                "Se cambia de técnico"
              ],
              "c": 1
            }
          ]
        },
        {
          "id": "S2",
          "titulo": "El mapa del proceso: 10 fases",
          "duracion": "1:23",
          "estado": "publicada",
          "video": "videos/S2.mp4",
          "subtitulos": "videos/S2.vtt",
          "resumen": [
            "Cada proceso de selección recorre diez fases, y algunas marcan un hito de avance. Saber en qué fase está un proceso te dice qué toca hacer y qué falta para cerrarlo.",
            "Las tres primeras (perfil, publicación y prospección) llevan al 25 %. La criba con filtro telefónico, la entrevista y los informes de aptos llevan al 50 %, y el feedback al cliente, al 75 %. Con las entrevistas finales con el cliente se llega al 90 %.",
            "El 100 % llega con la firma de condiciones, el cierre y la comunicación a los descartados. Después sigue el seguimiento de la incorporación: acogida, integración a los 3 meses y consolidación a los 6."
          ],
          "claves": [
            "10 fases por proceso",
            "25 %: perfil, publicación y prospección",
            "50 %: entrevista e informes de aptos",
            "75 %: feedback al cliente · 90 %: entrevistas finales",
            "100 %: cierre, y seguimiento a 3 y 6 meses"
          ],
          "documentos": [
            {
              "nombre": "Mapa de fases del proceso",
              "ruta": "docs/S2-Mapa-de-fases-del-proceso.png",
              "tipo": "PNG"
            }
          ],
          "preguntas": [
            {
              "p": "¿Qué hito se alcanza al entregar los informes de las personas aptas?",
              "o": [
                "25 %",
                "50 %",
                "75 %",
                "90 %"
              ],
              "c": 1
            },
            {
              "p": "¿Cuándo se llega al 90 %?",
              "o": [
                "Al publicar la oferta",
                "Con el feedback al cliente",
                "Con las entrevistas finales con el cliente",
                "Con la firma de condiciones"
              ],
              "c": 2
            },
            {
              "p": "¿Qué pasa después del cierre del proceso?",
              "o": [
                "Nada, el proceso termina",
                "Seguimiento de la incorporación a los 3 y 6 meses",
                "Se publica otra oferta",
                "Se envían las facturas a los candidatos"
              ],
              "c": 1
            }
          ],
          "infografia": {
            "tipo": "linea",
            "hitos": [
              {
                "anio": "1",
                "titulo": "Perfil, puesto y condiciones",
                "texto": "Con el cliente."
              },
              {
                "anio": "2",
                "titulo": "Redacción y publicación",
                "texto": "La oferta en portales."
              },
              {
                "anio": "3 · 25 %",
                "titulo": "Prospección y reclutamiento",
                "texto": "Búsqueda directa de candidaturas."
              },
              {
                "anio": "4",
                "titulo": "Criba y filtro telefónico",
                "texto": "Interesantes, dudosos y descartados."
              },
              {
                "anio": "5 · 50 %",
                "titulo": "Entrevista e informes de aptos",
                "texto": "Entrevista Arestora."
              },
              {
                "anio": "6 · 75 %",
                "titulo": "Feedback al cliente",
                "texto": "Y definición de candidatos a entrevistar."
              },
              {
                "anio": "7",
                "titulo": "Entrevistas con el cliente",
                "texto": "Feedback y definición de finalistas."
              },
              {
                "anio": "8 · 90 %",
                "titulo": "Entrevistas finales",
                "texto": "Decisión de contratación del cliente."
              },
              {
                "anio": "9",
                "titulo": "Negociación y firma de condiciones",
                "texto": "Informe de firma de condiciones."
              },
              {
                "anio": "10 · 100 %",
                "titulo": "Cierre y seguimiento",
                "texto": "Descartados, acogida, 3 y 6 meses."
              }
            ]
          }
        },
        {
          "id": "S3",
          "titulo": "Herramientas en cada fase",
          "duracion": "1:23",
          "estado": "publicada",
          "video": "videos/S3.mp4",
          "subtitulos": "videos/S3.vtt",
          "resumen": [
            "El equipo de selección trabaja con seis herramientas. El Excel de procesos es el registro de todos los procesos (cliente, puesto, tipo, fechas, horas, incorporaciones, paralizaciones y cancelaciones). En Odoo se abre el proyecto, se imputan las horas por fase y se registra el cierre.",
            "Viterbit es el sistema de gestión de candidaturas: desde ahí se publican las ofertas en sus portales gratuitos, se centralizan y criban las candidaturas, se mueve a cada persona por las fases, se convocan entrevistas y se dejan notas y evaluaciones para todo el equipo. Además publicamos en InfoJobs, el portal con más volumen, y en LinkedIn, sobre todo para la búsqueda directa.",
            "Para comunicarnos usamos Microsoft Teams (chat del equipo y videollamadas con clientes) y Google Meet para las entrevistas con candidatos, que Viterbit convoca con fecha, hora y enlace."
          ],
          "claves": [
            "Excel de procesos: registro de todo",
            "Odoo: proyecto, horas y cierre",
            "Viterbit: ofertas, candidaturas y fases",
            "InfoJobs y LinkedIn para difundir y buscar",
            "Teams con clientes · Meet con candidatos"
          ],
          "documentos": [
            {
              "nombre": "Herramientas del equipo de selección",
              "ruta": "docs/S3-Herramientas-del-equipo-de-seleccion.docx",
              "tipo": "DOCX"
            }
          ],
          "preguntas": [
            {
              "p": "¿Dónde se centralizan y criban las candidaturas?",
              "o": [
                "En Odoo",
                "En Viterbit",
                "En el Excel de procesos",
                "En Teams"
              ],
              "c": 1
            },
            {
              "p": "¿Para qué usamos Google Meet?",
              "o": [
                "Chat interno del equipo",
                "Videollamadas con clientes",
                "Entrevistas con candidatos",
                "Facturación"
              ],
              "c": 2
            },
            {
              "p": "¿Dónde se imputan las horas de cada fase del proceso?",
              "o": [
                "En Odoo",
                "En LinkedIn",
                "En InfoJobs",
                "En Google Meet"
              ],
              "c": 0
            }
          ]
        },
        {
          "id": "S4",
          "titulo": "Expediente y profesiograma",
          "duracion": "1:24",
          "estado": "publicada",
          "video": "videos/S4.mp4",
          "subtitulos": "videos/S4.vtt",
          "resumen": [
            "Cada proceso tiene su expediente: un Excel creado desde la plantilla que se nombra COD.PROCESO-EXPEDIENTE_EMPRESA_Puesto y se completa hasta el cierre, para que cualquiera del equipo pueda retomarlo.",
            "Tiene tres pestañas: profesiograma, prospección en LinkedIn y prospección en Viterbit o InfoJobs. El profesiograma es la más importante, porque define qué es una persona apta: hasta cinco requisitos indispensables, funciones, requisitos valorables, características personales, condiciones contractuales e información para la prospección (confidencialidad, empresas donde no buscar).",
            "Se rellena con el cliente en la reunión inicial y conviene que dé su conformidad. Junto a él están las preguntas de filtro que se comprueban en el primer contacto: experiencia, formación, residencia, carné, incorporación, salario, horario y motivación."
          ],
          "claves": [
            "Nombre: COD.PROCESO-EXPEDIENTE_EMPRESA_Puesto",
            "Tres pestañas, la clave es el profesiograma",
            "Hasta 5 requisitos indispensables",
            "Conformidad del cliente en la reunión inicial",
            "Preguntas de filtro para el primer contacto"
          ],
          "documentos": [
            {
              "nombre": "Expediente de cada proceso (guía)",
              "ruta": "docs/S4-Expediente-de-cada-proceso.docx",
              "tipo": "DOCX"
            },
            {
              "nombre": "Profesiograma (plantilla)",
              "ruta": "docs/S4-Profesiograma-plantilla.docx",
              "tipo": "DOCX"
            }
          ],
          "preguntas": [
            {
              "p": "¿Qué define el profesiograma?",
              "o": [
                "El precio del proceso",
                "Qué es una persona apta para el puesto",
                "El calendario de entrevistas",
                "La factura final"
              ],
              "c": 1
            },
            {
              "p": "¿Cuántos requisitos indispensables recoge como máximo?",
              "o": [
                "2",
                "5",
                "10",
                "Sin límite"
              ],
              "c": 1
            },
            {
              "p": "¿Cuándo se rellena el profesiograma?",
              "o": [
                "Al cerrar el proceso",
                "En la reunión inicial con el cliente",
                "Tras la primera entrevista",
                "Cuando lo pide el candidato"
              ],
              "c": 1
            }
          ]
        },
        {
          "id": "S5",
          "titulo": "Reclutamiento y LinkedIn",
          "duracion": "1:20",
          "estado": "publicada",
          "video": "videos/S5.mp4",
          "subtitulos": "videos/S5.vtt",
          "resumen": [
            "Reclutar es atraer candidaturas: publicamos en portales y, además, buscamos directamente en LinkedIn, porque los buenos profesionales normalmente ya están trabajando. Al publicar, define bien las preguntas eliminatorias (salario, residencia o cambio, carné, un programa concreto, incorporación): ahorran horas de criba.",
            "En LinkedIn Recruiter cada búsqueda es un proyecto. Filtra por localización, puesto, palabras clave, sector y empresas de interés, empieza acotado y amplía si te quedas sin perfiles. Contacta desde el perfil público con un mensaje corto (puesto, enlace a la oferta en trabajo.grupoarestora.com y cómo contactar) y reserva los InMail, que son limitados.",
            "Registra cada contacto con su estado (contactado, propuesta enviada, interesado, no interesado, descartado) y las búsquedas hechas, para que nadie repita trabajo. Nota: en la guía descargable aún aparecen Skype y vacantes.grupoarestora.com; hoy usamos Google Meet y trabajo.grupoarestora.com."
          ],
          "claves": [
            "Los buenos ya están trabajando: búsqueda directa",
            "Preguntas eliminatorias bien definidas",
            "Recruiter: un proyecto por búsqueda",
            "Mensaje corto desde el perfil público",
            "Registrar estados y búsquedas"
          ],
          "documentos": [
            {
              "nombre": "Prospección en LinkedIn",
              "ruta": "docs/S5-Prospeccion-LinkedIn.pdf",
              "tipo": "PDF"
            }
          ],
          "preguntas": [
            {
              "p": "¿Por qué buscamos directamente en LinkedIn?",
              "o": [
                "Porque es gratis",
                "Porque los buenos profesionales normalmente ya están trabajando",
                "Porque el cliente lo exige siempre",
                "Porque no hay portales de empleo"
              ],
              "c": 1
            },
            {
              "p": "¿Cómo conviene contactar con los candidatos?",
              "o": [
                "Siempre por InMail",
                "Desde el perfil público, con un mensaje corto",
                "Por teléfono sin aviso",
                "Por correo postal"
              ],
              "c": 1
            },
            {
              "p": "¿Qué son las preguntas eliminatorias?",
              "o": [
                "Preguntas de la entrevista final",
                "Preguntas de la oferta que permiten cribar rápido",
                "Preguntas del test de personalidad",
                "Preguntas que hace el cliente al final"
              ],
              "c": 1
            }
          ]
        },
        {
          "id": "S6",
          "titulo": "Criba curricular",
          "duracion": "1:23",
          "estado": "publicada",
          "video": "videos/S6.mp4",
          "subtitulos": "videos/S6.vtt",
          "resumen": [
            "La criba decide quién pasa a entrevista. Ante cada currículum hay dos preguntas: ¿sabrá hacer el trabajo? (formación, experiencia, requisitos) y ¿lo aceptará y se quedará? (residencia, nivel de los puestos anteriores, historial de permanencia).",
            "Primero, un vistazo rápido a los puntos clave para clasificar en tres grupos: interesantes (en proceso), dudosos (reserva) y descartados. Después, una segunda lectura de los interesantes para elegir entre 5 y 10 candidaturas para entrevista.",
            "Fíjate en las fechas, los huecos entre empleos y los cambios frecuentes. Un perfil muy por encima del puesto es un riesgo de salida. Y vigila los sesgos: simpatías, cosas en común o la foto no cuentan; cuentan los requisitos del puesto."
          ],
          "claves": [
            "¿Sabrá hacerlo? ¿Lo aceptará y se quedará?",
            "Interesantes, dudosos y descartados",
            "Entre 5 y 10 a entrevista",
            "Sobrecualificado = riesgo de salida",
            "Sin sesgos: cuentan los requisitos"
          ],
          "documentos": [
            {
              "nombre": "Check-list de cribas",
              "ruta": "docs/S6-Check-list-de-cribas.pdf",
              "tipo": "PDF"
            }
          ],
          "preguntas": [
            {
              "p": "¿Cuántas candidaturas se suelen elegir para entrevista?",
              "o": [
                "1-2",
                "Entre 5 y 10",
                "Más de 20",
                "Todas las inscritas"
              ],
              "c": 1
            },
            {
              "p": "¿En qué tres grupos se clasifican los currículums?",
              "o": [
                "Buenos, malos y regulares",
                "Interesantes, dudosos y descartados",
                "Junior, senior y directivo",
                "Locales, nacionales e internacionales"
              ],
              "c": 1
            },
            {
              "p": "¿Por qué un perfil muy por encima del puesto es un riesgo?",
              "o": [
                "Porque cobra menos",
                "Porque puede irse en cuanto le salga algo mejor",
                "Porque no sabe hacer el trabajo",
                "Porque no tiene experiencia"
              ],
              "c": 1
            }
          ]
        },
        {
          "id": "S7",
          "titulo": "Filtro telefónico",
          "duracion": "1:14",
          "estado": "publicada",
          "video": "videos/S7.mp4",
          "subtitulos": "videos/S7.vtt",
          "resumen": [
            "Antes de entrevistar hacemos una llamada breve, de 10 a 15 minutos, para confirmar que la persona cumple lo imprescindible.",
            "El guion: presentar la oferta y preguntar si le interesa; situación actual y motivación para el cambio; experiencia; otros requisitos (idiomas, programas); residencia y posibilidad de cambio; carné y vehículo; expectativa salarial. En puestos comerciales se añade experiencia en el sector, cartera de clientes, visitas y puerta fría, otras representaciones y disposición a contrato mercantil.",
            "Si la llamada va antes de una entrevista, confirma solo lo que te haría descartar. El guion completo es para procesos de reclutamiento sin entrevista. Las respuestas se anotan en Viterbit, en las evaluaciones del candidato."
          ],
          "claves": [
            "10-15 minutos",
            "Solo lo imprescindible antes de una entrevista",
            "Guion comercial: cartera, sector, contrato mercantil",
            "Guion completo en reclutamiento sin entrevista",
            "Todo anotado en Viterbit"
          ],
          "documentos": [
            {
              "nombre": "Guion de preguntas filtro",
              "ruta": "docs/S7-Guion-preguntas-filtro.pdf",
              "tipo": "PDF"
            }
          ],
          "preguntas": [
            {
              "p": "¿Cuánto dura aproximadamente el filtro telefónico?",
              "o": [
                "2-3 minutos",
                "10-15 minutos",
                "45 minutos",
                "1 hora"
              ],
              "c": 1
            },
            {
              "p": "Si la llamada va antes de una entrevista, ¿qué confirmas?",
              "o": [
                "Todo el guion completo",
                "Solo lo que te haría descartar a alguien",
                "Solo el salario",
                "Nada, se pasa directamente a entrevista"
              ],
              "c": 1
            },
            {
              "p": "¿Dónde se anotan las respuestas?",
              "o": [
                "En un papel",
                "En Viterbit, en las evaluaciones del candidato",
                "En LinkedIn",
                "No se anotan"
              ],
              "c": 1
            }
          ]
        },
        {
          "id": "S8",
          "titulo": "Entrevista convencional y conductual",
          "duracion": "1:19",
          "estado": "publicada",
          "video": "videos/S8.mp4",
          "subtitulos": "videos/S8.vtt",
          "resumen": [
            "La entrevista responde a tres preguntas: ¿va a rendir? (tareas, conocimientos, motivación), ¿va a chocar? (trato, aceptación de órdenes, valores) y ¿se va a ir? (residencia, expectativas, trayectoria).",
            "En la entrevista convencional repasas formación y experiencia: puesto, tareas, duración y motivo de cada salida; ojo con muchos cambios de poca duración. En la conductual pides situaciones reales y recientes, en primera persona, con su situación, su conducta y su resultado.",
            "Así se evalúan dimensiones como responsabilidad, trato comedido, iniciativa o solución de problemas, en una escala del 1 al 5. No valores positivamente a quien dice que nunca ha tenido un roce. Una persona apta debería tener mayoría de síes en la plantilla de valoración."
          ],
          "claves": [
            "¿Va a rendir? ¿Va a chocar? ¿Se va a ir?",
            "Convencional: puesto, tareas, duración, motivo",
            "Conductual: situación, conducta, resultado",
            "Escala del 1 al 5 por dimensión",
            "Apto: mayoría de síes"
          ],
          "documentos": [
            {
              "nombre": "Formación en selección de personal",
              "ruta": "docs/Formacion-Seleccion-de-personal.pdf",
              "tipo": "PDF"
            }
          ],
          "preguntas": [
            {
              "p": "En la entrevista conductual, ¿qué tres elementos buscas?",
              "o": [
                "Nombre, edad y residencia",
                "Situación, conducta y resultado",
                "Salario, horario y contrato",
                "Opinión, creencia y actitud"
              ],
              "c": 1
            },
            {
              "p": "¿Cómo valoras a quien dice que nunca ha tenido un roce con nadie?",
              "o": [
                "Muy positivamente",
                "No se valora positivamente",
                "Es motivo de apto directo",
                "No importa"
              ],
              "c": 1
            },
            {
              "p": "¿Qué tres preguntas responde la entrevista?",
              "o": [
                "¿Cuánto cobra?, ¿dónde vive?, ¿qué edad tiene?",
                "¿Va a rendir?, ¿va a chocar?, ¿se va a ir?",
                "¿Le gusta el puesto?, ¿tiene coche?, ¿habla inglés?",
                "¿Quién le recomienda?, ¿qué estudió?, ¿cuándo empieza?"
              ],
              "c": 1
            }
          ]
        },
        {
          "id": "S9",
          "titulo": "Pruebas complementarias y referencias",
          "duracion": "1:07",
          "estado": "publicada",
          "video": "videos/S9.mp4",
          "subtitulos": "videos/S9.vtt",
          "resumen": [
            "Cuando la entrevista no basta añadimos pruebas complementarias; en el nivel Premium siempre hay un test de habilidad mental. Hay tres tipos: tests de personalidad (16PF, Big Five, DISC), pruebas psicotécnicas (razonamiento numérico, verbal, lógico, factor G) y dinámicas de grupo, como un role playing.",
            "En una dinámica no importa quién gana el debate: se observa cómo argumenta cada persona, si escucha, si encuentra soluciones y compromisos y cómo trabaja en equipo.",
            "Las referencias se piden antes de contratar a los finalistas, siempre a empleadores anteriores y nunca al actual, solo a quien la propia persona haya indicado y con su consentimiento, como exige la normativa de protección de datos."
          ],
          "claves": [
            "Premium: test de habilidad mental",
            "Personalidad, psicotécnicas y dinámicas",
            "En dinámicas: argumentar, escuchar, acordar",
            "Referencias: empleadores anteriores, nunca el actual",
            "Siempre con consentimiento"
          ],
          "documentos": [],
          "preguntas": [
            {
              "p": "¿A quién se piden las referencias?",
              "o": [
                "A la empresa actual",
                "A empleadores anteriores indicados por la persona, con su consentimiento",
                "A cualquier empresa del sector",
                "A sus amigos"
              ],
              "c": 1
            },
            {
              "p": "¿Qué nivel incluye siempre un test de habilidad mental?",
              "o": [
                "Multipublicación",
                "Básico",
                "Estándar",
                "Premium"
              ],
              "c": 3
            },
            {
              "p": "En una dinámica de grupo, ¿qué se observa?",
              "o": [
                "Quién gana el debate",
                "Cómo argumenta, escucha, busca soluciones y trabaja en equipo",
                "Quién habla más alto",
                "Quién termina antes"
              ],
              "c": 1
            }
          ]
        },
        {
          "id": "S10",
          "titulo": "Informe de valoración",
          "duracion": "1:10",
          "estado": "publicada",
          "video": "videos/S10.mp4",
          "subtitulos": "videos/S10.vtt",
          "resumen": [
            "El informe de valoración es lo que el cliente lee de cada candidatura apta, y es confidencial: solo lo ven las personas que participan en el proceso.",
            "Tiene cuatro partes: datos personales y valoración (apto o apto con reservas); experiencia relacionada con duración y motivo de cada salida; competencias evaluadas en la entrevista, puntuadas de 1 (nunca) a 5 (siempre); y cumplimiento de los requisitos de la oferta.",
            "Antes de enviarlo se borra lo interno: código del proceso, datos de la convocatoria y notas de entrevista. Si alguien es apto con reservas, se explica en una o dos frases en observaciones. Las preguntas de valores se hacen en la entrevista pero no van en el informe."
          ],
          "claves": [
            "Confidencial",
            "Cuatro partes",
            "Competencias de 1 (nunca) a 5 (siempre)",
            "Se borra lo interno antes de enviar",
            "Apto con reservas: 1-2 frases"
          ],
          "documentos": [
            {
              "nombre": "Plantilla de informe de valoración",
              "ruta": "docs/S10-Plantilla-informe-de-valoracion.pdf",
              "tipo": "PDF"
            }
          ],
          "preguntas": [
            {
              "p": "¿Qué significa un 5 en la escala de competencias?",
              "o": [
                "Nunca",
                "A veces",
                "Casi siempre",
                "Siempre"
              ],
              "c": 3
            },
            {
              "p": "¿Qué se elimina antes de enviar el informe al cliente?",
              "o": [
                "La valoración",
                "El código del proceso, la convocatoria y las notas internas",
                "Los requisitos de la oferta",
                "La experiencia laboral"
              ],
              "c": 1
            },
            {
              "p": "¿Cómo se explica un «apto con reservas»?",
              "o": [
                "Con una página entera",
                "En una o dos frases en observaciones",
                "No se explica",
                "Por teléfono al candidato"
              ],
              "c": 1
            }
          ]
        },
        {
          "id": "S11",
          "titulo": "Cierre y seguimiento",
          "duracion": "1:03",
          "estado": "publicada",
          "video": "videos/S11.mp4",
          "subtitulos": "videos/S11.vtt",
          "resumen": [
            "Tras las entrevistas finales, el cliente decide. Negociamos con la persona elegida, le presentamos las condiciones y, cuando acepta, se hace el informe de firma de condiciones y se cierra el proceso. Se comunica a todos los descartados: nadie se queda sin respuesta.",
            "El cierre se registra con fecha, persona incorporada y salario en el Excel de procesos y en Odoo, porque de ahí sale la facturación.",
            "Después empieza el seguimiento: acogida con la persona y con el cliente, integración a los 3 meses y consolidación a los 6. Es lo que hace que el cliente vuelva a contar con nosotros."
          ],
          "claves": [
            "Decisión, negociación y firma de condiciones",
            "Comunicación a todos los descartados",
            "Cierre en Excel de procesos y Odoo",
            "Seguimiento: acogida, 3 y 6 meses"
          ],
          "documentos": [],
          "preguntas": [
            {
              "p": "¿Qué se hace con los candidatos descartados al cerrar?",
              "o": [
                "Nada",
                "Se les comunica: nadie se queda sin respuesta",
                "Se borran de Viterbit",
                "Se les envía al cliente"
              ],
              "c": 1
            },
            {
              "p": "¿Cuándo se hacen los seguimientos de la incorporación?",
              "o": [
                "A la semana y al mes",
                "A los 3 y a los 6 meses",
                "Al año",
                "No se hace seguimiento"
              ],
              "c": 1
            },
            {
              "p": "¿Dónde se registra el cierre del proceso?",
              "o": [
                "Solo en LinkedIn",
                "En el Excel de procesos y en Odoo",
                "En InfoJobs",
                "En Google Meet"
              ],
              "c": 1
            }
          ],
          "infografia": {
            "tipo": "linea",
            "hitos": [
              {
                "anio": "Decisión",
                "titulo": "El cliente elige",
                "texto": "Tras las entrevistas finales."
              },
              {
                "anio": "Firma",
                "titulo": "Condiciones aceptadas",
                "texto": "Informe de firma de condiciones."
              },
              {
                "anio": "Cierre",
                "titulo": "Descartados y registro",
                "texto": "Excel de procesos y Odoo."
              },
              {
                "anio": "3 meses",
                "titulo": "Integración",
                "texto": "Seguimiento con persona y cliente."
              },
              {
                "anio": "6 meses",
                "titulo": "Consolidación",
                "texto": "Seguimiento final."
              }
            ]
          }
        }
      ]
    }
  ],
  // Organigrama vigente (validado por la Dirección General el 11/12/2026).
  organigrama: {
    direccion: { titulo: "Dirección General", nombre: "Juancho Armental" },
    adjunta: { titulo: "Adjunta a Dirección", nombre: "María J. Chouza", correo: "admon@grupoarestora.com" },
    areas: [
      { titulo: "Área Técnica y Operaciones", rol: "Responsable", nombre: "Cristina Ces", correo: "cristina@grupoarestora.com",
        coordinaciones: [
          { titulo: "Igualdad", coord: [{ nombre: "María Varela", correo: "m.varela@grupoarestora.com" }] },
          { titulo: "Formación", coord: [{ nombre: "María Varela", correo: "m.varela@grupoarestora.com" }] },
          { titulo: "Consultoría y PAMEE", coord: [{ nombre: "María Varela", correo: "m.varela@grupoarestora.com" }, { nombre: "Ángela Davila", correo: "angela@grupoarestora.com" }] },
          { titulo: "Selección y Head Hunting", coord: [{ nombre: "Ángela Davila", correo: "angela@grupoarestora.com" }] }
        ],
        tecnicos: [
          { nombre: "María Pardal", correo: "m.pardal@grupoarestora.com" },
          { nombre: "Natán Mulero", correo: "natan@grupoarestora.com" }
        ] },
      { titulo: "Área de Administración y Finanzas", rol: "Responsable", nombre: "María J. Chouza", correo: "admon@grupoarestora.com" },
      { titulo: "Área Comercial, Desarrollo y Marketing", rol: "Responsable", nombre: "Mayka Ares", correo: "mayka@grupoarestora.com",
        cadena: [
          { titulo: "Delegados Arestora", texto: "Red de delegados por zona" },
          { titulo: "Consultores homologados", texto: "Colaboradores subcontratados" }
        ] },
      { titulo: "Área de RRHH", rol: "Responsable", nombre: "Ángela Davila", correo: "angela@grupoarestora.com", nota: "Personas del equipo de Arestora" }
    ],
    red: [
      { titulo: "Delegados", texto: "Dependen del Área Comercial, Desarrollo y Marketing. Les llegan las comunicaciones a través de María Varela, Cristina Ces y Ángela Davila." },
      { titulo: "Consultores homologados", texto: "Están por debajo de los delegados. No son delegados: son colaboradores subcontratados y son nuestra imagen en los proyectos." }
    ]
  }
};
