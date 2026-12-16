-- 15/12/2026 · Usuarios y accesos del Arestora Hub (ver docs/ESTADO.md).
-- El Hub deja de ser solo de Juancho. Administran él y María José Chouza; cada administrador da
-- acceso al Hub, a cada herramienta y, dentro de cada herramienta, a las partes que decida.
-- Las cuentas de inicio de sesión siguen siendo las de Supabase `captacion-arestora`, pero el acceso
-- al Hub va aparte del de Radar: estar en el Hub no da acceso a Radar ni al revés.

-- 1. Quién entra en el Hub
create table if not exists public.hub_usuarios (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null default '',
  rol text not null default 'usuario' check (rol in ('admin','usuario')),
  activo boolean not null default true,
  creado timestamptz not null default now(),
  creado_por text not null default '',
  ultimo_acceso timestamptz
);
alter table public.hub_usuarios enable row level security;

-- 2. Qué herramienta alimenta cada panel, y las partes («secciones») de cada herramienta
create table if not exists public.hub_paneles_app (
  panel text primary key,
  app text not null
);
alter table public.hub_paneles_app enable row level security;

create table if not exists public.hub_secciones (
  app text not null,
  seccion text not null,
  nombre text not null,
  descripcion text not null default '',
  panel text,              -- panel cuyos datos protege (null: solo permiso de acción o de tablas)
  llaves text[],           -- llaves de datos de ese panel; null con panel = el panel entero
  orden int not null default 100,
  primary key (app, seccion)
);
alter table public.hub_secciones enable row level security;

-- 3. Accesos concedidos. secciones null = todas las partes de esa herramienta.
create table if not exists public.hub_accesos (
  usuario uuid not null references public.hub_usuarios(id) on delete cascade,
  app text not null,
  secciones text[],
  concedido_por text not null default '',
  concedido_en timestamptz not null default now(),
  primary key (usuario, app)
);
alter table public.hub_accesos enable row level security;

-- 4. Registro de cambios (quién dio o quitó qué y cuándo)
create table if not exists public.hub_registro (
  id bigserial primary key,
  cuando timestamptz not null default now(),
  quien text not null,
  usuario text,
  accion text not null,
  detalle jsonb
);
alter table public.hub_registro enable row level security;

-- Nunca sin un administrador activo
create or replace function public.hub_exige_un_admin() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if (tg_op = 'DELETE' and old.rol = 'admin' and old.activo)
     or (tg_op = 'UPDATE' and old.rol = 'admin' and old.activo and (new.rol <> 'admin' or not new.activo)) then
    if (select count(*) from public.hub_usuarios where rol = 'admin' and activo and id <> old.id) = 0 then
      raise exception 'El Hub no puede quedarse sin ningún administrador activo';
    end if;
  end if;
  return coalesce(new, old);
end $$;
drop trigger if exists hub_exige_un_admin on public.hub_usuarios;
create trigger hub_exige_un_admin before update or delete on public.hub_usuarios
for each row execute function public.hub_exige_un_admin();

-- Funciones de permiso
create or replace function public.hub_es_admin() returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.hub_usuarios where id = auth.uid() and activo and rol = 'admin');
$$;

create or replace function public.hub_puede_de(p_uid uuid, p_app text, p_seccion text default null) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists (
    select 1 from public.hub_usuarios u
    where u.id = p_uid and u.activo
      and (u.rol = 'admin'
           or exists (select 1 from public.hub_accesos a
                      where a.usuario = u.id and a.app = p_app
                        and (p_seccion is null or a.secciones is null or p_seccion = any(a.secciones))))
  );
$$;

create or replace function public.hub_puede(p_app text, p_seccion text default null) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select public.hub_puede_de(auth.uid(), p_app, p_seccion);
$$;

-- Lectura de un panel con sus partes recortadas según los accesos de quien lo pide
create or replace function public.hub_panel(p_clave text) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare fila record; v_app text; d jsonb; s record;
begin
  select datos, actualizado, origen into fila from public.hub_paneles where clave = p_clave;
  if not found then return null; end if;
  if public.hub_es_admin() then
    return jsonb_build_object('datos', fila.datos, 'actualizado', fila.actualizado, 'origen', fila.origen);
  end if;
  select app into v_app from public.hub_paneles_app where panel = p_clave;
  if v_app is null or not public.hub_puede(v_app) then return null; end if;
  d := fila.datos;
  for s in select * from public.hub_secciones where app = v_app and panel = p_clave loop
    if not public.hub_puede(v_app, s.seccion) then
      if s.llaves is null then return null; end if;
      d := d - s.llaves;
    end if;
  end loop;
  return jsonb_build_object('datos', d, 'actualizado', fila.actualizado, 'origen', fila.origen);
