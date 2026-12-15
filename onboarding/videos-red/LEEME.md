# Vídeos de la Red Arestora (onboarding de delegados y consultores)

13 cápsulas: R1–R12 y RD1. Fuente única: `def.py` (escenas, claves y preguntas).
`python3 generar.py` rehace las piezas `R*.json` del motor de vídeo cinético
(skill `video-cinetico-arestora`).

## Estado

- 15/12/2026: publicadas en la web (v22) sin voz, con música y subtítulos.
- 15/12/2026: la versión v23 de la web ya está usada (C16 adaptada a la red y excepción de acoso en R11; R11.json regenerado con ese texto). Al poner la voz, publicar la siguiente versión libre (v24 o la que toque), nunca sobrescribir v23.
- 05/01/2027: tarea programada para ponerles la voz oficial (ElevenLabs) cuando se
  renueven los créditos. Coste: unos 16.400 caracteres.

## Cómo poner la voz (o rehacer un vídeo)

1. Clave de ElevenLabs desde la skill `voz-arestora-elevenlabs`, en `~/.secrets/elevenlabs_key`.
   Nunca en este repositorio.
2. Comprobar saldo (`GET /v1/user/subscription`). Si `character_limit - character_count`
   no llega a 18.000, parar y avisar a Juancho.
3. Por pieza: `python3 <motor>/scripts/crear_video.py R1.json video`. Esto genera
   `R1/R1-con-marca.mp4` y `.vtt`, con entrada y cierre de marca.
4. Control: retranscribir (speech-to-text) y revisar fotogramas.
5. Actualizar `duracion` de cada cápsula en `onboarding/assets/contenido.js`,
   minificar y publicar una versión nueva (ver `onboarding/LEEME.md`).
6. Subir `R1.mp4`/`R1.vtt`… al bucket privado `onboarding`, ruta `videos/`, con la
   sesión de administrador (Panel → «Subida en bloque», o el método de trozos en Chrome
   de TEC12). Comprobar que el tamaño subido coincide al byte.

Pronunciación: si «PAMEE» suena mal, añadir a la pieza `"fonetica": {"PAMEE": "Pamée"}`.
