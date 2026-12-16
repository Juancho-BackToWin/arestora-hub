-- Documento PDF opcional que acompaña a cada vídeo de comunicación interna
-- (p. ej. el plan de trabajo de la charla de fin de año). Vive en el bucket privado ci-videos.
alter table public.ci_videos add column if not exists adjunto text;
alter table public.ci_videos add column if not exists adjunto_nombre text;
comment on column public.ci_videos.adjunto is 'Ruta en el bucket ci-videos del PDF que acompaña al vídeo (se adjunta al correo y se descarga desde el visor)';
comment on column public.ci_videos.adjunto_nombre is 'Nombre con el que se descarga el PDF';
