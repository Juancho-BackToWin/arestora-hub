# Onboarding Arestora · código fuente

Página publicada: `public/onboarding.html`. El código (JS y CSS) se sirve desde Supabase
(`onboarding-arestora`, bucket público `marca`, carpeta `app/vN/`), minificado con esbuild.
Datos, usuarios y vídeos viven en ese proyecto de Supabase, separado del Hub.

- `assets/contenido.js`: bloques, cápsulas, resúmenes, preguntas y organigrama. Para publicar una cápsula: `estado: "publicada"` y subir `videos/CN.mp4` (y `.vtt`) al bucket privado `onboarding`.
- `assets/datos.js`: capa de datos (Supabase o modo prueba si `config.js` está vacío).
- `assets/app.js`: la aplicación.
- Las imágenes y fuentes están en `marca/` (públicas).
Para publicar cambios: minificar, subir a `marca/app/vN+1/` y cambiar la versión en `public/onboarding.html`. Si solo cambia un archivo, basta con subir ese archivo a la carpeta nueva y cambiar solo su línea (desde el 11/12: `contenido.js` en v12, `estilos.css` en v10 y `app.js` en v16 (14/12); `config.js`, `flor-path.js` y `datos.js` siguen en v8). El bucket solo admite `text/javascript` para los .js. Copia del archivo publicado en `onboarding/publicado/vN/`.

## Panel (v8, 11/12/2026)
- Seguimiento por persona: estado (sin empezar, viendo cápsulas, test pendiente, repasando, conversación pendiente, completado), qué le falta, tests, última actividad y dónde tiene más dudas (preguntas falladas en autoevaluaciones y test; el test guarda el detalle en `intentos_test.detalle`).
- Contraseñas: el alta (`alta-persona`) y el cambio de contraseña de cualquier persona (`clave-persona`) se hacen desde el panel, con botón para generar una y bloque listo para copiar y enviar.
- Documentos para todo el personal (`documentosGenerales` en `contenido.js`, p. ej. el Manual de Acogida): los sube un administrador desde el panel a `onboarding/docs/`.

## Carta de bienvenida (v10, 11/12/2026)
- `bienvenida` en `contenido.js`: foto, párrafos, firma y cápsulas donde aparece el enlace (C1 y C3). Con `publicada: false` no aparece en ningún sitio.
- Publicada: la primera vez que entra una persona (rol persona) va directa a la carta; al leerla se guarda la vista `BIENVENIDA` y el botón lleva a su primera cápsula. Después se puede volver desde Inicio («Carta de bienvenida») y desde C1 y C3.
- Foto: `marca/juancho-bienvenida.webp` (recorte vertical de la foto de la web).

## Felicitación de Navidad (app.js v16, 14/12/2026)
- Bloque «Navidad 2026» en Inicio, entre la cabecera y «Tu recorrido», con el vídeo 4:5 de la felicitación (servido desde grupoarestora.com/wp-content/uploads/2026/12/).
- Se oculta solo a partir del 05/01/2027 00:00 (constante `NAVIDAD.hasta` en `app.js`). Después se puede borrar el bloque en la siguiente versión.

## Red Arestora, consulta y Personas (v17, 14/12/2026)
- Desde v17, `app.js`, `datos.js` y `contenido.js` se sirven desde este repositorio: `public/onboarding-app/vN/` (Vercel). `estilos.css`, `config.js` y `flor-path.js` siguen en Supabase. Para publicar: minificar con esbuild (en `app.js`, cambiar `assets/img/` por la URL pública de `marca/`), copiar a `public/onboarding-app/vN+1/` y cambiar la línea en `public/onboarding.html`.
- `assets/contenido.js` es ahora una copia exacta del publicado (antes estaba desfasado respecto a v15).
- Itinerario `red` («Red Arestora», delegados y consultores homologados): bloques B1-B4 compartidos (`itinerarios: ["comun","red"]`) y bloque `BR` con C16 reutilizada (`{ ref: "C16" }`) y las cápsulas propias de la red (R1… en producción). El Manual de Acogida lleva `soloMatriz` y la red no lo ve.
- `perfiles.tipo`: `matriz`, `delegado` o `consultor`. El alta del Panel pide el tipo; para la red fuerza rol persona e itinerario `red` (también en la función `alta-persona`, v3).
- Consulta: administradores y responsables de matriz ven en Recorrido una pestaña por cada itinerario que no es suyo; lo que ven ahí no se guarda en su progreso.
- Personas: tabla `fichas` (RLS: la red solo ve fichas publicadas de matriz; el administrador ve y edita todas, también borradores). Fotos en el bucket privado `onboarding`, en `fichas/matriz/` o `fichas/red/`; la red no puede abrir `fichas/red/`.

