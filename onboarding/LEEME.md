# Onboarding Arestora · código fuente

Página publicada: `public/onboarding.html`. El código (JS y CSS) se sirve desde Supabase
(`onboarding-arestora`, bucket público `marca`, carpeta `app/vN/`), minificado con esbuild.
Datos, usuarios y vídeos viven en ese proyecto de Supabase, separado del Hub.

- `assets/contenido.js`: bloques, cápsulas, resúmenes, preguntas y organigrama. Para publicar una cápsula: `estado: "publicada"` y subir `videos/CN.mp4` (y `.vtt`) al bucket privado `onboarding`.
- `assets/datos.js`: capa de datos (Supabase o modo prueba si `config.js` está vacío).
- `assets/app.js`: la aplicación.
- Las imágenes y fuentes están en `marca/` (públicas).
Para publicar cambios: minificar, subir a `marca/app/vN+1/` y cambiar la versión en `public/onboarding.html`.
