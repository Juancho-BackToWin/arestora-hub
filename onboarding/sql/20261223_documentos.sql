-- 23/12/2026 · Proyecto onboarding-arestora. Catálogo de documentos gestionable desde la web (subir, editar, ocultar, eliminar).
create table public.documentos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (length(btrim(nombre)) > 0),
  ruta text not null unique check (ruta like 'docs/%'),
  tipo text not null,
  categoria text not null check (length(btrim(categoria)) > 0),
  para text[] not null check (cardinality(para) > 0 and para <@ array['matriz','seleccion','delegado','consultor']),
  capsulas text[] not null default '{}',
  oculto boolean not null default false,
  archivo boolean not null default true,
  orden int not null default 100,
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
alter table public.documentos enable row level security;
revoke all on public.documentos from anon;
grant select, insert, update, delete on public.documentos to authenticated;

-- Quién ve un documento: su tipo de acceso, el equipo de selección (itinerario) y los gestores de matriz.
create function public.ve_documento(p_para text[]) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists(select 1 from perfiles p where p.id = auth.uid() and p.activo and (
    p.tipo = any(p_para)
    or ('seleccion' = any(p_para) and 'seleccion' = any(p.itinerarios))
    or (p.tipo = 'matriz' and p.rol in ('responsable','admin'))));
$$;
revoke execute on function public.ve_documento(text[]) from public, anon;
grant execute on function public.ve_documento(text[]) to authenticated;

create policy documentos_leer on public.documentos for select to authenticated using (es_admin() or (not oculto and ve_documento(para)));
create policy documentos_admin_crear on public.documentos for insert to authenticated with check (es_admin());
create policy documentos_admin_editar on public.documentos for update to authenticated using (es_admin()) with check (es_admin());
create policy documentos_admin_borrar on public.documentos for delete to authenticated using (es_admin());

insert into public.documentos (nombre, ruta, tipo, categoria, para, capsulas, archivo, orden) values
('Manual de Acogida','docs/Manual-de-Acogida.pdf','PDF','Conoce Arestora','{matriz}','{C3,C12,C13}',false,10),
('Valores de un/a Arestor','docs/Valores-de-un-Arestor.pdf','PDF','Conoce Arestora','{matriz,delegado,consultor}','{C3}',true,20),
('Protocolo de prevención del acoso (infografía)','docs/Protocolo-acoso-infografia.pdf','PDF','Normativa y protocolos','{matriz,delegado,consultor}','{C16}',false,10),
('Protocolo de prevención y tratamiento del acoso','docs/Protocolo-acoso.pdf','PDF','Normativa y protocolos','{matriz,delegado,consultor}','{C16}',false,20),
('Tipos de procesos de selección','docs/S1-Tipos-de-procesos-de-seleccion.docx','DOCX','Selección · Guías','{seleccion}','{S1}',true,10),
('Mapa de fases del proceso','docs/S2-Mapa-de-fases-del-proceso.png','PNG','Selección · Guías','{seleccion}','{S2}',true,20),
('Herramientas del equipo de selección','docs/S3-Herramientas-del-equipo-de-seleccion.docx','DOCX','Selección · Guías','{seleccion}','{S3}',true,30),
('Expediente de cada proceso (guía)','docs/S4-Expediente-de-cada-proceso.docx','DOCX','Selección · Guías','{seleccion}','{S4}',true,40),
('Prospección en LinkedIn','docs/S5-Prospeccion-LinkedIn.pdf','PDF','Selección · Guías','{seleccion}','{S5}',true,50),
('Formación en selección de personal','docs/Formacion-Seleccion-de-personal.pdf','PDF','Selección · Guías','{seleccion}','{S8}',true,60),
('Profesiograma (plantilla)','docs/S4-Profesiograma-plantilla.docx','DOCX','Selección · Plantillas y listas','{seleccion}','{S4}',true,10),
('Check-list de cribas','docs/S6-Check-list-de-cribas.pdf','PDF','Selección · Plantillas y listas','{seleccion}','{S6}',true,20),
('Guion de preguntas filtro','docs/S7-Guion-preguntas-filtro.pdf','PDF','Selección · Plantillas y listas','{seleccion}','{S7}',true,30),
('Plantilla de informe de valoración','docs/S10-Plantilla-informe-de-valoracion.pdf','PDF','Selección · Plantillas y listas','{seleccion}','{S10}',true,40),
('Manual del PAMEE para consultores externos','docs/red/Manual-PAMEE-consultores-externos.pdf','PDF','PAMEE','{consultor}','{R2,R3,R4,R5,R11}',true,10),
('Estandarización y sistema de reporte','docs/red/Estandarizacion-y-reporte.pdf','PDF','PAMEE','{consultor}','{R8,R9,R10}',true,20),
('Diccionario Arestora PAMEE','docs/red/Diccionario-PAMEE.pdf','PDF','PAMEE','{consultor,delegado}','{R2,R7}',true,30);

-- El archivo sigue la misma regla que su ficha: si está oculto o no es para esa persona, tampoco se descarga con el enlace directo.
alter policy onboarding_leer on storage.objects using (
  bucket_id = 'onboarding' and activo()
  and (name !~~ 'fichas/red/%' or not es_red())
  and (name !~~ 'fichas/borradores/%' or es_admin() or name ~~ ('fichas/borradores/' || (auth.uid())::text || '-%'))
  and (name !~~ 'docs/%' or es_admin() or exists (select 1 from public.documentos d where d.ruta = objects.name))
);
