-- 23/12/2026 · onboarding-arestora. Documentos que son un enlace oficial (BOE) y página donde comprobar si siguen vigentes; trámites de «he recibido».
alter table public.documentos
  add column enlace text check (enlace ~ '^https://'),
  add column comprobar text check (comprobar ~ '^https://');
alter table public.tramites add column compromiso boolean not null default true; -- false: solo acredita que se ha recibido y leído

create or replace function public.aceptar_tramite(p_id uuid) returns void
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
  values (t.id, auth.uid(), case when t.compromiso then 'He leído «' || d.nombre || '», lo entiendo y me comprometo a cumplirlo.' else 'He recibido y leído «' || d.nombre || '».' end, d.nombre, d.ruta, v_huella, auth.uid())
  on conflict do nothing;
end $$;

insert into public.documentos (nombre, ruta, tipo, categoria, para, capsulas, archivo, orden, enlace, comprobar) values
('Convenio colectivo de consultoría (XIX, 2025-2027)','docs/Convenio-consultoria.pdf','BOE','Normativa y protocolos','{matriz}','{C12}',false,30,'https://www.boe.es/boe/dias/2025/04/16/pdfs/BOE-A-2025-7766.pdf','https://www.boe.es/buscar/doc.php?id=BOE-A-2025-7766'),
('Tablas salariales del convenio (actualización 2026)','docs/Convenio-tablas.pdf','BOE','Normativa y protocolos','{matriz}','{C12}',false,40,'https://www.boe.es/boe/dias/2026/04/24/pdfs/BOE-A-2026-9024.pdf','https://www.boe.es/buscar/doc.php?id=BOE-A-2026-9024'),
('Protección de datos','docs/Proteccion-de-datos.pdf','PDF','Normativa y protocolos','{matriz}','{C15}',false,50,null,null),
('Ficha de información de riesgos del puesto','docs/PRL-Ficha-informacion-riesgos.pdf','PDF','Prevención de riesgos laborales','{matriz}','{C15}',false,10,null,null),
('Evaluación de riesgos del puesto','docs/PRL-Evaluacion-riesgos-puesto.pdf','PDF','Prevención de riesgos laborales','{matriz}','{C15}',false,20,null,null);

update public.tramites set documento_id = (select id from public.documentos where ruta = 'docs/Proteccion-de-datos.pdf') where nombre = 'Confidencialidad y protección de datos' and documento_id is null;
insert into public.tramites (nombre, tipo, descripcion, documento_id, para, orden, compromiso) values
('Ficha de información de riesgos de tu puesto','aceptar','Qué riesgos tiene tu puesto y cómo se evitan.',(select id from public.documentos where ruta = 'docs/PRL-Ficha-informacion-riesgos.pdf'),'{matriz}',42,false),
('Evaluación de riesgos de tu puesto','aceptar','El resultado de la evaluación de prevención en lo que afecta a tu puesto.',(select id from public.documentos where ruta = 'docs/PRL-Evaluacion-riesgos-puesto.pdf'),'{matriz}',44,false);
