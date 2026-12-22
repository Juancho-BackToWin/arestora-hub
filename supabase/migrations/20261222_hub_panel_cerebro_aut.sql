-- 22/12/2026 · Panel «cerebro_aut»: Cerebro de Autoridad (menciones y enlaces de terceros).
-- Manual: arestora-marketing/autoridad/CEREBRO-AUTORIDAD.md, §12. Contrato común de cerebros. Sin correos ni nombres de personas.
insert into public.hub_paneles_app (panel, app) values ('cerebro_aut', 'cerebro-autoridad')
on conflict (panel) do update set app = excluded.app;
