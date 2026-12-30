# ARESTORA HUB · Estado

> Se actualiza al cerrar cada tarea. Plan y reglas en `docs/HUB_MAESTRO.md`.

## Última actualización: 24/12/2026

### Hecho el 24/12/2026 · v5.9.11 · Incidencias con su solución (todos los cerebros)
- **Petición de Juancho (24/12, 10:28):** que cada incidencia se cuente en el Hub y se proponga la solución ahí mismo, en el enlace, para dejarla lista.
- **cerebro.html:** la sección «Incidencias y su solución» sustituye a «Lo que no ha podido hacer» y va la primera. Cada fila de `datos.bloqueos` admite `solucion`, `quien` (`claude` o `juancho`), `enlace` y `enlace_texto`. Botones «Hazlo», «Ya está hecho» y «Cambia algo»; la respuesta va a `hub_cerebro_respuestas` con `item_id` que empieza por `INC`. Si el cerebro no hizo su pasada, la página crea la incidencia sola.
- **Portada:** los cerebros en amarillo o rojo enlazan en «Te necesita» directamente a sus incidencias («Resolver →»).
- v5.9.12: si la incidencia lleva el mismo `id` que un punto que ya respondiste en «esperan tu OK», sale como enviada y no se vuelve a preguntar.
- Contrato completo: `arestora-marketing/sistema/INCIDENCIAS.md`.

### Hecho el 24/12/2026 · v5.9.10 · Cerebro I+D+i (panel `cerebro_idi`)
- **Petición de Juancho (24/12, 00:13):** ver en el Hub que el Cerebro I+D+i y el recolector de los ordenadores funcionan.
- **Catálogo:** herramienta nueva `cerebro-idi` (Dirección Arestora). **Portada:** línea en `PANELES` y `CEREBROS`; **cerebro.html:** entrada `cerebro_idi`. **Supabase:** `hub_paneles_app` (`cerebro_idi` → `cerebro-idi`).
- Lo publica la tarea «Cerebro I+D+i» (lunes, miércoles y viernes, 13:36, nube). Manual y registros, en la carpeta de Drive del Cerebro.

### Hecho el 23/12/2026 · Onboarding v30 · Subtítulos
- Fallo encontrado al revisar C12: al activar los subtítulos de cualquier cápsula desaparecía el vídeo. Corregido (detalle en `onboarding/LEEME.md`).

### Hecho el 23/12/2026 · Onboarding v29 · Cápsula C12 corregida
- **Petición de Juancho:** el día extra de vacaciones depende del contrato, y la cápsula no habla de la jornada, solo del horario flexible. Corregidos texto, claves y test; vídeo nuevo (0:55).

### Hecho el 23/12/2026 · Onboarding v28 · Convenio, protección de datos y PRL
- **Petición de Juancho:** añadir protección de datos, convenio con enlace para ver si está actualizado, ficha de información y evaluación de riesgos del puesto. Detalle en `onboarding/LEEME.md`.
- **Queda:** subir los archivos de protección de datos y de PRL, activar los trámites y decidir el acceso de personas en prácticas.

### Hecho el 23/12/2026 · Onboarding v27 · Trámites
- **Petición de Juancho:** dónde van el uso del correo y las contraseñas, el curso de PRL y el reconocimiento médico. Apartado «Trámites»: leer y aceptar aquí, o marcar como gestionado lo que se hace fuera. Detalle en `onboarding/LEEME.md`.
- Los cinco trámites iniciales están en borrador. **Queda:** subir los documentos (protocolo de acoso, uso del correo, confidencialidad) y activarlos.

### Hecho el 23/12/2026 · Onboarding v26 · Documentos por categorías y gestión por el administrador
- **Petición de Juancho:** agrupar los documentos por categorías y que el administrador pueda subir, ocultar y eliminar. Detalle en `onboarding/LEEME.md`; SQL en `onboarding/sql/20261223_documentos.sql`.
- Probado en 390 y 1280 px en modo prueba, y los permisos en la base de datos por tipo de persona.

### Hecho el 23/12/2026 · Onboarding v25 · Editar el tipo de acceso
- **Petición de Juancho:** poder editar en el Panel de la acogida el tipo de acceso de cada persona. Botón «Editar acceso» en cada fila y en su ficha: tipo, rol, itinerarios y «ya homologado/a». Solo administradores. Detalle en `onboarding/LEEME.md`.
- Probado en 390 y 1280 px en modo prueba, y el permiso en la base de datos (administrador sí, responsable no).

### Hecho el 22/12/2026 · v5.9.9 · Cerebro de Autoridad (panel `cerebro_aut`)
- **Petición de Juancho (22/12, 02:43):** un cerebro que lleve de principio a fin las menciones y los enlaces de terceros.
- **Catálogo:** herramienta nueva `cerebro-autoridad` (Comercial y Marketing Arestora, área Marca y web). **Portada:** línea en `PANELES` y `CEREBROS`; **cerebro.html:** entrada `cerebro_aut`. **Supabase:** `hub_paneles_app` (`cerebro_aut` → `cerebro-autoridad`).
- Manual, control de envíos y pruebas en `arestora-marketing/autoridad/`. Tarea «Cerebro de Autoridad», L-V 11:37, nube.

