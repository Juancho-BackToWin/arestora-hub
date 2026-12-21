-- 22/12/2026 · Panel «cerebro_mkt»: Cerebro de marketing en el Hub (toda su comunicación con Juancho).
-- Lo publica cada pasada del Cerebro (diaria, semanal, mensual) y la tarea «Meta orgánico · producción»:
--   select public.hub_publicar('cerebro_mkt', <datos>, 'cerebro-marketing');
-- Va con la herramienta «cerebro-marketing» del catálogo. Se ve en cerebro.html?c=cerebro_mkt.
-- Contrato común de cerebros (el de cerebro_ds, ampliado; todos los campos nuevos son opcionales):
--   estado 'verde'|'amarillo'|'rojo' · motivo · modo · ultima_pasada · tipo_pasada · proxima_pasada
--   frentes [{id,nombre,estado,nota}] · arreglos_7d · prs_abiertos · esperan_ok [{que,por_que,desde}]
--   resumen (texto llano) · objetivos [{id,nombre,valor,meta,estado,progreso_pct,nota}]
--   hecho [{fecha,que,canal,por_que}] · aprendido [{que,evidencia,aplica_a}]
--   ganadoras [{canal,pieza,por_que,enlace}] · patrones_virales [{canal,patron,fuente,estado}]
--   decisiones [{id,que,evalua,estado}] · proximo [{cuando,que}]
-- Sin datos de clientes no autorizados, sin importes de clientes, sin datos de personas.
insert into public.hub_paneles_app (panel, app) values ('cerebro_mkt', 'cerebro-marketing')
on conflict (panel) do update set app = excluded.app;
