# Onboarding Arestora · código fuente

Página publicada: `public/onboarding.html`. El código (JS y CSS) se sirve desde Supabase
(`onboarding-arestora`, bucket público `marca`, carpeta `app/vN/`), minificado con esbuild.
Datos, usuarios y vídeos viven en ese proyecto de Supabase, separado del Hub.

- `assets/contenido.js`: bloques, cápsulas, resúmenes, preguntas y organigrama. Para publicar una cápsula: `estado: "publicada"` y subir `videos/CN.mp4` (y `.vtt`) al bucket privado `onboarding`.
- `assets/datos.js`: capa de datos (Supabase o modo prueba si `config.js` está vacío).
- `assets/app.js`: la aplicación.
- Las imágenes y fuentes están en `marca/` (públicas).
Para publicar cambios: minificar, subir a `marca/app/vN+1/` y cambiar la versión en `public/onboarding.html`. Si solo cambia un archivo, basta con subir ese archivo a la carpeta nueva y cambiar solo su línea (desde el 11/12: `contenido.js` en v9; el resto sigue en v8). El bucket solo admite `text/javascript` para los .js. Copia del archivo publicado en `onboarding/publicado/vN/`.

## Panel (v8, 11/12/2026)
- Seguimiento por persona: estado (sin empezar, viendo cápsulas, test pendiente, repasando, conversación pendiente, completado), qué le falta, tests, última actividad y dónde tiene más dudas (preguntas falladas en autoevaluaciones y test; el test guarda el detalle en `intentos_test.detalle`).
- Contraseñas: el alta (`alta-persona`) y el cambio de contraseña de cualquier persona (`clave-persona`) se hacen desde el panel, con botón para generar una y bloque listo para copiar y enviar.
- Documentos para todo el personal (`documentosGenerales` en `contenido.js`, p. ej. el Manual de Acogida): los sube un administrador desde el panel a `onboarding/docs/`.
