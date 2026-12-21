-- 22/12/2026 · Cerebros en el Hub (Juancho: «toda la comunicación del cerebro debe ser a través del
-- Hub, en el proyecto en cuestión; si no, no me voy a enterar»).
--
-- 1) Panel nuevo «cerebro_mkt» (Cerebro de marketing de Grupo Arestora), en «Comercial y Marketing
--    Arestora», herramienta «cerebro-marketing».
-- 2) Respuestas desde el Hub: Juancho contesta OK / NO / CAMBIA a lo que espera su OK en la página del
--    cerebro (cerebro.html). La respuesta queda en hub_cerebro_respuestas; el cerebro la lee al empezar
--    su siguiente pasada con hub_cerebro_leer_respuestas(panel) y la ejecuta. Sirve para TODOS los
--    cerebros del Hub (cerebro_ds, cerebro_mkt y los que vengan): mejora aplicada a todos.
--
-- Contrato de datos de un panel de cerebro (todos los campos nuevos son opcionales; el Hub pinta lo
-- que haya). Sin datos de personas, de clientes, de menores ni importes de clientes.
--   estado 'verde'|'amarillo'|'rojo' · motivo · modo · ultima_pasada · tipo_pasada · proxima_pasada
--   resumen          texto llano de 2-4 frases: cómo va y qué toca
--   esperan_ok       [{id, que, porque, coste, desde, si_no_respondes}]   (entra en «Te necesita»)
--   hecho            [{fecha, que, area, decision}]   lo que hizo sin pedir permiso (novedades)
--   decisiones       [{id, area, que, metrica, linea_base, evalua, estado, resultado}]
--   objetivos        [{id, nombre, actual, meta, estado: verde|amarillo|rojo|sin_medir}]
--   frentes          [{id, nombre, estado, nota}]
--   proximos         [{cuando, que}]
--   aprendizajes     [{fecha, que}]
--   respuestas_leidas [{id, respuesta, que_hizo}]   cómo trató tus respuestas del Hub

create table if not exists public.hub_cerebro_respuestas (
  id          bigserial primary key,
  panel       text not null,
  item_id     text,
  que         text not null,
  respuesta   text not null check (respuesta in ('OK','NO','CAMBIA')),
  comentario  text,
  quien       text,
  creado      timestamptz not null default now(),
  leido       timestamptz,
  que_hizo    text
);
alter table public.hub_cerebro_respuestas enable row level security;
-- Sin políticas: solo se entra por las funciones de abajo (y por el SQL de las tareas del cerebro).
create index if not exists hub_cerebro_respuestas_panel on public.hub_cerebro_respuestas (panel, leido);

-- Juancho (o quien tenga permiso de «decisiones» en la app del panel) responde desde el Hub.
create or replace function public.hub_responder_cerebro(p_panel text, p_item_id text, p_que text, p_respuesta text, p_comentario text default null)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_app text; v_id bigint; r text := upper(btrim(coalesce(p_respuesta,'')));
begin
  if coalesce(btrim(p_panel),'') not like 'cerebro\_%' then raise exception 'solo para paneles de cerebro'; end if;
  select app into v_app from public.hub_paneles_app where panel = p_panel;
  if not (public.hub_es_admin() or (v_app is not null and public.hub_puede(v_app, 'decisiones'))) then
    raise exception 'sin permiso' using errcode = '42501';
  end if;
  if r not in ('OK','NO','CAMBIA') then raise exception 'respuesta no válida'; end if;
  if coalesce(btrim(p_que),'') = '' then raise exception 'faltan datos'; end if;
  if r = 'CAMBIA' and coalesce(btrim(p_comentario),'') = '' then raise exception 'di qué hay que cambiar'; end if;
  insert into public.hub_cerebro_respuestas (panel, item_id, que, respuesta, comentario, quien)
  values (p_panel, nullif(btrim(coalesce(p_item_id,'')),''), btrim(p_que), r, nullif(btrim(coalesce(p_comentario,'')),''), public.hub_quien() || ' (Hub)')
  returning id into v_id;
  -- Sale de «Te necesita» al momento: ya está contestado.
  insert into public.hub_avisos_cerrados (panel, que, motivo, cerrado_por)
  values (p_panel, btrim(p_que), 'Respondido ' || r || ' desde el Hub', public.hub_quien() || ' (Hub)')
  on conflict (panel, lower(btrim(que))) do nothing;
  update public.hub_paneles set datos = datos where clave = p_panel;
  return v_id;
end $$;

-- Lo que ya contestó y aún no ha recogido el cerebro (para pintarlo como «Contestado, pendiente de aplicar»).
create or replace function public.hub_cerebro_mis_respuestas(p_panel text)
returns table (id bigint, item_id text, que text, respuesta text, comentario text, creado timestamptz, leido timestamptz, que_hizo text)
language plpgsql stable security definer set search_path = public as $$
declare v_app text;
begin
  select app into v_app from public.hub_paneles_app where panel = p_panel;
  if not (public.hub_es_admin() or (v_app is not null and public.hub_puede(v_app))) then
    raise exception 'sin permiso' using errcode = '42501';
  end if;
  return query select r.id, r.item_id, r.que, r.respuesta, r.comentario, r.creado, r.leido, r.que_hizo
    from public.hub_cerebro_respuestas r where r.panel = p_panel and r.creado > now() - interval '30 days'
    order by r.creado desc limit 50;
end $$;

-- Para las tareas del cerebro (SQL directo con el conector de Supabase): devuelve las respuestas
-- nuevas y las marca como leídas. Después, el cerebro informa de qué hizo con cada una en
-- datos.respuestas_leidas y con update ... set que_hizo.
create or replace function public.hub_cerebro_leer_respuestas(p_panel text)
returns table (id bigint, item_id text, que text, respuesta text, comentario text, quien text, creado timestamptz)
language sql security definer set search_path = public as $$
  update public.hub_cerebro_respuestas r set leido = now()
  where r.panel = p_panel and r.leido is null
  returning r.id, r.item_id, r.que, r.respuesta, r.comentario, r.quien, r.creado;
$$;

revoke all on function public.hub_cerebro_leer_respuestas(text) from public, anon, authenticated;
revoke all on function public.hub_responder_cerebro(text,text,text,text,text) from public, anon;
revoke all on function public.hub_cerebro_mis_respuestas(text) from public, anon;
grant execute on function public.hub_responder_cerebro(text,text,text,text,text) to authenticated;
grant execute on function public.hub_cerebro_mis_respuestas(text) to authenticated;

insert into public.hub_paneles_app (panel, app) values ('cerebro_mkt', 'cerebro-marketing')
on conflict (panel) do update set app = excluded.app;
