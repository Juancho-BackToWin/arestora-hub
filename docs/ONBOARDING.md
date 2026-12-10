# Onboarding Arestora · curso en el Hub

> 10/12/2026 · Rama `onboarding-curso`. Encargo de Juancho del 10/12/2026 (estructura de 6 bloques y
> 12 cápsulas aprobada). Este documento manda sobre la parte técnica del curso; el contenido
> (guiones, voz, vídeos) vive en el proyecto «Onboarding Arestora».

## Qué hay

| Pieza | Qué es |
|---|---|
| `public/onboarding.html` | El curso. Entra cada persona en formación con su usuario y contraseña. Modo «Por cápsulas» y modo «Todo seguido», test, repaso, autovaloración y certificado |
| `public/onboarding-seguimiento.html` | Solo administración: quién lo hace, cuándo lo termina, con qué nota, bloqueos, autovaloraciones, alta y baja de personas, CSV |
| `public/onboarding-certificado.html?c=ARE-XXXXXXXX` | Certificado imprimible (A4 apaisado) y verificable por código. No enseña la nota |
| `public/onboarding-api.js` | Llamadas a Supabase. Con `?demo=1` usa datos de ejemplo en memoria (no guarda nada) |
| `supabase/onboarding/20261210_onboarding_curso.sql` | Tablas `onb_*`, seguridad, funciones, bucket privado `onboarding`, las 12 cápsulas y 5 preguntas de C2. **Sin ejecutar** |
| Panel `onboarding` en `hub_paneles` | Alimenta «Te necesita» cuando alguien suspende por segunda vez |

Demo sin base de datos: `onboarding.html?demo=1` y `onboarding-seguimiento.html?demo=1`.

## Reglas del curso (todas las aplica la base de datos, no la página)

1. Se exigen las cápsulas **activas, con vídeo subido y del perfil** de la persona (`perfiles` nulo = todos).
   Una cápsula sin `video_path` no se exige ni entra en el test: el curso puede abrirse por partes.
2. Una cápsula cuenta como vista al llegar al 90 % de su duración. La primera vez no se puede adelantar.
3. El test se abre al ver todas. Por cápsula se sortean `preguntas_test` preguntas de su banco y se
   barajan las opciones. Corrige el servidor: el navegador nunca recibe la respuesta correcta.
   Un test empezado se retoma con las mismas preguntas.
4. Aprobado con el 80 %. Al aprobar se enseñan las explicaciones y se emite el certificado.
5. Suspenso: solo hay que volver a ver las cápsulas de las preguntas falladas; después, nuevo intento
   con otro sorteo.
6. Segundo suspenso (y cualquiera posterior): bloqueo, aviso en «Te necesita» y, en seguimiento,
   desbloqueo con nota obligatoria de lo que se habló.
7. Autovaloración (1-5 por bloque y dos preguntas abiertas): no puntúa; es el paso previo a ver el certificado.
8. Registro: cada intento entregado queda guardado y no se puede modificar.

## Lo que se tomó de Deporte Seguro (repo `backtowin-chatbot`)

El criterio, no el código: Deporte Seguro es Next.js con otro proyecto de Supabase y puertas propias
(club, menor, rol). Se reimplementaron: bucket privado con URL firmada de 3 h, corrección en
servidor, intentos como evidencia inmutable, tramo `contenido_desde_s`/`contenido_hasta_s` para
«Todo seguido» y cuenta atrás de 5 s entre cápsulas.

## Cuentas

Cada persona es un usuario de Supabase `captacion-arestora` con fila en `onb_participantes` y **sin**
fila en `perfiles`, así que no ve Radar ni los paneles del Hub. Alta: crear el usuario en Supabase
(Authentication → Add user) y darlo de alta en `onboarding-seguimiento.html`.

## Para publicar un vídeo

Subir `C02.mp4` (y si hay, `C02.vtt` y `C02.jpg`) al bucket `onboarding` y rellenar en `onb_capsulas`:
`video_path`, `vtt_path`, `poster_path`, `duracion_s` y, si tiene portada y cierre,
`contenido_desde_s` / `contenido_hasta_s`. Preguntas: al menos el doble de `preguntas_test` por
cápsula para que el sorteo cambie entre intentos.

## Pendiente

- OK de Juancho para ejecutar la migración en `captacion-arestora`.
- Banco de preguntas de C1, C3-C12 cuando cada guion tenga OK (C1 no lleva preguntas).
- Público del bloque 5 por perfil (`perfiles` de C05-C11).
- Aviso por correo al responsable: hoy el aviso llega a Juancho por «Te necesita» y la página de seguimiento.
