# ARESTORA HUB · Prompt maestro

> Versión 1.2 · 15/12/2026 (1.1 del 14/12/2026, 1.0 del 01/12/2026) · Propietario: Juancho (Grupo Arestora)
> Fuente única del plan del Hub. Cualquier sesión (chat, Cowork o Code) lo lee entero antes de
> tocar nada, y después `docs/ESTADO.md` para saber por dónde va.
> Este repositorio es **público**: aquí no se escriben datos de clientes, importes de facturación,
> contraseñas ni claves privadas.

---

## 0. Resumen

**Qué es el Hub.** El sitio único donde Juancho se entera de todo lo que pasa en Grupo Arestora y
desde el que salta a cada herramienta. No es un escaparate de productos: es el **cuadro de mando
de dirección**. Dirección: https://arestora-hub.vercel.app

**Qué responde la portada, en este orden:**

1. **Te necesita.** Todo lo que espera una decisión o un OK de Juancho, de todas las herramientas,
   en una sola lista, más los avisos de salud (un panel que deja de actualizarse, una automatización
   en rojo).
2. **Cómo va.** Pocas cifras del negocio, con su fuente. Si una cifra aún no está conectada, se dice
   «pendiente de conectar»; nunca se inventa.
3. **Herramientas.** Solo las que funcionan, agrupadas por lo que vas a hacer: Vender y captar,
   Entregar a clientes, Marca y web, Dirigir y administrar, Aresstore Seller Hub, Laboratorio.
4. **Hoja de ruta** (pestaña aparte). Lo que está en proceso, en prototipo, próximamente o en idea.

**Aresstore Seller Hub dentro del Hub** (decisión de Juancho, 14/12/2026). El negocio de Amazon
tiene su propia sección, «Aresstore Seller Hub». **Desde el 21/12/2026, un solo enlace** (decisión
de Juancho: «si en un enlace accedo a todo, no quiero más»): la tarjeta «Aresstore Seller Hub» abre
«En vivo» (`#gestion/vivo`) y enlaza «Cerebro»; además, Seller Central. Las pantallas antiguas
(Panel, Dinero, Producto, Demanda, Cumplimiento, Referencia) calculaban con ficheros locales y
mostraban cifras falsas: se retiraron del Hub y de la propia aplicación. Lo que
se agrupa es el acceso, no los datos: los del seller siguen en su aplicación y en su Supabase
(`gestion-arestora`, tablas `amz_*`), y sus cuentas no se mezclan con las del Hub.

---

## 1. Cómo está montado (no cambiar sin motivo)