## Acogida de consultores homologados (v18, 14/12/2026)
- Bloque `BR` «Cómo trabajamos con la red»: R1-R7 + C16. Fuente: carpeta `M:\6. PAMEE\…\1. PREPARACIÓN - ORGANIZACION PAMEE` (1.2.1 activación, Manual para consultores externos, Estandarización y reporte, 1.2.2 validación, 1.2.3 certificado). La entrevista de valoración del proveedor sigue siendo manual; desde ahí, todo va por la web.
- `para` en una cápsula o documento general: solo para esos tipos de la red (`["consultor"]`, `["delegado"]`). La matriz y la consulta lo ven todo. El test de cada persona solo usa sus cápsulas.
- Cápsula publicada con `video: null`: tarjeta de lectura (claves que se construyen) y botón «La he leído». Al subir el vídeo, basta con poner `video` y `subtitulos`.
- Consultores (`tipo: consultor`): tras aprobar el test firman el compromiso (`#/compromiso`, vista `COMPROMISO`) y su certificado es el de homologación (`homologacion` en `contenido.js`, con la fórmula para LinkedIn). En el Panel: «Compromiso pendiente» y «Homologado/a».
- Documentos de la red en `docs/red/` (los sube un admin desde el Panel): Manual-PAMEE-consultores-externos.pdf, Estandarizacion-y-reporte.pdf, Diccionario-PAMEE.pdf.
- Modo prueba: usuario `consultor` (contraseña «prueba»).

## Ver contraseña (app.js v19, 14/12/2026)
- Botón «Ver/Ocultar» en todos los campos de contraseña (acceso, Tu cuenta y Panel). La sesión ya queda guardada en cada navegador (`persistSession`, clave `onb-auth`) hasta pulsar «Salir».

## Subida en bloque (app.js y datos.js v20, 14/12/2026)
- Panel → «Documentos para todo el personal» → «Subida en bloque»: se eligen varios archivos a la vez; `CN.mp4`/`CN.vtt` van a `videos/` y los PDF/DOCX a la ruta del documento general con ese nombre. El tipo de archivo se deduce por la extensión.

## Red completa (contenido v21, 15/12/2026)
- BR con 13 cápsulas propias: R1-R5 y R11 para toda la red, RD1 solo delegados, R6-R10 y R12 solo consultores, más C16. Vídeos de 1:30-2:20 en `/home/claude/red/v2` (definición única en `def.py`: escenas → vídeo y resumen). Hasta subir los vídeos, las cápsulas se ven en modo lectura.
- v22 (15/12): R1-R12 y RD1 apuntan a `videos/<id>.mp4` y `.vtt`; si el vídeo aún no está subido, la cápsula cae sola al modo lectura.

## Homologación con OK de RRHH, ya homologados y «Tu ficha» (v24, 15/12/2026)
- `perfiles`: `homologado_previo`, `homologacion_validada`, `homologacion_validada_por`. Solo un admin los cambia (política `perfiles_admin`).
- Consultor nuevo: test → compromiso → **«Pendiente de validar»** en el Panel → un admin pulsa «Validar homologación» → certificado (fecha = validación).
- Ya homologados: casilla «Ya homologado/a» en el alta (o botón en su ficha del Panel). Certificado directo; el itinerario les queda como consulta.
- «Tu ficha» (`#/ficha`, botón en Personas): cada persona (matriz o red) rellena su ficha, sube su foto a `onboarding/fichas/borradores/<uid>-…` y la envía con consentimiento (`fichas.user_id`, `consentimiento`, `enviada`). Queda como borrador; el admin la revisa y la publica desde Personas (al guardar, la foto pasa a `fichas/matriz/` o `fichas/red/`). No se publica sin consentimiento. Trigger `fichas_propia_normalizar`: quien no es admin no elige grupo, orden ni publicación.