end $$;

-- Lo que puede hacer la cuenta que ha entrado (y deja anotado su último acceso)
create or replace function public.hub_mis_permisos() returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare u record; apps jsonb;
begin
  select * into u from public.hub_usuarios where id = auth.uid();
  if not found or not u.activo then
    return jsonb_build_object('acceso', false, 'email', (select email from auth.users where id = auth.uid()));
  end if;
  if u.ultimo_acceso is null or now() - u.ultimo_acceso > interval '10 minutes' then
    update public.hub_usuarios set ultimo_acceso = now() where id = u.id;
  end if;
  select coalesce(jsonb_object_agg(app, coalesce(to_jsonb(secciones), '"todas"'::jsonb)), '{}'::jsonb)
    into apps from public.hub_accesos where usuario = u.id;
  return jsonb_build_object('acceso', true, 'id', u.id, 'nombre', u.nombre, 'admin', u.rol = 'admin',
                            'email', (select email from auth.users where id = u.id), 'apps', apps);
end $$;

-- Administración (solo administradores del Hub)
create or replace function public.hub_admin_listar() returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.hub_es_admin() then raise exception 'sin permiso' using errcode = '42501'; end if;
  return jsonb_build_object(
    'usuarios', coalesce((select jsonb_agg(jsonb_build_object(
        'id', u.id, 'email', au.email, 'nombre', u.nombre, 'rol', u.rol, 'activo', u.activo,
        'creado', u.creado, 'creado_por', u.creado_por, 'ultimo_acceso', u.ultimo_acceso,
        'accesos', coalesce((select jsonb_object_agg(a.app, coalesce(to_jsonb(a.secciones), '"todas"'::jsonb))
                             from public.hub_accesos a where a.usuario = u.id), '{}'::jsonb))
        order by u.rol, u.nombre)
      from public.hub_usuarios u join auth.users au on au.id = u.id), '[]'::jsonb),
    'secciones', coalesce((select jsonb_agg(jsonb_build_object('app', app, 'seccion', seccion, 'nombre', nombre,
        'descripcion', descripcion) order by app, orden, seccion) from public.hub_secciones), '[]'::jsonb),
    'registro', coalesce((select jsonb_agg(r order by r.cuando desc) from
        (select cuando, quien, usuario, accion, detalle from public.hub_registro order by cuando desc limit 60) r), '[]'::jsonb)
  );
end $$;

create or replace function public.hub_quien() returns text
language sql stable security definer set search_path to 'public' as $$
  select coalesce(nullif(u.nombre, ''), au.email, 'desconocido')
  from auth.users au left join public.hub_usuarios u on u.id = au.id where au.id = auth.uid();
$$;

create or replace function public.hub_admin_guardar_usuario(p_id uuid, p_nombre text, p_rol text, p_activo boolean)
returns void language plpgsql security definer set search_path to 'public' as $$
declare antes record; v_email text;
begin
  if not public.hub_es_admin() then raise exception 'sin permiso' using errcode = '42501'; end if;
  if p_rol not in ('admin','usuario') then raise exception 'rol no válido'; end if;
  select * into antes from public.hub_usuarios where id = p_id;
  if not found then raise exception 'esa cuenta no está en el Hub'; end if;
  select email into v_email from auth.users where id = p_id;
  update public.hub_usuarios set nombre = coalesce(nullif(btrim(p_nombre), ''), nombre), rol = p_rol, activo = p_activo
   where id = p_id;
  insert into public.hub_registro (quien, usuario, accion, detalle)
  values (public.hub_quien(), v_email, 'cambiar_cuenta', jsonb_build_object(
    'antes', jsonb_build_object('nombre', antes.nombre, 'rol', antes.rol, 'activo', antes.activo),
    'despues', jsonb_build_object('nombre', coalesce(nullif(btrim(p_nombre), ''), antes.nombre), 'rol', p_rol, 'activo', p_activo)));
end $$;