| Pieza | Qué es |
|---|---|
| Repositorio | `Juancho-BackToWin/arestora-hub`, rama `main`. Vercel publica solo al fusionar en `main` |
| Páginas | HTML estático en `public/`. `hub.html` es la portada; `src/app/page.tsx` solo redirige a ella |
| Catálogo | `public/catalogo.json`: herramientas, estado, área, color, enlaces. Lo leen la portada y el Lab (`lab.html`, que usa `espacios`) |
| Logotipos | `public/logos.json` (base64), aparte porque pesa y casi no cambia |
| Cuentas | Inicio de sesión de Supabase `captacion-arestora` (mismo sistema que Radar), pero **el acceso al Hub va aparte**: `hub_usuarios` (rol `admin` o `usuario`, activo). Estar en el Hub no da acceso a Radar ni al revés. `public/sesion.js` |
| Accesos | `hub_accesos` (cuenta, herramienta = id del catálogo, `secciones` o todas). Las partes de cada herramienta están en `hub_secciones` (qué llaves del panel protege cada una) y el panel de cada herramienta en `hub_paneles_app`. Funciones: `hub_es_admin()`, `hub_puede(app, seccion)`, `hub_mis_permisos()`. Pantalla: `usuarios.html` (solo administración; «Mi cuenta» para todos). Altas y contraseñas: función `hub-usuarios`. Cada cambio queda en `hub_registro` |
| Paneles privados | Tabla `hub_paneles` (clave, datos jsonb, actualizado, origen) en `captacion-arestora`. Lectura directa solo administración; el resto lee con `hub_panel(clave)`, que quita las partes sin permiso |
| Cómo se escriben | Las tareas programadas llaman a `hub_publicar(clave, datos, origen)`; Red BTW y el Lab llaman a `hub_recibir(panel, ficha, datos)` con su ficha |
| Paneles actuales | `tareas`, `publicidad`, `red`, `lab`, `geo`, `ranking`, `odoo`, `seller`, `cerebro_ds`, `cerebro_mkt`, `cerebro_myp` (Mente y Personas), `cerebro_rk` (Ranking), `cerebro_red` (Red BTW) `cerebro_aut` (Autoridad) y `cerebro_idi` (I+D+i) (cerebros: mismo contrato, rojo si no publica 3 h después de su próxima pasada; detalle común en `cerebro.html?c=<panel>`; para añadir uno, una línea en `CEREBROS` y otra en `PANELES` de `pendientes.js` y en `CEREBROS` de `cerebro.html`) |
| Contrato de avisos | Un panel avisa a Juancho poniendo en `datos.esperan_ok` una lista de `{que}`; Red y Lab usan `datos.pendientes` con `{texto, enlace}`. La portada los junta en «Te necesita». Al guardar, la base de datos quita de `esperan_ok` lo cerrado en `hub_avisos_cerrados` (botón «Ya está resuelto») y aparta en `esperan_ok_caducados` lo que tenga `desde` de hace más de 14 días |
| Cifra norte de los cerebros | Campo opcional `datos.norte` = `{nombre, valor, meta, periodo, estado (verde/amarillo/rojo), nota}`. `cerebro.html` lo enseña arriba, encima de las cifras. Una sola cifra de negocio por cerebro; sin dato, «—» (v5.9.8) |
| Resolver desde el enlace | **Regla (Juancho, 24/12/2026): todo lo que sale en el Hub, en un correo o en un push y hay que resolver lleva un enlace donde se corrige o se decide.** `resolver.html?p=<panel>&i=<id>` abre un punto; `?p=<panel>`, los de un panel; sin nada, todos. Qué está pendiente lo decide `pendientes.js` (única fuente: `PANELES`, `CEREBROS`, semáforo y enlaces), que usan la portada, `resolver.html` y los demás paneles. Cada punto puede traer `id` (estable), `enlace` y `enlace_texto` (dónde se corrige), `solucion` y `quien` (`claude`/`juancho`); además se convierten en botones las direcciones https del propio texto. Lo contestado en un panel sin cerebro va al cerebro que lo atiende (`atiende()`; por defecto `cerebro_mkt`) con `[Nombre del panel]` delante. Las incidencias llevan `item_id` `INC…` y vuelven a salir a las 72 h si siguen fallando. Red BTW y Seller se deciden en su aplicación: el enlace lleva a esa pantalla |
| Salud | La portada avisa si un panel lleva más horas sin actualizar que su límite (tareas 14 h, publicidad 26 h, red, lab y seller 1 h, geo 8 días) y lista las automatizaciones en rojo de `lab.datos.salud` |
| Versión | `public/version.json` lleva una huella; si no coincide con la de `hub.html`, el botón «Actualizar» se enciende |

**Para añadir una fuente nueva a «Te necesita» o a «Cómo va»** no se toca la lógica de cada
herramienta: la herramienta (o una tarea programada) publica su panel en `hub_paneles` con el
contrato de arriba, y en `pendientes.js` se añade una línea a `PANELES` y, si aporta cifra, una tarjeta
en `pintarCifras()`.

---

## 2. Reglas inviolables

1. **No pisar nada.** No se borra ni se rompe ninguna página, panel, enlace ni URL pública. Lo que
   se retira se pasa a `estado: "archivado"` en el catálogo.
2. **El catálogo mantiene `espacios`** (lo lee el Lab). Las áreas son un campo más (`area`).
3. **Datos privados, solo en Supabase y solo con sesión.** Nunca en `catalogo.json`, en el HTML ni
   en este repositorio, que es público. Nunca en `localStorage` ni en la caché del service worker.
4. **Ningún dato de menores** de Deporte Seguro ni de ningún sello sale de su aplicación. El Hub,
   como mucho, muestra recuentos.
5. **Cifras con fuente o no hay cifra.** Cada número de «Cómo va» dice de dónde sale; si falta, se
   muestra «pendiente de conectar».
