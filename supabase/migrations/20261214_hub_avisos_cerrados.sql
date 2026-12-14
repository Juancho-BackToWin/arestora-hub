-- 14/12/2026 · Avisos resueltos y caducados fuera de «Esperan tu OK» (ver docs/ESTADO.md).
create table if not exists public.hub_avisos_cerrados (
  id bigserial primary key,
  panel text not null,
  que text not null,
  motivo text,
  cerrado_en timestamptz not null default now(),
  cerrado_por text not null default 'claude'
);
create unique index if not exists hub_avisos_cerrados_u on public.hub_avisos_cerrados (panel, lower(btrim(que)));
alter table public.hub_avisos_cerrados enable row level security;
drop policy if exists hub_avisos_cerrados_admin on public.hub_avisos_cerrados;
create policy hub_avisos_cerrados_admin on public.hub_avisos_cerrados for select using (public.es_admin());

create or replace function public.hub_filtrar_avisos() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare item jsonb; vivos jsonb := '[]'; caducados jsonb := '[]'; d date;
begin
  if jsonb_typeof(new.datos->'esperan_ok') is distinct from 'array' then return new; end if;
  for item in select * from jsonb_array_elements(new.datos->'esperan_ok') loop
    if exists (select 1 from public.hub_avisos_cerrados c
               where c.panel = new.clave
                 and lower(btrim(c.que)) = lower(btrim(coalesce(item->>'que', item->>'tarea', '')))) then
      continue;
    end if;
    d := null;
    begin d := left(item->>'desde', 10)::date; exception when others then d := null; end;
    if d is not null and d < (now() at time zone 'Europe/Madrid')::date - 14 then
      caducados := caducados || jsonb_build_array(item);
    else
      vivos := vivos || jsonb_build_array(item);
    end if;
  end loop;
  new.datos := jsonb_set(new.datos, '{esperan_ok}', vivos);
  if jsonb_array_length(caducados) > 0 then
    new.datos := jsonb_set(new.datos, '{esperan_ok_caducados}', caducados);
  else
    new.datos := new.datos - 'esperan_ok_caducados';
  end if;
  return new;
end $$;

drop trigger if exists hub_filtrar_avisos on public.hub_paneles;
create trigger hub_filtrar_avisos before insert or update of datos on public.hub_paneles
for each row execute function public.hub_filtrar_avisos();

create or replace function public.hub_cerrar_aviso(p_panel text, p_que text, p_motivo text default null)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.es_admin() then raise exception 'sin permiso' using errcode = '42501'; end if;
  if coalesce(btrim(p_panel),'') = '' or coalesce(btrim(p_que),'') = '' then raise exception 'faltan datos'; end if;
  insert into public.hub_avisos_cerrados (panel, que, motivo, cerrado_por)
  values (p_panel, btrim(p_que), p_motivo, 'Juancho (Hub)')
  on conflict (panel, lower(btrim(que))) do nothing;
  update public.hub_paneles set datos = datos where clave = p_panel;
end $$;
revoke all on function public.hub_cerrar_aviso(text,text,text) from public, anon;
grant execute on function public.hub_cerrar_aviso(text,text,text) to authenticated;
revoke all on function public.hub_filtrar_avisos() from public, anon, authenticated;

-- Limpieza del 14/12/2026: aviso ya resuelto (aprobado el 01/12 10:58 y ejecutado; ABS-1 en pausa).
insert into public.hub_avisos_cerrados (panel, que, motivo)
values ('tareas', 'Pausar ya el anuncio ABS-1 para concentrar lo que queda del límite en AUTO-1 y ABS-2 (0 € extra)',
        'Aprobado el 01/12/2026 10:58 por «Esperan tu OK» y ejecutado; C1 cerrada el 01/12')
on conflict do nothing;
update public.hub_paneles set datos = datos where datos ? 'esperan_ok';