-- p_accesos: {"app": null | ["seccion", ...]}. Sustituye todos los accesos de esa cuenta.
create or replace function public.hub_admin_guardar_accesos(p_id uuid, p_accesos jsonb)
returns void language plpgsql security definer set search_path to 'public' as $$
declare k text; v jsonb; antes jsonb; v_email text;
begin
  if not public.hub_es_admin() then raise exception 'sin permiso' using errcode = '42501'; end if;
  if not exists (select 1 from public.hub_usuarios where id = p_id) then raise exception 'esa cuenta no está en el Hub'; end if;
  if jsonb_typeof(coalesce(p_accesos, '{}'::jsonb)) <> 'object' then raise exception 'formato no válido'; end if;
  select email into v_email from auth.users where id = p_id;
  select coalesce(jsonb_object_agg(app, coalesce(to_jsonb(secciones), '"todas"'::jsonb)), '{}'::jsonb)
    into antes from public.hub_accesos where usuario = p_id;
  delete from public.hub_accesos where usuario = p_id;
  for k, v in select * from jsonb_each(coalesce(p_accesos, '{}'::jsonb)) loop
    if btrim(k) = '' then continue; end if;
    insert into public.hub_accesos (usuario, app, secciones, concedido_por)
    values (p_id, k,
            case when v is null or jsonb_typeof(v) <> 'array' then null
                 else array(select jsonb_array_elements_text(v)) end,
            public.hub_quien());
  end loop;
  insert into public.hub_registro (quien, usuario, accion, detalle)
  values (public.hub_quien(), v_email, 'cambiar_accesos', jsonb_build_object('antes', antes, 'despues', coalesce(p_accesos, '{}'::jsonb)));
end $$;

-- Permisos de ejecución
revoke all on function public.hub_puede_de(uuid,text,text) from public, anon, authenticated;
revoke all on function public.hub_exige_un_admin() from public, anon, authenticated;
revoke all on function public.hub_es_admin() from public, anon;
revoke all on function public.hub_puede(text,text) from public, anon;
revoke all on function public.hub_panel(text) from public, anon;
revoke all on function public.hub_mis_permisos() from public, anon;
revoke all on function public.hub_admin_listar() from public, anon;
revoke all on function public.hub_quien() from public, anon;
revoke all on function public.hub_admin_guardar_usuario(uuid,text,text,boolean) from public, anon;
revoke all on function public.hub_admin_guardar_accesos(uuid,jsonb) from public, anon;
grant execute on function public.hub_es_admin(), public.hub_puede(text,text), public.hub_panel(text),
  public.hub_mis_permisos(), public.hub_admin_listar(), public.hub_quien(),
  public.hub_admin_guardar_usuario(uuid,text,text,boolean), public.hub_admin_guardar_accesos(uuid,jsonb)
  to authenticated;

-- Lectura directa de las tablas nuevas: cada uno lo suyo; administradores, todo
drop policy if exists hub_usuarios_ver on public.hub_usuarios;
create policy hub_usuarios_ver on public.hub_usuarios for select to authenticated using (id = auth.uid() or public.hub_es_admin());
drop policy if exists hub_accesos_ver on public.hub_accesos;
create policy hub_accesos_ver on public.hub_accesos for select to authenticated using (usuario = auth.uid() or public.hub_es_admin());
drop policy if exists hub_secciones_ver on public.hub_secciones;
create policy hub_secciones_ver on public.hub_secciones for select to authenticated using (true);
drop policy if exists hub_paneles_app_ver on public.hub_paneles_app;
create policy hub_paneles_app_ver on public.hub_paneles_app for select to authenticated using (true);
drop policy if exists hub_registro_ver on public.hub_registro;
create policy hub_registro_ver on public.hub_registro for select to authenticated using (public.hub_es_admin());

-- Lo que ya existía pasa de «administrador de Radar» a permisos del Hub
drop policy if exists hub_paneles_ver on public.hub_paneles;
create policy hub_paneles_ver on public.hub_paneles for select to authenticated using (public.hub_es_admin());

drop policy if exists hub_meta_horarios_ver on public.hub_meta_horarios;
create policy hub_meta_horarios_ver on public.hub_meta_horarios for select to authenticated using (public.hub_puede('publicidad','campanas'));
drop policy if exists hub_meta_cambios_ver on public.hub_meta_cambios;
create policy hub_meta_cambios_ver on public.hub_meta_cambios for select to authenticated using (public.hub_puede('publicidad','campanas'));
drop policy if exists hub_avisos_cerrados_admin on public.hub_avisos_cerrados;
create policy hub_avisos_cerrados_admin on public.hub_avisos_cerrados for select to authenticated using (public.hub_es_admin());

