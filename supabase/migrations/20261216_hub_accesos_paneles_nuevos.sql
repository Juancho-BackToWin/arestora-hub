-- 16/12/2026 · Paneles y llaves nuevos del 15-16/12 dentro de los permisos del Hub.
-- leads y leads_web (posibles empresas de Meta y de la web) van con Publicidad; el panel «webs» no se
-- asigna a ninguna herramienta, así que solo lo ve administración.
insert into public.hub_paneles_app (panel, app) values ('leads','publicidad'), ('leads_web','publicidad')
on conflict (panel) do update set app = excluded.app;

insert into public.hub_secciones (app, seccion, nombre, descripcion, panel, llaves, orden) values
  ('publicidad','leads','Leads de Meta','Leads de Meta y posibles empresas que llegan por Meta','leads', null, 50),
  ('publicidad','leads_web','Leads de la web','Posibles empresas, candidatos y descargas que llegan por la web','leads_web', null, 60)
on conflict (app, seccion) do update set nombre = excluded.nombre, descripcion = excluded.descripcion,
  panel = excluded.panel, llaves = excluded.llaves, orden = excluded.orden;

update public.hub_secciones set llaves = array['plan','estrategia','hecho','avisos','comparativa_externo']
 where app = 'publicidad' and seccion = 'plan';
update public.hub_secciones set llaves = array['oportunidades_mes','propuestas_abiertas','sin_asignar','oportunidades_abiertas','presupuestos_aceptados_mes']
 where app = 'odoo' and seccion = 'comercial';
