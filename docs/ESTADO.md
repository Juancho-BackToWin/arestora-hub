# ARESTORA HUB · Estado

> Se actualiza al cerrar cada tarea. Plan y reglas en `docs/HUB_MAESTRO.md`.

## Última actualización: 10/12/2026

### En curso el 10/12/2026 · v5.3 (rama `onboarding-curso`, sin fusionar)
- **Onboarding Arestora**: curso por cápsulas (`onboarding.html`), seguimiento (`onboarding-seguimiento.html`), certificado verificable y panel `onboarding` en «Te necesita». Detalle en `docs/ONBOARDING.md`.
- Migración `supabase/onboarding/20261210_onboarding_curso.sql` **sin ejecutar**: espera el OK de Juancho. Probada en un Postgres local con el flujo completo (ver, suspender, repasar, bloqueo, desbloqueo, aprobar, certificado).
- Probado en 390 px y 1280 px en modo demo, sin errores de consola ni scroll horizontal.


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