### Hecho el 22/12/2026 · v5.9.8 · Cifra norte de cada cerebro
- **Petición de Juancho (22/12, 01:18, «haz todo»):** que arriba se vea de un vistazo si el sistema da negocio, no solo actividad.
- **cerebro.html:** campo opcional `norte` del contrato común (`{nombre, valor, meta, periodo, estado, nota}`), pintado en una tarjeta ancha encima de las tres cifras. Sin `norte`, la página queda igual. Valor vacío se ve como «—» (nunca se inventa).
- Cada cerebro elige su cifra: marketing = oportunidades útiles del mes desde redes y anuncios.

### Hecho el 22/12/2026 · v5.9.7 · Cerebro de la Red BTW (panel `cerebro_red`)
- **Petición de Juancho (22/12, 00:38):** un cerebro que gestione la Red Back to Win de principio a fin, sin su OK en el día a día, y que se vea en el Hub.
- **Supabase:** `hub_paneles_app` (`cerebro_red` → `red-btw`), migración `supabase/migrations/20261222_hub_panel_cerebro_red.sql`. Primer panel publicado el 22/12.
- **Portada:** línea en `PANELES` y en `CEREBROS` (franja en la tarjeta `red-btw`); **cerebro.html:** entrada `cerebro_red`.
- Manual, memorias y comprobaciones del Cerebro en el repositorio privado `red-back-to-win/cerebro/` (PR #72). Tarea diaria «Cerebro de la Red BTW · pasada diaria · TEC12».

### Hecho el 22/12/2026 · v5.9.6 · Cerebros: nota del Cerebro y registro de la migración
- En «esperan tu OK» se ve también la `nota` de cada punto (qué ha decidido el Cerebro sobre él), que publica el Cerebro de marketing.
- Añadido `supabase/migrations/20261222_hub_cerebros.sql`: copia de la migración ya aplicada el 22/12 (tabla `hub_cerebro_respuestas`, `hub_responder_cerebro`, `hub_cerebro_mis_respuestas`, `hub_cerebro_leer_respuestas`) en la que se apoyan las respuestas OK / No / Cambia.
- Las tres tareas del Cerebro Deporte Seguro (guardia diaria, semanal y mensual) leen ya las respuestas con `hub_cerebro_leer_respuestas('cerebro_ds')` al empezar, publican el contrato ampliado (resumen, hecho, próximos, respuestas_leidas) y no mandan el resumen por push: push solo si algo crítico bloquea, empezando por «Abre el Hub:».
- Probado en 390 y 1280 px con sesión simulada (portada, `cerebro_mkt` y `cerebro_ds`): sin errores de consola ni scroll horizontal.

### Hecho el 22/12/2026 · v5.9.5 · Página de cerebros: los dos nombres de campo
- `cerebro.html` acepta los nombres que publica `hub_cerebro.py` de arestora-marketing (`actual`, `porque`, `coste`, `si_no_respondes`, `proximos`, `aprendizajes`, `area`) además de los del contrato (`valor`, `por_que`, `proximo`, `aprendido`, `canal`). Antes, en los paneles `cerebro_mkt` y `cerebro_myp`, los objetivos salían con «Ahora: —» y no se veían «Lo próximo» ni el porqué de lo que espera respuesta.

### Hecho el 22/12/2026 · v5.9.3 · Cerebro de Mente y Personas (panel `cerebro_myp`)
- **Petición de Juancho:** que la comunicación del Cerebro vaya por el Hub «en el proyecto en cuestión». Mente y Personas pasa al Cerebro de marketing (CEREBRO.md §10-11 de `arestora-marketing`) con su propio panel.
- **Supabase:** `hub_paneles_app` (`cerebro_myp` → `mente-y-personas`). Publicado su primer panel (amarillo hasta la primera lectura de objetivos, 28/12) con 3 cosas que esperan respuesta.
- **Catálogo:** herramienta nueva `mente-y-personas` (espacio Back to Win, área Marca y web) con `avisos: cerebro_myp`. **Portada:** línea en `PANELES` y en `CEREBROS`; **cerebro.html:** entrada `cerebro_myp`.
- Probado en 390 y 1280 px con sesión simulada: sin errores de consola ni scroll horizontal.

### Hecho el 22/12/2026 · v5.9.2 · Cerebro de marketing en el Hub y página común de cerebros (F18)
- **Petición de Juancho:** «toda la comunicación del Cerebro debe ser a través del Hub… si algo mejoras, aplícalo a todos los cerebros del Hub».
- **Panel `cerebro_mkt`** (herramienta nueva `cerebro-marketing`, área Vender y captar). Contrato común de cerebros = el de `cerebro_ds` ampliado con campos opcionales (resumen, objetivos, hecho, aprendido, ganadoras, patrones_virales, decisiones, próximo): `supabase/migrations/20261222_hub_panel_cerebro_mkt.sql`. Lo publican las pasadas del Cerebro de marketing (repositorio arestora-marketing, `sistema/CEREBRO.md` §10).
- **Mejora para todos los cerebros:** `public/cerebro.html?c=<panel>` es la página de detalle común (semáforo, lo que espera tu OK, objetivos, frentes, lo hecho, lo aprendido, ganadoras, patrones virales, decisiones y lo próximo). En `hub.html` los cerebros van en `CEREBROS` (una línea por cerebro): semáforo en «Cómo va» (ahora enlaza a su detalle), línea en «Te necesita» si no está en verde y franja en la tarjeta de su herramienta. El Cerebro Deporte Seguro también tiene ya su página de detalle.
- Probado en 390 y 1280 px con sesión simulada: sin errores de consola ni scroll horizontal.

### Hecho el 21/12/2026 · v5.9.1 · Seller: un solo enlace con datos reales
- **Petición de Juancho:** «al entrar en el Hub, quiero que los datos sean todos fiables y reales… si en un enlace accedo a todo, no quiero más; saca el resto del Hub».
- **Por qué:** de las apps del Seller solo «En vivo» y «Cerebro» leen los datos reales (Supabase `gestion-arestora`). Las otras (Panel, Dinero, Producto, Demanda, Cumplimiento, Referencia) calculaban con ficheros cargados a mano en cada navegador; en el Chrome de la oficina el Panel decía «Ventas 30 d: 0 €» y «Beneficio −772 €».
- **Catálogo:** el espacio `aresstore-seller` queda con una tarjeta, «Aresstore Seller Hub» → `#gestion/vivo` con el enlace «Cerebro», y Seller Central (más la entrada archivada de avisos). Mantiene `avisos: "seller"`.
- **En la aplicación del seller** (PR #51 de `aresstore-seller-hub`): la versión publicada solo enseña «En vivo» y «Cerebro», entra directa en «En vivo» y los enlaces viejos `#gestion/<pantalla>` acaban ahí.

### Hecho el 20/12/2026 · v5.9 · Semáforo del Cerebro Deporte Seguro (F17)
- **Petición de Juancho:** ver en el Hub, de un vistazo, si el Cerebro Deporte Seguro funciona: verde funciona, amarillo algún fallo, rojo no funciona.
- **Panel `cerebro_ds`** en `hub_paneles` (`captacion-arestora`), asignado a la herramienta `deporteseguro` (`supabase/migrations/20261220_hub_panel_cerebro_ds.sql`, con el contrato de datos). Lo publica cada pasada del Cerebro con `hub_publicar('cerebro_ds', …, 'cerebro-deporte-seguro')`. Sin datos de personas ni de menores.
- **Quién pone el color:** el Cerebro declara verde/amarillo/rojo y su próxima pasada; el Hub lo pone **rojo por su cuenta** si pasan 3 h de la próxima pasada sin publicar (un cerebro parado no puede avisar), o si no ha publicado nunca.
- **Dónde se ve:** primera tarjeta de «Cómo va», franja en la tarjeta de DeporteSeguro (su espacio) y, si es amarillo o rojo, una línea en «Te necesita» con el número en el globo.
- Probado en 390 y 1280 px con sesión simulada en cinco casos (verde, amarillo, rojo declarado, rojo por no publicar, sin panel): sin errores de consola ni scroll horizontal.

### Hecho el 16/12/2026 · Usuarios: correo editable
- En «Usuarios y accesos» → «Editar» se puede cambiar el correo (que es también el usuario para entrar). Lo hace la función `hub-usuarios` (acción `correo`), que lo cambia a la vez en la cuenta de acceso y en `perfiles` (Radar); si el perfil falla, deshace el cambio. Queda en el registro.

### Hecho el 15/12/2026 · v5.8 · Usuarios y accesos (F16)
- **Decisión de Juancho:** el Hub deja de ser solo suyo. Él y María José Chouza administran; dan acceso al Hub, a cada herramienta y, dentro de cada una, a las partes que decidan.
- **Supabase `captacion-arestora`** (`supabase/migrations/20261215_hub_usuarios_accesos.sql`): tablas `hub_usuarios`, `hub_accesos`, `hub_secciones`, `hub_paneles_app`, `hub_registro`; funciones `hub_es_admin`, `hub_puede`, `hub_panel`, `hub_mis_permisos`, `hub_admin_listar`, `hub_admin_guardar_usuario`, `hub_admin_guardar_accesos`; nunca sin un administrador activo. Las políticas del Hub (`hub_paneles`, `hub_meta_*`, `hub_avisos_cerrados`, `ci_*`, bucket `ci-videos`) pasan de `es_admin()` (administración de Radar) a los permisos del Hub. Radar no cambia.
- **Funciones:** `hub-usuarios` nueva (altas y contraseñas, solo administración); `hub-campanas` pide la parte «Manejar campañas» de Publicidad; `ci-subida` y `ci-enviar`, las partes «Vídeos» y «Envíos» de Comunicación interna. En `arestora-meta-leads`, `api/hub-leads` pide la parte «Leads de Meta».
- **Páginas:** `usuarios.html` (cuentas, accesos por herramienta y parte, contraseñas, registro; «Mi cuenta» para todos); menú de cuenta en la portada; la portada solo enseña a cada cuenta sus herramientas, avisos y cifras; cada panel exige permiso de su herramienta y oculta las partes sin permiso; `entrar.html` habla de «cuenta del Hub».
- Partes definidas: Publicidad (resultados, plan, decisiones, manejar campañas, leads), Odoo (facturación, comercial, cobros, avisos), Tareas (estado, decisiones), Visibilidad IA, Ranking, Red BTW, Lab y Seller (lo que espera decisión), Comunicación interna (vídeos, envíos, personas, indicadores). El resto de herramientas: todo o nada.
- Las herramientas externas (Odoo, Radar, Deporte Seguro, Seller…) solo se muestran o no en el Hub de cada persona: dentro se entra con su propia cuenta. La Red BTW sigue decidiendo ella quién la administra.

### Hecho el 15/12/2026 · v5.7.1 · El Hub abre en la pantalla de entrar
- Sin sesión, `hub.html` manda a `entrar.html` antes de pintar nada (ya no se ven herramientas ni la «J» sin entrar). Con sesión guardada, el contenido no se enseña hasta comprobar que es válida; si ha caducado, también va a entrar. `entrar.html` ya no tiene «Volver al Hub».

### Hecho el 14/12/2026 · Avisos resueltos que no se quitaban
- **Problema:** «Esperan tu OK» mostraba avisos ya resueltos por otra vía (p. ej. «Pausar ABS-1», aprobado el 01/12 por «Esperan tu OK» y ejecutado, seguía saliendo 14 días después porque el vigilante lo volvía a copiar).
- **Base de datos (`captacion-arestora`):** tabla `hub_avisos_cerrados` y disparador `hub_filtrar_avisos` en `hub_paneles`. Al guardar cualquier panel, quita de `esperan_ok` lo cerrado y aparta en `esperan_ok_caducados` lo de más de 14 días (regla de caducidad del 17/11). Función `hub_cerrar_aviso(panel, que, motivo)`, solo administradores.
- **`tareas.html`:** botón «Ya está resuelto» en cada aviso (pide confirmación; no vuelve aunque una tarea lo republique) y línea con los avisos caducados.

### Hecho el 14/12/2026 · v5.3 · Sección «Aresstore Seller Hub»
- Juancho decide agrupar el Seller dentro del Hub. Cambia la regla 6 del maestro (antes: «Seller no entra»).
- Área nueva `seller` y espacio `aresstore-seller` en el catálogo: Panel del Seller Hub (con Datos, Histórico y Todas las apps), Dinero (Rentabilidad, Tesorería), Producto (Catálogo, Inventario, Compras), Demanda (Publicidad, Validar producto, Comparador de países), Cumplimiento, Referencia (Guía 2026, Auditoría, Cómo está montado) y Seller Central. Cada enlace abre su pantalla directamente.
- En el repositorio `aresstore-seller-hub`: la dirección `#gestion/<vista>` abre esa pantalla y la recuerda al recargar; enlace «‹ Arestora Hub» en su portada.
- Sin datos del seller en el Hub ni en este repositorio.

### Hecho el 14/12/2026 · v5.4 · Avisos del Seller en «Te necesita» (F15)
- `gestion-arestora`: `amz_hub_avisos()` arma el panel (número, país y texto de cada `amz_recomendaciones` en estado `propuesta`, máx. 30); `amz_hub_publicar()` lo envía a `hub_recibir` de `captacion-arestora` con la ficha guardada en Vault (`hub_ficha_seller`). `pg_cron` `amz-hub-avisos` a los minutos 4, 19, 34 y 49. SQL en `aresstore-seller-hub/servidor/sql/009_avisos_arestora_hub.sql`.
- `captacion-arestora`: huella de la ficha en `hub_fichas` (panel `seller`) y origen propio en `hub_recibir`. Ficha falsa → 401 «sin permiso» (comprobado).
- Portada: `PANELES.seller` (límite 1 h), avisos en «Te necesita» con enlace a «En vivo» del Seller Hub (solo se aceptan enlaces de aresstore-seller-hub.vercel.app) y número en la tarjeta «Panel del Seller Hub». Enlace «En vivo» añadido a esa tarjeta.
- Probado en 390 y 1280 px con sesión simulada: avisos, globos, enlace ajeno sustituido y aviso de panel parado.

### Hecho el 14/12/2026 · Comunicación interna y equipo
- **Herramienta nueva** en «Dirigir y administrar» (espacio Dirección Arestora): `public/comunicacion.html`, solo administradores.
  - **Vídeos:** biblioteca por colección (Charla de fin de año 2026, Navidad 2026, Recursos Humanos…) y por grupo de destinatarios (Equipo, Consultores homologados, Delegados u otros). Subida de vídeo y subtítulos desde el propio panel.
  - **Envíos:** correo con enlace personal sin contraseña (`public/ver.html?t=…`, caduca a los 90 días), estado de cada envío (sin abrir, abierto, visto entero), reenviar y copiar enlace.
  - **Personas:** alta y grupos; nadie se borra (se marca de baja).
  - **Indicadores:** los de dirección y los de cada persona del Equipo, con meta, sentido, historial de valores y semáforo.
- Supabase `captacion-arestora`: tablas `ci_personas`, `ci_colecciones`, `ci_videos`, `ci_envios`, `ci_indicadores`, `ci_mediciones` (RLS: solo `es_admin()`), bucket privado `ci-videos`, funciones `ci-ver` (pública, por token), `ci-enviar` y `ci-subida` (solo administradores). Remitente en `hub_interno.ci_remitente`. Código fuente en `supabase/functions/`.
- `ver.html` queda fuera de la caché del service worker (lleva el enlace personal en la dirección).

### Bloqueado (Comunicación interna)
- **Correo:** falta el secreto `RESEND_API_KEY` en `captacion-arestora` (lo guarda Juancho) y que el dominio del remitente esté verificado en Resend. Hasta entonces los envíos quedan «pendientes» y el panel lo avisa.
- **Borrar la fila `ci_clave_subida` de `hub_interno`** (clave temporal que no usa ninguna función).


### Hecho el 02/12/2026 · v5.2
- **Panel «Ranking de Direcciones de RRHH»** (`ranking-rrhh.html`, panel `ranking` en `hub_paneles`) en Comercial y Marketing, con el logo del ranking. Cuenta atrás hasta la publicación (mié 17/03/2027), fase actual, pasos hechos / en curso / retrasados, próximos 14 días, indicadores frente a su meta y lo que espera el OK de Juancho (entra en «Te necesita» por `esperan_ok`). Tarjeta en «Cómo va». Límite de frescura: 26 h.
- Lo alimenta la tarea diaria «Ranking RRHH · control y panel» con `ranking/panel.py` y `ranking/plan-2027.json` del repositorio `arestora-marketing` (plan maestro: `ranking/PLAN-RANKING.md`).
- Probado en 390 px y 1280 px sin errores de consola propios ni scroll horizontal.


### Hecho

- **v5.0 publicada** (fases 1 y 2): portada con «Te necesita», «Cómo va», herramientas por área y
  pestaña «Hoja de ruta». Catálogo sin ®, con los cinco sellos (Menores Seguros incluido),
  Deporte Seguro en `deporteseguro.grupoarestora.com`, Educa y Portal como prototipo, y Odoo,
  correo y agenda, Drive, grupoarestora.com y grupoarestoraformacion.com añadidos.
- **v5.1 (fase 3, montada):**
  - Función `hub-odoo` en Supabase `captacion-arestora`. Lee Odoo 15 (base `prod`) en solo lectura
    con el usuario «App Control Dirección» (rol de solo lectura, ya existente: no consume licencia
    nueva).
  - Solo cuenta Arestora Consultores (1) y Arestora Formación (2). Seller (4) y Gestión e
    Inversiones (6) quedan fuera.
  - Publica el panel `odoo`: facturado del mes frente al objetivo y su ritmo, mes anterior,
    presupuestos abiertos (90 días), oportunidades del mes por origen, vencido por cobrar y aviso
    de oportunidades sin comercial.
  - El objetivo mensual se guarda en `hub_interno.objetivo_facturacion_mes` (Supabase), nunca en este repositorio.
  - `pg_cron` `hub-odoo-lectura`: 06:15 y 13:15 UTC (7:15 y 14:15 en Madrid en invierno).
  - La portada pinta esas cifras primero en «Cómo va» y avisa si Odoo deja de actualizarse más de 26 h.
- Probado en móvil y escritorio, con y sin sesión, y con Odoo conectado y sin conectar.

### Bloqueado

- **Clave de API de Odoo.** Hasta que Juancho genere la clave de «App Control Dirección» y la guarde
  como secreto `ODOO_KEY` en Supabase, «Te necesita» muestra el aviso «Conectar Odoo con el Hub» y
  las tarjetas dicen «Esperando la clave de Odoo». En cuanto la clave esté, se rellena sola en la
  siguiente lectura (o al lanzar `select public.hub_llamar_odoo();`).
- **Repositorio privado.** Iniciado en GitHub; falta el código de verificación en dos pasos de Juancho.

### Siguiente (por orden)

1. Comprobar las cifras de Odoo con la primera lectura real (cuadrarlas con la vista de facturación de Odoo).
2. **Fase 4 · avisos de Deporte Seguro** (recuentos de altas pendientes e incidencias sin atender),
   coordinado con el plan de Arestora Seguro.
3. **Fase 4 · estado de las webs** (disponibilidad, copias, formularios hacia Odoo).
4. **Fase 4 · notificación al móvil** cuando entre algo nuevo en «Te necesita».

### Decisiones

| Id | Pregunta | Estado |
|---|---|---|
| H-1 | ¿Repositorio privado? | Sí (01/12). Pendiente del código de verificación |
| H-2 | Objetivo mensual de facturación | Fijado el 01/12 (guardado en Supabase) |
| H-3 | ¿Usuario de Odoo de solo lectura para el Hub? | Sí (01/12): se reutiliza «App Control Dirección». Falta su clave de API |
| H-4 | Color definitivo de Menores Seguros | Aplazado; sigue el violeta provisional |

### Hecho el 11/12/2026 · Onboarding
- **Onboarding del personal nuevo** en `public/onboarding.html` (https://arestora-hub.vercel.app/onboarding.html). Solo la página de entrada vive aquí: la aplicación (JS y CSS) se sirve desde el almacenamiento público del proyecto de Supabase `onboarding-arestora`, y los datos, usuarios y vídeos están en ese proyecto, separado de `captacion-arestora`. Las cuentas del Hub y las del onboarding son distintas.
- Herramienta «Onboarding» en el espacio Grupo Arestora (área dirigir), con enlace al panel de seguimiento.

## 15/12/2026 · Odoo conectado al Hub (pendiente de decisiones de Juancho)
- `ODOO_KEY` guardada por María José; la lectura funciona (panel `odoo`, estado ok). Solo lectura: no se toca nada en Odoo.
- Criterios de María José ya aplicados en `hub-odoo` (v3): facturas solo emitidas; vencido por cobrar solo desde 2025; oportunidades solo desde 2026; presupuestos y oportunidades se cuentan por separado.
- Las cifras de Odoo no enlazan a Odoo (v5.7).
- Pendiente también de Juancho: borrador en su Gmail a admon@ sobre el Seller (forma de pago DE/BE e IVA): ¿enviar o borrar?
- **Decidido el 15/12 (16:15), aplicado en `hub-odoo` y Hub v5.7.2:**
  - Oportunidades abiertas: todas las que no están ganadas ni perdidas, sin importar la fecha (reparto web/Meta/otras); se mantiene la cifra de nuevas del mes.
  - Presupuestos abiertos: todos los que están en borrador, sin importar la fecha.
  - Presupuestos aceptados: los pasados a pedido en el mes en curso, en casilla aparte.
  - Gastos y margen no entran en el Hub. Las cifras de Odoo no enlazan a Odoo.
- Formación: confirmado por María José que no emitió facturas en diciembre (la cifra es correcta).

### Pendiente (usuarios y accesos)
- María José ya está dada de alta como administración en el Hub, pero su cuenta nunca ha entrado: hace falta ponerle una contraseña desde «Usuarios y accesos» (Juancho).
- Ángela Davila no tiene cuenta: se le da de alta desde la misma pantalla cuando Juancho decida qué ve.
## 15/12/2026 (tarde) · Hub v5.7.3 · importes con punto de miles
- Los importes y cifras de cuatro dígitos salían sin punto («5000 €»): `es-ES` no agrupa por debajo de 10.000. Añadido `useGrouping: "always"` en `eur0` de `hub.html`, en `eur`/`eur0` de `publicidad.html`, en `fmtNum` de `lab.html` y en `num` de `comunicacion.html`. Ahora: «5.000 €».
- Huella `hub-v573-20261215`, caché `arestora-hub-v5-13`.
- Sigue pendiente (espera a una persona): presupuestos «enviados» en «Presupuestos abiertos» (María José), borrador del Seller en el Gmail de Juancho, desactivar las dos tareas programadas antiguas del Ranking, rellenar «Leads de Meta · de empresa» con las oportunidades de Odoo de medio Meta (propuesta a Juancho). El 16/12, después de las 9:13, comprobar que el panel `publicidad` se actualizó.

## 15/12/2026 (noche) · Hub v5.7.4 · presupuestos enviados y leads sin Odoo
- **Presupuestos abiertos** = los que esperan el OK del cliente: borrador **y enviados** (decisión de Juancho). `hub-odoo` v7 desplegada (`state in [draft, sent]`); texto de la casilla actualizado en la portada.
- **Leads (decisión de Juancho):** el lead no sale de Odoo, sino de la posible oportunidad que entra por Meta (u otro canal); la cualificación se aclara después. Nuevo panel `leads` publicado por la app Arestora Leads (`/api/hub-resumen`, PR #10 de `arestora-meta-leads`): recuentos del mes (posibles empresas, candidatos, basura), de hoy y de los 7 últimos días. Sin nombres.
  - Lo lanza pg_cron en Supabase (`hub-leads-resumen`, 6:20 y 13:20 UTC) con `hub_llamar_leads()`. La ficha se generó dentro de la base (`hub_interno.ficha_leads`, huella en `hub_fichas`); la app la comprueba con `hub_ficha_valida` antes de consultar Meta. Sin secretos nuevos en Vercel.
  - Portada: casilla «Posibles empresas por Meta este mes» y coste por posible empresa con la inversión del panel `publicidad` (indica la fecha del dato). Mientras no exista el panel `leads`, se ve lo de antes. Vigilancia: aviso si `leads` pasa 14 h sin actualizarse.
  - **Pendiente:** fusionar la PR #10 de `arestora-meta-leads` (el modo automático pidió el OK de Juancho por ser la app de producción de leads). Después, `select public.hub_llamar_leads();` y comprobar `hub_paneles` clave `leads`.
- Tareas programadas: desactivada `trig_01VZLGiX5dG8mgDyZq8msC7M` (invitaciones del Ranking duplicada). `trig_01NSGXFJZjvnd8yS3uT1T1VZ` es el informe anual de la pregunta del mes del Lab (noviembre de 2027): se deja activa.
- Borrador del Seller: resuelto (el correo salió a admon@ el 15/12 a las 13:41).
- Siguiente canal para el panel `leads`: formularios de la web (hoy van directos a Odoo; habría que contarlos en origen, en WordPress).
- 15/12 (18:20): PR #10 de `arestora-meta-leads` fusionada con el OK de Juancho. Primer recuento publicado en `leads` (diciembre: 10 leads de Meta, 10 posibles empresas). v5.7.5: el coste por posible empresa solo se calcula si la inversión de `publicidad` tiene menos de 48 h; si no, la casilla dice de qué día es el dato.

## 15/12/2026 (noche) · Hub v5.7.6 · F11 estado de las webs (disponibilidad)
- Todo dentro de Supabase `captacion-arestora`, sin tareas de Claude: tabla `hub_webs` (7 webs), `hub_comprobar_webs()` (pg_cron `hub-webs-comprobar`, minuto 7 de cada hora: una petición por web) y `hub_publicar_webs()` (`hub-webs-publicar`, minuto 9) → panel `webs`.
- Cuenta como «en marcha» 2xx/3xx y 401/403/405 (responde pero pide sesión). Aviso en «Te necesita» a partir de la segunda comprobación fallida seguida. Si el panel pasa 3 h sin actualizarse, aviso de vigilancia.
- Portada: casilla «Webs en marcha N/N» con las que fallan. Primera pasada: 7/7.
- Para añadir o quitar una web: fila en `hub_webs` (campo `activa`).
- Queda de F11: copias de seguridad y formularios que dejan de llegar a Odoo (necesitan acceso a WordPress/cPanel).
- Leads de la web en el panel `leads`: **bloqueado**. Hay que tocar el plugin en el servidor de WordPress y los navegadores de Claude tienen grupoarestora.com bloqueado (la web tampoco está conectada a WordPress.com). Necesita una sesión de Juancho en wp-admin.

## 15/12/2026 (noche) · Hub v5.7.7 · leads de la web en origen (sin Odoo)
- WordPress (grupoarestora.com): fragmento de Code Snippets nº 124 «Arestora · recuento de leads de la web para el Hub (solo lectura)». Ruta `GET /wp-json/arestora/v1/hub-leads-web`: lee la cola del plugin «Leads a Odoo» (`arestora_odoo_cola`, `creado` en UTC) y devuelve solo recuentos por clase (lead/candidato/spam) y canal; kits y packs aparte como descargas. Sin secretos en WordPress: comprueba la cabecera `x-hub-ficha` con `hub_ficha_valida('leads_web', …)` de Supabase. Sin ficha → 401.
- Supabase: ficha en `hub_interno.ficha_leads_web`; `hub_pedir_leads_web()` (pg_cron 6:25 y 13:25 UTC) y `hub_guardar_leads_web()` (6:27 y 13:27) → panel `leads_web`.
- Portada: «Posibles empresas este mes (Meta y web)» = suma de las dos fuentes, con desglose; el coste por posible empresa sigue siendo solo de Meta. Aviso si `leads_web` pasa 14 h sin actualizarse.
- Primer recuento (15/12): diciembre 3 consultas de empresa + 2 descargas; noviembre 18 + 2 candidatos + 16 descargas.
- Para desactivarlo: desactivar el fragmento 124 en Code Snippets (la web sigue igual) y `select cron.unschedule('hub-leads-web-pedir'); select cron.unschedule('hub-leads-web-guardar');`.
- F11 · **formularios que no llegan a Odoo: hecho.** El fragmento 124 devuelve también `cola.errores` (estado «error», 30 días) y `cola.atascados` (pendiente/procesando con más de 2 h). `hub_guardar_leads_web()` los convierte en avisos de «Te necesita». Primera lectura: 0 y 0.
- F11 · queda solo **copias de seguridad** (necesita cPanel o la carpeta de Drive de las copias).

## 16/12/2026 · Comunicación interna: PDF adjunto por vídeo

Cada vídeo puede llevar un documento PDF (columnas `ci_videos.adjunto` y `adjunto_nombre`, archivo en el bucket privado `ci-videos`). Se sube desde «Editar» del vídeo; al enviar sale una casilla «Adjuntar el PDF» (marcada por defecto) y `ci-enviar` lo adjunta al correo de Resend. El visor `ver.html` muestra «Descargar el documento» con URL firmada de 3 h. Primer uso: planes de trabajo 2027 de la charla de fin de año (los PDF viven solo en Supabase, no en el repositorio).

## 16/12/2026 · «Enviármelo a mí»

En «Enviar» aparece arriba la opción «Enviármelo a mí» con el correo de la sesión. La primera vez crea en `ci_personas` una ficha con `es_direccion = true`, que no sale en Personas, grupos ni indicadores, y cuyos envíos no cuentan en las cifras ni en las tarjetas de los vídeos.

## 16/12/2026 · Envío por el servidor propio

`ci-enviar` envía por el servidor de correo de Grupo Arestora (arestoraconsultores.com) si existen los secretos `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` (y `SMTP_PORT`, 465 por defecto). Si no existen, sigue por Resend. Motivo: los correos de Resend con remitente @grupoarestora.com llegaban a spam en el propio servidor. Remitente: `Juancho Armental · Grupo Arestora <juancho@grupoarestora.com>` (`hub_interno.ci_remitente`).

## 22/12/2026 · Hub v5.9.4 · Cerebro del Ranking y respuestas desde el Hub (todos los cerebros)
- Nuevo panel `cerebro_rk` (Cerebro del Ranking de Direcciones de RRHH): línea en `PANELES` y `CEREBROS` de `hub.html` (franja en la tarjeta `ranking-rrhh`), en `CEREBROS` de `cerebro.html` y fila `cerebro_rk → ranking-rrhh` en `hub_paneles_app`. Enlace desde `ranking-rrhh.html`. Manual del Cerebro: `arestora-marketing/ranking/CEREBRO-RANKING.md`.
- Mejora común a todos los cerebros en `cerebro.html`:
  - Cada punto de «espera tu OK» lleva los botones OK / No / «Cambia algo» (con comentario obligatorio). Llaman a `hub_responder_cerebro`, que también cierra el aviso en «Te necesita».
  - Debajo aparece «Tus respuestas (30 días)», que sale de `hub_cerebro_mis_respuestas`: si el Cerebro ya la leyó y qué hizo (`que_hizo`).
  - Nueva sección «Novedades del Cerebro» (`datos.novedades`; acepta también `informe` y `siguiente`, el contrato de la rama `cerebros-en-el-hub`).
- Ojo: la rama `cerebros-en-el-hub` (otro chat, 22/12 00:13) se creó antes de la PR #38, reescribe `cerebro.html` con otro contrato (`respuesta` en minúsculas, `leido_en`) que no coincide con la base actual y no está fusionada. Si se retoma, hay que rehacerla encima de `main`.

## 22/12/2026 · Hub v5.9.5 · «Lo que no ha podido hacer» (todos los cerebros)
- `cerebro.html` enseña `datos.bloqueos` (`[{que, por_que, desde}]`) encima de los objetivos: lo que el cerebro no pudo hacer en su pasada y por qué (sesión caducada, modo automático, ordenador apagado…). Así un fallo silencioso se ve en el Hub.

## 24/12/2026 · Hub v5.9.13 · resolver desde el enlace
- Orden de Juancho: «todo lo que salga en el Hub y que tenga que resolverse debe darme acceso, en el enlace, a corregirlo o decidir allí; para todo el Hub y todas las comunicaciones».
- Nuevas `public/resolver.html` y `public/pendientes.js` (regla y contrato en `HUB_MAESTRO.md` §1). «Te necesita» incluye ahora los `bloqueos` de los cerebros y las tareas en rojo, agrupados en una línea.
- Botón «Resolver» en Tareas, Publicidad, Ranking, Visibilidad IA, Innovation Lab y en la página de cada cerebro. Los avisos del Seller llevaban a «En vivo», donde no se puede decidir: ahora van a `#gestion/cerebro`, que tiene Aprobar y Rechazar.
- Sin cambios en la base de datos: usa `hub_responder_cerebro`, `hub_cerrar_aviso` y `hub_cerebro_mis_respuestas`.
- Publicado el 27/12/2026 con OK de Juancho (PR #56) y comprobado en producción con su sesión. Las incidencias las atiende «Hub · resolver incidencias» (11:43 y 18:43).
- v5.9.14 (27/12): el límite de «Leads de Meta» y «Leads de la web» pasa de 14 a 19 h; se actualizan a las 7:20 y 14:20, y avisaban en falso cada madrugada.

## 30/12/2026 · Entrar en el Seller con la sesión del Hub
- Nueva `public/entrar-seller.html`: el Seller, si no tiene sesión, viene aquí; con la sesión del Hub se pide un acceso de un solo uso (`hub-entrar-movil`) y se vuelve al Seller ya dentro. Sin contraseña ni correo propios. El destino es fijo.
- El Hub sigue sin leer las tablas de `gestion-arestora`: los datos los pide el Seller a su función `seller-panel`, que solo deja pasar a la cuenta de Juancho.
