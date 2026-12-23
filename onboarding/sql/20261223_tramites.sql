-- 23/12/2026 · Proyecto onboarding-arestora. Trámites de la acogida: leer y aceptar aquí, o hacer fuera (solo «gestionado», sin datos).
create table public.tramites (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (length(btrim(nombre)) > 0),
  tipo text not null check (tipo in ('aceptar','externo')),
  descripcion text not null default '',
  documento_id uuid references public.documentos(id) on delete restrict,
  para text[] not null check (cardinality(para) > 0 and para <@ array['matriz','seleccion','delegado','consultor']),
  activo boolean not null default false,
  orden int not null default 100,
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now(),
  check (not activo or tipo = 'externo' or documento_id is not null)
);
-- Lo aceptado guarda una copia de qué se aceptó (documento, archivo y su huella). Nadie lo edita: solo entra por las funciones de abajo.
create table public.tramites_estado (
  id uuid primary key default gen_random_uuid(),
  tramite_id uuid not null references public.tramites(id) on delete restrict,
  user_id uuid not null references public.perfiles(id) on delete cascade,
  declaracion text,
  documento_nombre text,
  documento_ruta text,
  documento_huella text,
  fecha timestamptz not null default now(),
  por uuid references public.perfiles(id) on delete set null
);
create unique index tramites_estado_unico on public.tramites_estado (tramite_id, user_id, coalesce(documento_ruta, ''));
create index tramites_estado_user on public.tramites_estado (user_id);

alter table public.tramites enable row level security;
alter table public.tramites_estado enable row level security;
revoke all on public.tramites, public.tramites_estado from anon, authenticated;
grant select, insert, update, delete on public.tramites to authenticated;
grant select on public.tramites_estado to authenticated;

create policy tramites_leer on public.tramites for select to authenticated using (es_admin() or (activo and ve_documento(para)));
create policy tramites_admin_crear on public.tramites for insert to authenticated with check (es_admin());
create policy tramites_admin_editar on public.tramites for update to authenticated using (es_admin()) with check (es_admin());
create policy tramites_admin_borrar on public.tramites for delete to authenticated using (es_admin());
create policy tramites_estado_leer on public.tramites_estado for select to authenticated using (user_id = auth.uid() or es_gestor());

-- ¿Le corresponde a esa persona? (sin la excepción de los gestores, que ven todo)
create function public.le_toca(p_para text[], p_user uuid) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists(select 1 from perfiles p where p.id = p_user and p.activo and (p.tipo = any(p_para) or ('seleccion' = any(p_para) and 'seleccion' = any(p.itinerarios))));
$$;
revoke execute on function public.le_toca(text[], uuid) from public, anon, authenticated;

create function public.aceptar_tramite(p_id uuid) returns void
language plpgsql security definer set search_path to 'public' as $$
declare t tramites; d documentos; v_huella text;
begin
  select * into t from tramites where id = p_id and activo and tipo = 'aceptar';
  if not found or not le_toca(t.para, auth.uid()) then raise exception 'este trámite no te corresponde'; end if;
  select * into d from documentos where id = t.documento_id and archivo and not oculto;
  if not found then raise exception 'el documento aún no está disponible'; end if;
  select o.metadata->>'eTag' into v_huella from storage.objects o where o.bucket_id = 'onboarding' and o.name = d.ruta;
  if not found then raise exception 'el documento aún no está disponible'; end if;
  insert into tramites_estado(tramite_id, user_id, declaracion, documento_nombre, documento_ruta, documento_huella, por)
  values (t.id, auth.uid(), 'He leído «' || d.nombre || '», lo entiendo y me comprometo a cumplirlo.', d.nombre, d.ruta, v_huella, auth.uid())
  on conflict do nothing;
end $$;

create function public.marcar_tramite(p_id uuid, p_user uuid, p_hecho boolean) returns void
language plpgsql security definer set search_path to 'public' as $$
declare t tramites;
begin
  if not es_gestor() or es_red() then raise exception 'sin permiso'; end if;
  select * into t from tramites where id = p_id and tipo = 'externo';
  if not found or not le_toca(t.para, p_user) then raise exception 'ese trámite no le corresponde'; end if;
  if p_hecho then
    insert into tramites_estado(tramite_id, user_id, por) values (t.id, p_user, auth.uid()) on conflict do nothing;
  else
    delete from tramites_estado where tramite_id = t.id and user_id = p_user;
  end if;
end $$;
revoke execute on function public.aceptar_tramite(uuid), public.marcar_tramite(uuid, uuid, boolean) from public, anon;
grant execute on function public.aceptar_tramite(uuid), public.marcar_tramite(uuid, uuid, boolean) to authenticated;

-- Todos nacen como borrador (activo = false): solo los ven los administradores hasta que los activan.
insert into public.tramites (nombre, tipo, descripcion, documento_id, para, orden) values
('Uso del correo, los equipos y las contraseñas','aceptar','Cómo se usan las herramientas de trabajo y cómo se protegen las contraseñas.',null,'{matriz}',10),
('Confidencialidad y protección de datos','aceptar','Cómo tratamos la información de clientes, candidatos y equipo.',null,'{matriz}',20),
('Protocolo de prevención del acoso','aceptar','Qué es, qué vías tienes y cómo se actúa. Se explica en la cápsula C16.',(select id from public.documentos where ruta = 'docs/Protocolo-acoso.pdf'),'{matriz}',30),
('Formación en prevención de riesgos laborales','externo','Se hace fuera de esta web. Tu responsable te indica cuándo y cómo.',null,'{matriz}',40),
('Reconocimiento médico','externo','Se hace fuera de esta web. Tu responsable te indica cómo pedir cita o cómo comunicar que no quieres hacerlo. Aquí nunca se guarda el resultado.',null,'{matriz}',50);