6. **Aresstore Seller Hub entra como sección propia** (área `seller`, espacio `aresstore-seller`).
   El Hub enlaza sus pantallas; no copia sus datos ni lee sus tablas. Sus avisos llegan como
   cualquier fuente: `gestion-arestora` publica cada 15 min el panel `seller` con `hub_recibir` y su
   ficha (huella en `hub_fichas`), con solo el número, el país y el texto de cada propuesta que
   espera el OK de Juancho. Nunca importes, pedidos, stock ni datos de compradores.
7. **Marca:** sin ®. Los cinco sellos de Arestora Seguro: Deporte Seguro, Fitness Seguro, Educa
   Seguro, Concello Seguro y Menores Seguros. El plan de esos sellos lo manda su propio maestro
   (`backtowin-chatbot/docs/arestora-seguro/`), no este.
8. **Probar antes de publicar:** la portada se abre en móvil (390 px) y escritorio sin errores de
   consola ni scroll horizontal, con sesión y sin ella.
9. **Preguntas siempre con «¿…?».** Textos en castellano claro, sin jerga técnica.
10. **Permisos en la base de datos, no en la pantalla.** Toda herramienta nueva del Hub con datos privados se da de alta en `hub_paneles_app` y, si tiene partes, en `hub_secciones`; sus tablas y funciones comprueban `hub_puede(app, seccion)`. Ocultar en la página es solo comodidad. Administran el Hub Juancho y María José Chouza (decisión del 15/12/2026).
11. **Cuando algo exige a Juancho** (contraseña, clave de API, OK de una decisión): parar ese frente,
    avisarle con notificación y seguir con otro.

---

## 3. Funcionalidades

| Id | Función | Estado |
|---|---|---|
| F1 | Bandeja «Te necesita» con todo lo pendiente de todos los paneles, con enlace a cada cosa | Hecha (v5) |
| F2 | Vigilancia de paneles parados y automatizaciones en rojo dentro de «Te necesita» | Hecha (v5) |
| F3 | «Cómo va» con cifras reales: leads de Meta del mes, inversión en Meta, presencia en IA, automatizaciones en verde | Hecha (v5) |
| F4 | Herramientas activas por área de trabajo; buscador que filtra bandeja, herramientas y hoja de ruta | Hecha (v5) |
| F5 | Hoja de ruta en pestaña aparte | Hecha (v5) |
| F6 | Odoo, correo y agenda, Drive, web corporativa y Escuela Arestora en el Hub | Hecha (v5) |
| F7 | Número en el icono de la app del móvil con lo pendiente | Hecha (heredada de v4) |
| F8 | Cifras de Odoo: facturación del mes frente al objetivo, presupuestos abiertos, oportunidades por origen, vencido por cobrar | Montada (v5.1) · falta la clave de API |
| F9 | Panel `odoo` en `hub_paneles`, publicado por la función `hub-odoo` con `pg_cron` a las 7:15 y 14:15 (agregados, sin datos de personas) | Montada (v5.1) |
| F10 | Avisos de Deporte Seguro: altas pendientes, incidencias abiertas sin atender (solo recuentos) | Fase 4 · lo decide el plan de Arestora Seguro |
| F11 | Estado de las webs: caídas, copias de seguridad y formularios que dejan de llegar a Odoo | Fase 4 |
| F12 | Control de proyectos (PAMEE y formación) como herramienta propia, enlazada desde el Hub | Fase 5 · proyecto aparte |
| F13 | Notificación al móvil cuando entra algo nuevo en «Te necesita» | Fase 4 |
| F14 | Sección «Aresstore Seller Hub»: un solo enlace (En vivo, con Cerebro) y Seller Central | Hecha (v5.3; un solo enlace desde v5.9.1) |
| F15 | Avisos del Seller en «Te necesita» (panel `seller`, solo texto de lo pendiente) | Hecha (v5.4) |
| F17 | Semáforo del Cerebro Deporte Seguro (verde funciona, amarillo algún fallo, rojo no funciona) en «Cómo va», en la tarjeta de DeporteSeguro y en «Te necesita» | Hecha (v5.9) |
| F18 | Cerebro de marketing en el Hub y página común de todos los cerebros (`cerebro.html`) | Hecha (v5.9.2) |
| F19 | Cerebro del Ranking (`cerebro_rk`) y, para todos los cerebros: responder OK / No / «Cambia algo» desde su página (`hub_responder_cerebro`), «Tus respuestas» con lo que hizo el Cerebro (`hub_cerebro_mis_respuestas`, columna `que_hizo`) y «Novedades del Cerebro» (`datos.novedades`, también acepta `informe` y `siguiente`) | Hecha (v5.9.4) |
| F20 | «Resolver»: cada pendiente del Hub abre una pantalla para decidirlo o corregirlo, con respuesta y con lo que se hizo | Hecha (v5.9.13) |
| F16 | Usuarios y accesos: administradores (Juancho y María José), acceso por herramienta y por parte de cada herramienta, registro de cambios, «Mi cuenta» para cambiar la contraseña | Hecha (v5.8) |

