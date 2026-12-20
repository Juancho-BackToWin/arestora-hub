-- 20/12/2026 · Panel «cerebro_ds»: semáforo del Cerebro Deporte Seguro en el Hub.
-- Lo publica cada pasada del Cerebro (tareas programadas «Cerebro Deporte Seguro · …») con
-- select public.hub_publicar('cerebro_ds', <datos>, 'cerebro-deporte-seguro');
-- Va con la herramienta «deporteseguro»: lo ve quien tenga acceso a Deporte Seguro en el Hub.
-- Contrato de datos (sin datos de personas ni de menores; solo estado del propio Cerebro):
--   estado          'verde' | 'amarillo' | 'rojo'   (lo que declara el Cerebro)
--   motivo          texto llano de una línea
--   modo            'SOMBRA' | 'ACTIVO' | 'PAUSA'
--   ultima_pasada   ISO 8601 · tipo_pasada 'diaria' | 'semanal' | 'mensual'
--   proxima_pasada  ISO 8601 (el Hub pone ROJO si pasa de esa hora + 3 h sin publicar)
--   frentes         [{id, nombre, estado: verde|amarillo|rojo|sin_medir, nota}]
--   arreglos_7d, prs_abiertos  números
--   esperan_ok      [{que, desde}]  (entra en «Te necesita»)
-- No crea funciones nuevas.

insert into public.hub_paneles_app (panel, app) values ('cerebro_ds', 'deporteseguro')
on conflict (panel) do update set app = excluded.app;

select public.hub_publicar('cerebro_ds', jsonb_build_object(
  'estado', 'amarillo',
  'motivo', 'Cerebro creado el 20/12/2026: pendiente de su primera pasada (lunes 21/12, 8:47)',
  'modo', 'SOMBRA',
  'ultima_pasada', null,
  'tipo_pasada', null,
  'proxima_pasada', '2026-12-21T07:47:00Z',
  'frentes', '[]'::jsonb,
  'arreglos_7d', 0,
  'prs_abiertos', 0,
  'esperan_ok', '[]'::jsonb
), 'cerebro-deporte-seguro');
