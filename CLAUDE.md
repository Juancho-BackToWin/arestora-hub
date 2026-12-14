# Arestora Hub · instrucciones para Claude

Antes de tocar nada, lee entero `docs/HUB_MAESTRO.md` (plan, reglas y funcionalidades) y
`docs/ESTADO.md` (por dónde va el trabajo).

Lo esencial:

- La portada es `public/hub.html` (HTML estático); el catálogo, `public/catalogo.json`. No quites
  `espacios` del catálogo: lo lee `lab.html`.
- Este repositorio es público: nada de datos de clientes, importes, contraseñas ni claves privadas.
  Los datos privados viven en Supabase (`hub_paneles`, proyecto `captacion-arestora`) y solo se
  leen con sesión.
- Si cambias la portada, sube la huella en `public/version.json` y en `HUELLA` de `hub.html`, y el
  nombre de caché en `public/sw.js`.
- Prueba en móvil y escritorio antes de fusionar. Juancho autorizó fusionar en `main` para este
  repositorio; después comprueba https://arestora-hub.vercel.app.
- Aresstore Seller Hub (Amazon) tiene su sección propia en el Hub desde el 14/12/2026: el Hub enlaza
  sus pantallas (`#gestion/<vista>`), pero no copia sus datos ni lee sus tablas de `gestion-arestora`.
- Preguntas siempre con «¿…?».
