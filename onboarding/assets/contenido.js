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
          id: "C2", titulo: "De dónde venimos", duracion: "2:16",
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
  // Organigrama vigente (validado el 11/12/2026).
  organigrama: {
    direccion: { titulo: "Dirección General", nombre: "Juancho Armental" },
    areas: [
      { titulo: "Responsable Técnica", nombre: "Cristina Ces", correo: "cristina@grupoarestora.com",
        equipo: [
          { nombre: "Ángela Davila", cargo: "Responsable de Selección y Head Hunting", correo: "angela@grupoarestora.com" },
          { nombre: "María Varela", cargo: "Responsable de Consultoría e Igualdad", correo: "m.varela@grupoarestora.com" },
          { nombre: "María Pardal", cargo: "Área Técnica", correo: "m.pardal@grupoarestora.com" }
        ] },
      { titulo: "Responsable de Administración y Finanzas", nombre: "María J. Chouza", correo: "admon@grupoarestora.com", equipo: [] },
      { titulo: "Dirección Comercial y Marketing", nombre: "Juancho Armental",
        equipo: [
          { nombre: "Mayka Ares", cargo: "Responsable de Desarrollo de Negocio", correo: "mayka@grupoarestora.com" }
        ] }
    ],
    red: [
      { titulo: "Delegados", texto: "Red de delegados de Grupo Arestora. Les llegan las comunicaciones a través de María Varela, Cristina y Ángela." },
      { titulo: "Consultores homologados", texto: "No son delegados: son colaboradores subcontratados y son nuestra imagen en los proyectos." }
    ]
  }
};