drop policy if exists ci_videos_admin on public.ci_videos;
create policy ci_videos_admin on public.ci_videos for all to authenticated
  using (public.hub_puede('comunicacion-interna','videos') or public.hub_puede('comunicacion-interna','envios'))
  with check (public.hub_puede('comunicacion-interna','videos'));
drop policy if exists ci_colecciones_admin on public.ci_colecciones;
create policy ci_colecciones_admin on public.ci_colecciones for all to authenticated
  using (public.hub_puede('comunicacion-interna','videos') or public.hub_puede('comunicacion-interna','envios'))
  with check (public.hub_puede('comunicacion-interna','videos'));
drop policy if exists ci_personas_admin on public.ci_personas;
create policy ci_personas_admin on public.ci_personas for all to authenticated
  using (public.hub_puede('comunicacion-interna','personas') or public.hub_puede('comunicacion-interna','envios')
         or public.hub_puede('comunicacion-interna','indicadores'))
  with check (public.hub_puede('comunicacion-interna','personas'));
drop policy if exists ci_envios_admin on public.ci_envios;
create policy ci_envios_admin on public.ci_envios for all to authenticated
  using (public.hub_puede('comunicacion-interna','envios')) with check (public.hub_puede('comunicacion-interna','envios'));
drop policy if exists ci_indicadores_admin on public.ci_indicadores;
create policy ci_indicadores_admin on public.ci_indicadores for all to authenticated
  using (public.hub_puede('comunicacion-interna','indicadores')) with check (public.hub_puede('comunicacion-interna','indicadores'));
drop policy if exists ci_mediciones_admin on public.ci_mediciones;
create policy ci_mediciones_admin on public.ci_mediciones for all to authenticated
  using (public.hub_puede('comunicacion-interna','indicadores')) with check (public.hub_puede('comunicacion-interna','indicadores'));

drop policy if exists ci_videos_admin_sel on storage.objects;
create policy ci_videos_admin_sel on storage.objects for select to authenticated
  using (bucket_id = 'ci-videos' and (public.hub_puede('comunicacion-interna','videos') or public.hub_puede('comunicacion-interna','envios')));
drop policy if exists ci_videos_admin_ins on storage.objects;
create policy ci_videos_admin_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'ci-videos' and public.hub_puede('comunicacion-interna','videos'));
drop policy if exists ci_videos_admin_upd on storage.objects;
create policy ci_videos_admin_upd on storage.objects for update to authenticated
  using (bucket_id = 'ci-videos' and public.hub_puede('comunicacion-interna','videos'));
drop policy if exists ci_videos_admin_del on storage.objects;
create policy ci_videos_admin_del on storage.objects for delete to authenticated
  using (bucket_id = 'ci-videos' and public.hub_puede('comunicacion-interna','videos'));

-- Cerrar avisos y relanzar lecturas: ahora con las cuentas del Hub
create or replace function public.hub_cerrar_aviso(p_panel text, p_que text, p_motivo text default null)
returns void language plpgsql security definer set search_path to 'public' as $$
declare v_app text;
begin
  select app into v_app from public.hub_paneles_app where panel = p_panel;
  if not (public.hub_es_admin() or (v_app is not null and public.hub_puede(v_app, 'decisiones'))) then
    raise exception 'sin permiso' using errcode = '42501';
  end if;
  if coalesce(btrim(p_panel),'') = '' or coalesce(btrim(p_que),'') = '' then raise exception 'faltan datos'; end if;
  insert into public.hub_avisos_cerrados (panel, que, motivo, cerrado_por)
  values (p_panel, btrim(p_que), p_motivo, public.hub_quien() || ' (Hub)')
  on conflict (panel, lower(btrim(que))) do nothing;
  update public.hub_paneles set datos = datos where clave = p_panel;
end $$;

do $$
declare src text;
begin
  select pg_get_functiondef('public.hub_actualizar_todo'::regproc) into src;
  if position('if not public.es_admin() then' in src) > 0 then
    execute replace(src, 'if not public.es_admin() then', 'if not public.hub_es_admin() then');
  end if;
end $$;

-- Mapa de paneles y partes de cada herramienta
insert into public.hub_paneles_app (panel, app) values
  ('tareas','tareas-programadas'), ('publicidad','publicidad'), ('geo','visibilidad-ia'),
  ('ranking','ranking-rrhh'), ('ranking_cifras','ranking-rrhh'), ('red','red-btw'),
  ('lab','panel-lab'), ('seller','seller-panel'), ('odoo','odoo')