## Editar el tipo de acceso (v25, 23/12/2026)
- Panel → «Editar acceso» en cada persona (y también dentro de su ficha): cambia tipo (matriz, delegado, consultor), rol, itinerarios y «ya homologado/a». Solo administradores (política `perfiles_admin`); nadie edita su propio acceso, así que siempre queda un administrador.
- El progreso y los tests se conservan. Si la persona tiene ficha en Personas, cambia de grupo a la vez (`cambiarTipoAcceso` en `datos.js`).

## Documentos por categorías y gestionables (v26, 23/12/2026)
- El catálogo de documentos vive en la tabla `documentos` (SQL en `onboarding/sql/20261223_documentos.sql`): nombre, categoría, quién lo ve (`para`: matriz, seleccion, delegado, consultor), cápsulas donde aparece, oculto. `documentosGenerales` y los `documentos` de cada cápsula en `contenido.js` ya solo alimentan el modo prueba.
- Página Documentos: agrupada por categorías; cada persona ve solo las suyas. Los administradores tienen «Subir documento», «Editar» (también sustituye el archivo), «Ocultar/Mostrar», «Eliminar» (segundo clic; borra el archivo) y «Ver como» cada tipo de persona. Se pueden crear categorías nuevas al subir o editar.
- La regla se aplica en la base de datos también al archivo (política `onboarding_leer`): oculto o no destinado a esa persona = tampoco se descarga. Los responsables de matriz ven todo lo no oculto.

## Trámites (v27, 23/12/2026)
- Tablas `tramites` y `tramites_estado` (SQL en `onboarding/sql/20261223_tramites.sql`). Dos tipos: `aceptar` (leer un documento de Documentos y aceptarlo) y `externo` (se hace fuera: formación en PRL, reconocimiento médico; solo «gestionado», nunca datos ni resultados).
- Aceptar guarda fecha, declaración, nombre, ruta y huella del archivo. Solo entra por `aceptar_tramite` / `marcar_tramite`; nadie puede editarlo. No es una firma electrónica cualificada.
- Si se sustituye el archivo de un documento con trámite, el anterior se conserva (solo lo ven administradores) y todos vuelven a aceptar el nuevo.
- Nacen como borrador; los administradores los activan en «Trámites». El Panel muestra «x/y trámites» y la ficha de cada persona el detalle. Los trámites no condicionan el certificado.

## Enlaces oficiales, convenio y PRL (v28, 23/12/2026)
- Un documento puede ser un enlace (`enlace`) en vez de un archivo, y llevar una página donde ver si sigue vigente (`comprobar`). El convenio apunta al BOE: XIX Convenio (BOE-A-2025-7766) y tablas 2026 (BOE-A-2026-9024).
- Lo que no tiene ni archivo ni enlace solo lo ven los administradores («Falta el archivo»).
- `tramites.compromiso = false`: la persona declara solo que lo ha recibido y leído (ficha y evaluación de riesgos).
- SQL en `onboarding/sql/20261223_documentos_enlace.sql`.

## C12 corregida (contenido y app v29, 23/12/2026)
- Según el Manual de Acogida (v. 261126): 23 días laborables por convenio y +1 solo con contrato indefinido o anual. Decisión de Juancho: la cápsula no habla de la jornada; sí del horario flexible con franja fija.
- Vídeo nuevo con voz oficial (0:55), pieza en `onboarding/piezas/C12.json`. Se sube desde el Panel («Subida en bloque», `C12.mp4` y `C12.vtt`), que sustituye al antiguo, antes de publicar la v29.
- «Ver como»: ya no salen a los administradores los documentos sin archivo ni enlace.

## Subtítulos (app.js v30, 23/12/2026)
- Hasta v29, activar los subtítulos hacía desaparecer el vídeo: el navegador rechaza una pista de otro dominio y ese error pasaba la cápsula a modo lectura. Ahora el `.vtt` se descarga y se añade como `blob`, y un fallo de los subtítulos ya no afecta al vídeo.
