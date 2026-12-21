-- 22/12/2026 · Panel «cerebro_red»: Cerebro de la Red Back to Win en el Hub (toda su comunicación con Juancho).
-- Lo publica cada pasada del Cerebro (manual: red-back-to-win/cerebro/CEREBRO-RED.md, §7):
--   select public.hub_publicar('cerebro_red', <datos>, 'Cerebro de la Red BTW · diaria');
-- Va con la herramienta «red-btw» del catálogo. Se ve en cerebro.html?c=cerebro_red.
-- Contrato común de cerebros (20261222_hub_panel_cerebro_mkt.sql). Solo recuentos y estados: sin datos de psicólogos ni de clientes.
insert into public.hub_paneles_app (panel, app) values ('cerebro_red', 'red-btw')
on conflict (panel) do update set app = excluded.app;
