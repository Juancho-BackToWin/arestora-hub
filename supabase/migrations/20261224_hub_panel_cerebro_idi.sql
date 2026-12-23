-- 24/12/2026 · Panel «cerebro_idi»: Cerebro I+D+i (registros del informe anual y recolector de los ordenadores).
-- Contrato común de cerebros. Sin importes, claves ni datos de clientes.
insert into public.hub_paneles_app (panel, app) values ('cerebro_idi', 'cerebro-idi')
on conflict (panel) do update set app = excluded.app;
