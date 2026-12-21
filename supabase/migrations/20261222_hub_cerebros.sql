-- 22/12/2026 · Cerebros en el Hub (F18). Orden de Juancho: «toda la comunicación del cerebro debe ser
-- a través del Hub, en el proyecto en cuestión». Vale para todos los cerebros: cerebro_ds (Deporte
-- Seguro), cerebro_mkt (marketing) y cerebro_myp (Mente y Personas), y para los que vengan.
--
-- Contrato de datos v2 de un panel «cerebro_*» (todo lo de v1 sigue valiendo; lo nuevo es opcional):
--   v1: estado verde|amarillo|rojo · motivo · modo SOMBRA|ACTIVO|PAUSA · ultima_pasada · tipo_pasada
--       proxima_pasada (el Hub pone ROJO si pasa de esa hora + 3 h) · frentes [{id,nombre,estado,nota}]
--       arreglos_7d · prs_abiertos · esperan_ok [{que, desde}]
--   v2: proyecto            nombre del proyecto que gobierna
--       resumen             2-4 frases: cómo va y qué hará ahora (lo primero que lee Juancho)
--       objetivos           [{id, nombre, valor, meta, estado verde|amarillo|rojo|sin_medir, fuente, nota}]
--       informe             [{fecha, tipo hecho|decision|evaluacion|aprendizaje|aviso, texto, por_que, enlace}]
--                           (lo más reciente primero, máximo 40: es la bitácora que sustituye a los correos)
--       siguiente           [{texto, cuando}]  lo próximo que va a hacer el Cerebro
--       esperan_ok          además de {que, desde}: id (estable), detalle, para_cuando, opciones (p. ej.
--                           ["OK","No","Cambia"]). Juancho responde desde el Hub (hub_responder) y el
--                           Cerebro lo lee en su siguiente pasada (tabla hub_respuestas).
-- Sin datos de personas, de clientes ni de menores: solo el estado del propio Cerebro.

-- Paneles nuevos y su herramienta (quien tiene acceso a la herramienta ve su Cerebro).
insert into public.hub_paneles_app (panel, app) values
  ('cerebro_mkt', 'cerebro-marketing'),
  ('cerebro_myp', 'mente-y-personas')
on conflict (panel) do update set app = excluded.app;

-- Respuestas de Juancho (o de quien tenga acceso) a lo que pide un Cerebro.
create table if not exists public.hub_respuestas (
  id bigserial primary key,
  panel text not null,
  aviso_id text,
  que text not null,
  respuesta text not null check (respuesta in ('ok','no','cambia')),
  texto text,
  autor text not null,
  creado timestamptz not null default now(),
  leido_en timestamptz,
  leido_por text
);
create index if not exists hub_respuestas_panel on public.hub_respuestas (panel, leido_en);
alter table public.hub_respuestas enable row level security;
drop policy if exists hub_respuestas_admin on public.hub_respuestas;
create policy hub_respuestas_admin on public.hub_respuestas for select using (public.hub_es_admin());

-- Responder desde el Hub. Cierra el aviso para que no vuelva aunque el Cerebro lo republique antes de leerlo.
create or replace function public.hub_responder(p_panel text, p_aviso_id text, p_que text, p_respuesta text, p_texto text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v_app text; v_autor text; v_id bigint;
begin
  if coalesce(btrim(p_panel),'') = '' or coalesce(btrim(p_que),'') = '' then raise exception 'faltan datos'; end if;
  if p_respuesta not in ('ok','no','cambia') then raise exception 'respuesta no válida'; end if;
  if p_respuesta = 'cambia' and coalesce(btrim(p_texto),'') = '' then raise exception 'escribe qué hay que cambiar'; end if;
  select app into v_app from public.hub_paneles_app where panel = p_panel;
  if not (public.hub_es_admin() or (v_app is not null and public.hub_puede(v_app))) then
    raise exception 'sin permiso' using errcode = '42501';
  end if;
  select email into v_autor from auth.users where id = auth.uid();
  insert into public.hub_respuestas (panel, aviso_id, que, respuesta, texto, autor)
  values (p_panel, nullif(btrim(coalesce(p_aviso_id,'')),''), btrim(p_que), p_respuesta, nullif(btrim(coalesce(p_texto,'')),''), coalesce(v_autor, 'desconocido'))
  returning id into v_id;
  insert into public.hub_avisos_cerrados (panel, que, motivo, cerrado_por)
  values (p_panel, btrim(p_que), 'Respondido en el Hub: ' || upper(p_respuesta) || coalesce(' · ' || nullif(btrim(coalesce(p_texto,'')),''), ''), coalesce(v_autor, 'Hub'))
  on conflict (panel, lower(btrim(que))) do nothing;
  update public.hub_paneles set datos = datos where clave = p_panel;
  return jsonb_build_object('id', v_id);
end $$;
revoke all on function public.hub_responder(text,text,text,text,text) from public, anon;
grant execute on function public.hub_responder(text,text,text,text,text) to authenticated;

-- Últimas respuestas de un panel (para que la página del Cerebro enseñe qué se respondió y si ya lo leyó).
create or replace function public.hub_respuestas_de(p_panel text) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare v_app text;
begin
  select app into v_app from public.hub_paneles_app where panel = p_panel;
  if not (public.hub_es_admin() or (v_app is not null and public.hub_puede(v_app))) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(r order by r.creado desc) from (
    select id, aviso_id, que, respuesta, texto, autor, creado, leido_en
    from public.hub_respuestas where panel = p_panel order by creado desc limit 20) r), '[]'::jsonb);
end $$;
revoke all on function public.hub_respuestas_de(text) from public, anon;
grant execute on function public.hub_respuestas_de(text) to authenticated;

-- Para las tareas del Cerebro (rol de servicio): respuestas sin leer y marcarlas leídas.
--   select * from public.hub_respuestas where panel = 'cerebro_myp' and leido_en is null order by creado;
--   update public.hub_respuestas set leido_en = now(), leido_por = 'cerebro' where id in (…);