---

## 4. Fases

**Fase 1 · Limpieza del catálogo.** Hecha el 01/12/2026: sin ®, cinco sellos con Menores Seguros,
Deporte Seguro con su dominio propio, Educa y el Portal como prototipo, herramientas que faltaban.

**Fase 2 · Portada por tareas.** Hecha el 01/12/2026: F1 a F7.

**Fase 3 · Cifras de Odoo.** Una tarea programada diaria lee Odoo por su API (solo lectura) y
publica el panel `odoo` con: facturación del mes y del mes anterior, propuestas abiertas y su
importe, leads nuevos sin asignar o sin primer contacto. La portada sustituye las dos tarjetas
«pendiente de conectar». **Bloqueo:** Juancho crea en Odoo un usuario de solo lectura y su clave de
API, y la guarda él mismo como secreto (nunca por el chat).

**Fase 4 · Más fuentes.** Deporte Seguro (recuentos), webs (disponibilidad, copias, formularios) y
notificación al móvil. Cada fuente es un panel nuevo con el contrato del apartado 1.

**Fase 5 · Control de proyectos.** Proyecto aparte con su propio plan; el Hub solo lo enlaza y recoge
sus avisos.

**Puntuación de referencia** (rúbrica del 01/12/2026, 100 puntos): v4 = 39; objetivo tras la
fase 3 ≈ 82-85.

---

## 5. Protocolo de cada sesión

1. Leer este documento y `docs/ESTADO.md`.
2. Coger la siguiente tarea pendiente que no esté bloqueada. Una sola tarea de código abierta a la vez.
3. Trabajar en una rama, probar según la regla 8, abrir PR, fusionar en `main` (Juancho lo autorizó
   el 01/12/2026 para este repositorio) y comprobar la web publicada.
4. Subir la huella de `version.json` y de `hub.html`, y el nombre de caché de `sw.js`, cuando cambie
   la portada.
5. Anotar en `docs/ESTADO.md` qué se hizo, dónde se ve y qué queda.

---

## 6. Prompt para pegar en Cowork o en Claude Code

```
Actúa como responsable técnico del Arestora Hub de Grupo Arestora.

Lee entero docs/HUB_MAESTRO.md y docs/ESTADO.md del repositorio
Juancho-BackToWin/arestora-hub. Son la fuente única: no propongas nada que los contradiga; si
ves una discrepancia, dila en una frase y adapta la propuesta.

Objetivo: que el Hub sea el sitio donde Juancho se entera de todo lo de Grupo Arestora (Aresstore
Seller Hub incluido, como sección propia y sin mezclar sus datos) y desde el que salta a cada
herramienta, sin pisar nada de lo que existe.

Trabaja tú de principio a fin: elige el orden, ejecuta, prueba en móvil y escritorio, fusiona en
main y comprueba la web publicada en https://arestora-hub.vercel.app. Solo te paras ante lo que
exige a Juancho (contraseñas, claves de API, decisiones); entonces le avisas con notificación y
sigues con otra tarea.

Respeta las reglas del apartado 2 del maestro, sobre todo: el repositorio es público, los datos
privados solo en Supabase con sesión, ninguna cifra sin fuente, y nunca datos de menores.

Empieza por la siguiente tarea pendiente de docs/ESTADO.md. Al acabar, actualiza ESTADO.md y
dime en pocas líneas qué ha cambiado, dónde se ve y qué necesitas de mí.
Preguntas siempre con signo de apertura y cierre: «¿…?».
```
