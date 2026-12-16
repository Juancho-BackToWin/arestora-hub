-- «Enviármelo a mí»: ficha de la dirección en ci_personas para enviarse cualquier vídeo.
-- No aparece en Personas, grupos ni indicadores, y sus envíos no cuentan en las estadísticas.
alter table public.ci_personas add column if not exists es_direccion boolean not null default false;
