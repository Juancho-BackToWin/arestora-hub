/* Contenido del Onboarding Arestora.
   Cada cápsula: estado "publicada" (tiene vídeo), "produccion" o "pendiente".
   Las preguntas de cada cápsula sirven para su autoevaluación y para el test final.
   Nada de cifras sin fuente ni datos de clientes. */
window.CONTENIDO = {
  version: "2026-12-11",
  itinerarios: {
    comun: { nombre: "Tronco común", descripcion: "Para todo el personal" },
    seleccion: { nombre: "Itinerario Selección", descripcion: "Para el equipo de selección" }
  },
  // Duración de la entrada y el cierre de marca de cada vídeo (segundos).
  // En el modo «todo seguido» se saltan entre cápsula y cápsula.
  marca: { entrada: 4.4, cierre: 6 },
  bloques: [
    {
      id: "B1", itinerario: "comun", titulo: "De dónde venimos",
      kicker: "Bloque 1", foto: "assets/img/ARE-11.webp",
      capsulas: [
        {
          id: "C1", titulo: "Cómo funciona este onboarding", duracion: "≈ 1 min",
          estado: "produccion", video: "videos/C1.mp4",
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
          id: "C2", titulo: "De dónde venimos", duracion: "2:16",
          estado: "publicada", video: "videos/C2.mp4", subtitulos: "videos/C2.vtt",
          resumen: [
            "Antes de Arestora hubo un futbolista y un psicólogo deportivo. Juancho Armental jugó en el Compostela, el Pontevedra, el Bragança y el Arosa, y después fundó el departamento de psicología del Real Club Celta de Vigo.",
            "Allí comprobó algo que hoy nos define: lo que hace rendir a un equipo de élite (objetivos claros, confianza y saber gestionar la presión) funciona igual en una oficina, en una fábrica o en un equipo comercial.",
            "En 2009 nace Grupo Arestora, en Boiro, con una idea sencilla: llevar la psicología del alto rendimiento a las personas y a las organizaciones. Primero llegó la selección de personal, con un método propio, el TMS. Después vinieron la formación y la consultoría, el PAMEE contra el absentismo y Arestora Seguro® con sus sellos para proteger a los menores."
          ],
          claves: ["Origen: el alto rendimiento deportivo", "2009: nace Grupo Arestora en Boiro", "Selección con método propio: el TMS", "Formación, consultoría y PAMEE", "Arestora Seguro® y sus sellos"],
          infografia: {
            tipo: "linea",
            hitos: [
              { anio: "Antes", titulo: "El vestuario", texto: "Futbolista profesional y psicólogo deportivo; departamento de psicología del RC Celta." },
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
        { id: "C3", titulo: "Carta del director, mentalidad y valores", duracion: "≈ 5 min", estado: "pendiente" }
      ]
    },
    {
      id: "B3", itinerario: "comun", titulo: "Organización", kicker: "Bloque 3", foto: "assets/img/ARW-13.webp",
      capsulas: [
        { id: "C4", titulo: "Equipo, cargos y cómo contactar", duracion: "≈ 5 min", estado: "pendiente", infografia: { tipo: "organigrama" } }
      ]
    },
    {
      id: "B4", itinerario: "comun", titulo: "Qué hacemos", kicker: "Bloque 4", foto: "assets/img/ARW-12.webp",
      capsulas: [
        { id: "C5", titulo: "Selección y head hunting", duracion: "≈ 4 min", estado: "pendiente" },
        { id: "C6", titulo: "PAMEE y absentismo", duracion: "≈ 4 min", estado: "pendiente" },
        { id: "C7", titulo: "Formación", duracion: "≈ 4 min", estado: "pendiente" },
        { id: "C8", titulo: "Arestora Seguro®", duracion: "≈ 4 min", estado: "pendiente" },
        { id: "C9", titulo: "Back to Win", duracion: "≈ 4 min", estado: "pendiente" },
        { id: "C10", titulo: "Innovation Lab", duracion: "≈ 3 min", estado: "pendiente" },
        { id: "C11", titulo: "Maritime y Peritaje", duracion: "≈ 4 min", estado: "pendiente" }
      ]
    },
    {
      id: "B5", itinerario: "comun", titulo: "Cómo trabajamos aquí", kicker: "Bloque 5", foto: "assets/img/ARE-05.webp",
      capsulas: [
        { id: "C12", titulo: "Condiciones de trabajo", duracion: "≈ 4 min", estado: "pendiente" },
        { id: "C13", titulo: "Normas del día a día", duracion: "≈ 5 min", estado: "pendiente" },
        { id: "C14", titulo: "Herramientas y uso responsable", duracion: "≈ 5 min", estado: "pendiente" },
        { id: "C15", titulo: "Confidencialidad, datos y prevención", duracion: "≈ 5 min", estado: "pendiente" }
      ]
    },
    {
      id: "BS", itinerario: "seleccion", titulo: "Itinerario Selección", kicker: "Selección", foto: "assets/img/ARE-01.webp",
      capsulas: [
        { id: "S1", titulo: "Catálogo de procesos", duracion: "≈ 4 min", estado: "pendiente" },
        { id: "S2", titulo: "El mapa del proceso: 10 fases", duracion: "≈ 5 min", estado: "pendiente" },
        { id: "S3", titulo: "Herramientas en cada fase", duracion: "≈ 4 min", estado: "pendiente" },
        { id: "S4", titulo: "Expediente y profesiograma", duracion: "≈ 4 min", estado: "pendiente" },
        { id: "S5", titulo: "Reclutamiento y LinkedIn", duracion: "≈ 5 min", estado: "pendiente" },
        { id: "S6", titulo: "Criba curricular", duracion: "≈ 5 min", estado: "pendiente" },
        { id: "S7", titulo: "Filtro telefónico", duracion: "≈ 4 min", estado: "pendiente" },
        { id: "S8", titulo: "Entrevista convencional y conductual", duracion: "≈ 6 min", estado: "pendiente" },
        { id: "S9", titulo: "Pruebas complementarias y referencias", duracion: "≈ 4 min", estado: "pendiente" },
        { id: "S10", titulo: "Informe de valoración", duracion: "≈ 5 min", estado: "pendiente" },
        { id: "S11", titulo: "Cierre y seguimiento", duracion: "≈ 4 min", estado: "pendiente" }
      ]
    }
  ],
  // Organigrama con los cargos vigentes. Las dependencias están pendientes de validar por Juancho.
  organigrama: {
    validado: false,
    direccion: { nombre: "Juancho Armental", cargo: "Director General y Técnico" },
    responsables: [
      { nombre: "Cristina Ces", cargo: "Responsable Técnica", correo: "cristina@grupoarestora.com", area: "Área Técnica" },
      { nombre: "Ángela Davila", cargo: "Responsable de Selección y Head Hunting", correo: "angela@grupoarestora.com", area: "Selección" },
      { nombre: "María Varela", cargo: "Responsable de Consultoría e Igualdad", correo: "m.varela@grupoarestora.com", area: "Consultoría" },
      { nombre: "Mayka Ares", cargo: "Responsable de Desarrollo de Negocio", correo: "mayka@grupoarestora.com", area: "Desarrollo de Negocio" },
      { nombre: "María J. Chouza", cargo: "Responsable de Administración y Finanzas", correo: "admon@grupoarestora.com", area: "Administración" }
    ],
    equipo: [
      { nombre: "María Pardal", cargo: "Área Técnica", correo: "m.pardal@grupoarestora.com", depende: "Área Técnica" }
    ],
    red: [
      { titulo: "Delegados", texto: "Red de delegados de Grupo Arestora. Les llegan las comunicaciones a través de María Varela, Cristina y Ángela." },
      { titulo: "Consultores homologados", texto: "No son delegados: son colaboradores subcontratados y son nuestra imagen en los proyectos." }
    ]
  }
};