on conflict (panel) do update set app = excluded.app;

insert into public.hub_secciones (app, seccion, nombre, descripcion, panel, llaves, orden) values
  ('publicidad','resultados','Resultados','Resumen y resultados de las campañas','publicidad', array['resumen','resultados','por','actualizado'], 10),
  ('publicidad','plan','Plan y estrategia','Plan, estrategia, lo hecho y avisos del gestor','publicidad', array['plan','estrategia','hecho','avisos'], 20),
  ('publicidad','decisiones','Lo que espera decisión','Propuestas que esperan un OK','publicidad', array['esperan_ok'], 30),
  ('publicidad','campanas','Manejar campañas','Encender, parar y cambiar el presupuesto de las campañas de Meta', null, null, 40),
  ('publicidad','leads','Leads de Meta','Nombre, empresa y fecha de los leads (se lee de arestora-meta-leads)', null, null, 50),
  ('odoo','facturacion','Facturación','Facturado del mes, mes anterior y objetivo','odoo', array['facturado_mes','facturado_mes_detalle','facturado_mes_anterior','mes_anterior','objetivo_mes','dia','dias_mes','mes'], 10),
  ('odoo','comercial','Comercial','Oportunidades, presupuestos abiertos y sin comercial','odoo', array['oportunidades_mes','propuestas_abiertas','sin_asignar'], 20),
  ('odoo','cobros','Cobros','Vencido por cobrar','odoo', array['vencido_por_cobrar'], 30),
  ('odoo','decisiones','Avisos de Odoo','Avisos que esperan a dirección','odoo', array['esperan_ok'], 40),
  ('tareas-programadas','fichas','Estado de las tareas','Inventario y estado de cada tarea programada','tareas', array['fichas','nota','ultima_revision'], 10),
  ('tareas-programadas','decisiones','Lo que espera decisión','Avisos que esperan un OK y botón «Ya está resuelto»','tareas', array['esperan_ok','esperan_ok_caducados'], 20),
  ('visibilidad-ia','decisiones','Lo que espera decisión','Propuestas que esperan un OK','geo', array['esperan_ok'], 10),
  ('ranking-rrhh','decisiones','Lo que espera decisión','Pasos que esperan un OK','ranking', array['esperan_ok'], 10),
  ('ranking-rrhh','participacion','Participación','Cifras de participación del ranking','ranking_cifras', null, 20),
  ('red-btw','pendientes','Pendientes de la Red','Lo que la Red tiene pendiente de revisar','red', array['pendientes'], 10),
  ('panel-lab','decisiones','Pendientes del Lab','Lo que necesita OK o revisión','lab', array['pendientes'], 10),
  ('seller-panel','pendientes','Propuestas del Seller','Propuestas que esperan un OK','seller', array['pendientes'], 10),
  ('comunicacion-interna','videos','Vídeos','Biblioteca, colecciones y subida de vídeos', null, null, 10),
  ('comunicacion-interna','envios','Envíos','Enviar vídeos por correo y ver quién los abre', null, null, 20),
  ('comunicacion-interna','personas','Personas','Alta y grupos de destinatarios', null, null, 30),
  ('comunicacion-interna','indicadores','Indicadores','Indicadores de dirección y de cada persona', null, null, 40)
on conflict (app, seccion) do update set nombre = excluded.nombre, descripcion = excluded.descripcion,
  panel = excluded.panel, llaves = excluded.llaves, orden = excluded.orden;

-- Administradores iniciales (decisión de Juancho, 15/12/2026): Juancho y María José Chouza
insert into public.hub_usuarios (id, nombre, rol, activo, creado_por)
select id, 'Juancho', 'admin', true, 'migración 15/12/2026' from auth.users where email = 'juancho@grupoarestora.com'
on conflict (id) do update set rol = 'admin', activo = true;
insert into public.hub_usuarios (id, nombre, rol, activo, creado_por)
select id, 'María José Chouza', 'admin', true, 'migración 15/12/2026' from auth.users where email = 'mariachouza@grupoarestora.com'
on conflict (id) do update set rol = 'admin', activo = true;
insert into public.hub_registro (quien, usuario, accion, detalle)
values ('Claude (migración)', 'juancho@grupoarestora.com, mariachouza@grupoarestora.com', 'alta_administradores',
        '{"motivo":"Decisión de Juancho del 15/12/2026"}');
