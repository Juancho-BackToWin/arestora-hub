-- ============================================================================
-- Onboarding Arestora · curso por cápsulas con test, repaso y certificado
-- 10/12/2026 · Proyecto Supabase `captacion-arestora` (el mismo del Hub)
-- NO SE HA EJECUTADO. La ejecuta Juancho (o Claude con su OK) en el editor SQL.
-- ============================================================================
--
-- QUÉ RESUELVE
-- ------------
-- La página public/onboarding.html del Hub: cápsulas de vídeo (modo cápsula y
-- modo «todo seguido»), test final con aprobado al 80 %, banco de preguntas
-- aleatorio, repaso solo de las cápsulas falladas, bloqueo al segundo suspenso
-- hasta hablar con el responsable, autovaloración aparte (no puntúa),
-- certificado y registro de quién termina, cuándo y con qué nota.
--
-- QUÉ SE COPIA DE DEPORTE SEGURO (repo backtowin-chatbot) Y QUÉ NO
-- ---------------------------------------------------------------
-- · Se copia el CRITERIO, no el código: Deporte Seguro es Next.js/React con
--   otro proyecto de Supabase y sus propias puertas (club, menor, rol); el Hub
--   es HTML estático. Se reimplementa aquí lo que funcionó allí:
--   - vídeos en un bucket PRIVADO servidos con URL firmada (20261011000405);
--   - corrección del test EN SERVIDOR: el navegador manda qué opción eligió,
--     nunca si acertó, y nunca recibe la respuesta correcta (20260912000010);
--   - intentos como evidencia: una vez entregado, un intento no se toca;
--   - tramo de contenido (contenido_desde_s / contenido_hasta_s) para el modo
--     «todo seguido» sin portadas ni cierres intermedios.
--
-- POR QUÉ LAS PREGUNTAS VIVEN AQUÍ Y NO EN EL REPOSITORIO
-- -------------------------------------------------------
-- El repositorio del Hub es público. Un banco de preguntas con sus respuestas en
-- un JSON público es un test que se aprueba leyendo GitHub. Por eso
-- onb_preguntas no tiene ninguna política de lectura salvo para administración,
-- y el test lo reparte y lo corrige una función.
--
-- QUIÉN ENTRA
-- -----------
-- Cada persona en formación es un usuario de auth (usuario y contraseña, como
-- en el Hub) con una fila en onb_participantes. NO se le crea fila en
-- `perfiles`: así no ve nada de Radar ni de los paneles del Hub (las políticas
-- de esas tablas exigen perfil activo / es_admin()).
--
-- ORDEN DE LOS BLOQUES
--   1. Tablas         2. Seguridad (RLS)          3. Funciones internas
--   4. Funciones de la persona en formación       5. Funciones de administración
--   6. Panel del Hub («Te necesita»)              7. Almacenamiento de vídeos
--   8. Cápsulas del curso y preguntas de C2       9. Comprobaciones
-- Idempotente: se puede volver a ejecutar.
-- ============================================================================

begin;

-- ── 1. Tablas ───────────────────────────────────────────────────────────────

-- Una cápsula del curso. Sin vídeo subido (video_path nulo) no se exige ni
-- entra en el test: el curso se puede abrir con las cápsulas que ya existan.
create table if not exists public.onb_capsulas (
  clave              text primary key,                 -- 'C01' … 'C12'
  bloque             integer not null,
  bloque_titulo      text not null,
  orden              integer not null,
  titulo             text not null,
  resumen            text,
  -- null = para todos. Si no, solo para esos perfiles (bloque 5 por perfil).
  perfiles           text[],
  video_path         text,                             -- ruta en el bucket `onboarding`
  vtt_path           text,
  poster_path        text,
  duracion_s         integer check (duracion_s is null or duracion_s > 0),
  contenido_desde_s  numeric(7,2),
  contenido_hasta_s  numeric(7,2),
  -- Preguntas de esta cápsula que entran en cada test (se sortean del banco).
  preguntas_test     integer not null default 2 check (preguntas_test >= 0),
  activa             boolean not null default true,
  version            text not null default 'v1',
  actualizado        timestamptz not null default now(),
  check (contenido_desde_s is null or contenido_hasta_s is null
         or (contenido_desde_s >= 0 and contenido_hasta_s > contenido_desde_s))
);

create table if not exists public.onb_preguntas (
  id            uuid primary key default gen_random_uuid(),
  capsula_clave text not null references public.onb_capsulas(clave) on update cascade,
  enunciado     text not null,
  opciones      jsonb not null check (jsonb_typeof(opciones) = 'array' and jsonb_array_length(opciones) between 2 and 5),
  correcta      integer not null,
  -- Se enseña solo al aprobar (en el repaso no, para que el banco aguante).
  explicacion   text,
  activa        boolean not null default true,
  creada        timestamptz not null default now(),
  check (correcta >= 0 and correcta < jsonb_array_length(opciones))
);
create index if not exists onb_preguntas_capsula_idx on public.onb_preguntas (capsula_clave) where activa;
-- La semilla de C2 se reconoce por su enunciado: así se puede reejecutar.
create unique index if not exists onb_preguntas_enunciado_uidx on public.onb_preguntas (capsula_clave, enunciado);

create table if not exists public.onb_participantes (
  user_id            uuid primary key references auth.users(id) on delete cascade,
  nombre             text not null,
  email              text,
  perfil             text not null default 'oficina' check (perfil in ('oficina', 'consultor', 'delegado')),
  responsable_nombre text,
  responsable_email  text,
  alta               timestamptz not null default now(),
  activo             boolean not null default true,
  -- Segundo suspenso: bloqueado hasta que el responsable hable con la persona.
  bloqueado          boolean not null default false,
  bloqueado_desde    timestamptz,
  -- [{fecha, por, nota}] cada vez que se desbloquea.
  desbloqueos        jsonb not null default '[]'
);

create table if not exists public.onb_vistas (
  user_id               uuid not null references public.onb_participantes(user_id) on delete cascade,
  capsula_clave         text not null references public.onb_capsulas(clave) on update cascade,
  max_s                 numeric(8,2) not null default 0,
  completada_at         timestamptz,          -- primera vez que la terminó
  ultima_completada_at  timestamptz,          -- la última (cuenta para el repaso)
  veces                 integer not null default 0,
  ultima_at             timestamptz not null default now(),
  primary key (user_id, capsula_clave)
);

-- Un intento del test. Mientras está en curso guarda qué preguntas le tocaron
-- y en qué orden se le enseñaron las opciones; al entregar se corrige y ya no
-- se toca (lo impide el disparador onb_intento_inmutable).
create table if not exists public.onb_intentos (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references public.onb_participantes(user_id) on delete cascade,
  numero             integer not null,
  -- [{id, capsula, orden:[índices originales en el orden mostrado]}]
  preguntas          jsonb not null,
  -- [{id, capsula, elegida, acertada}] (sin enunciado: si se corrige una errata,
  -- la evidencia no arrastra el texto viejo).
  respuestas         jsonb,
  aciertos           integer,
  total              integer,
  nota               numeric(5,2),
  aprobado           boolean,
  capsulas_falladas  text[],
  empezado           timestamptz not null default now(),
  entregado          timestamptz,
  unique (user_id, numero)
);

create table if not exists public.onb_autovaloraciones (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.onb_participantes(user_id) on delete cascade,
  respuestas  jsonb not null,
  creada      timestamptz not null default now()
);

create table if not exists public.onb_certificados (
  codigo      text primary key,
  user_id     uuid not null unique references public.onb_participantes(user_id) on delete cascade,
  intento_id  uuid not null references public.onb_intentos(id),
  nombre      text not null,
  nota        numeric(5,2) not null,
  emitido     timestamptz not null default now()
);

comment on table public.onb_capsulas is 'Cápsulas del curso de onboarding (página onboarding.html del Hub). Sin video_path no se exigen ni entran en el test.';
comment on table public.onb_preguntas is 'Banco del test de onboarding. Nadie lo lee desde la web salvo administración: el test lo reparte y corrige onb_empezar_test / onb_entregar_test.';
comment on table public.onb_participantes is 'Personas en formación. Sin fila en perfiles: no ven Radar ni los paneles del Hub.';
comment on table public.onb_intentos is 'Intentos del test. Entregado = evidencia: no se modifica.';

create or replace function public.onb_intento_inmutable()
returns trigger language plpgsql set search_path = public as $$
begin
  if old.entregado is not null then
    raise exception 'Un intento entregado no se modifica';
  end if;
  return new;
end $$;
drop trigger if exists onb_intento_inmutable on public.onb_intentos;
create trigger onb_intento_inmutable before update on public.onb_intentos
  for each row execute function public.onb_intento_inmutable();

-- ── 2. Seguridad (RLS) ──────────────────────────────────────────────────────
-- Todo se escribe por funciones. La web solo lee lo suyo; administración, todo.

alter table public.onb_capsulas         enable row level security;
alter table public.onb_preguntas        enable row level security;
alter table public.onb_participantes    enable row level security;
alter table public.onb_vistas           enable row level security;
alter table public.onb_intentos         enable row level security;
alter table public.onb_autovaloraciones enable row level security;
alter table public.onb_certificados     enable row level security;

create or replace function public.onb_es_participante()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from onb_participantes where user_id = auth.uid() and activo);
$$;

drop policy if exists onb_capsulas_leer on public.onb_capsulas;
create policy onb_capsulas_leer on public.onb_capsulas for select to authenticated
  using (public.onb_es_participante() or public.es_admin());
drop policy if exists onb_capsulas_admin on public.onb_capsulas;
create policy onb_capsulas_admin on public.onb_capsulas for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

drop policy if exists onb_preguntas_admin on public.onb_preguntas;
create policy onb_preguntas_admin on public.onb_preguntas for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

drop policy if exists onb_participantes_leer on public.onb_participantes;
create policy onb_participantes_leer on public.onb_participantes for select to authenticated
  using (user_id = auth.uid() or public.es_admin());

drop policy if exists onb_vistas_leer on public.onb_vistas;
create policy onb_vistas_leer on public.onb_vistas for select to authenticated
  using (user_id = auth.uid() or public.es_admin());

drop policy if exists onb_intentos_leer on public.onb_intentos;
create policy onb_intentos_leer on public.onb_intentos for select to authenticated
  using (user_id = auth.uid() or public.es_admin());

drop policy if exists onb_autovaloraciones_leer on public.onb_autovaloraciones;
create policy onb_autovaloraciones_leer on public.onb_autovaloraciones for select to authenticated
  using (user_id = auth.uid() or public.es_admin());

drop policy if exists onb_certificados_leer on public.onb_certificados;
create policy onb_certificados_leer on public.onb_certificados for select to authenticated
  using (user_id = auth.uid() or public.es_admin());

-- ── 3. Funciones internas ───────────────────────────────────────────────────

-- Cápsulas que se le exigen a una persona: activas, con vídeo y de su perfil.
create or replace function public.onb_capsulas_de(p_user uuid)
returns setof public.onb_capsulas language sql stable security definer set search_path = public as $$
  select c.* from onb_capsulas c
  join onb_participantes p on p.user_id = p_user
  where c.activa and c.video_path is not null
    and (c.perfiles is null or p.perfil = any(c.perfiles))
  order by c.bloque, c.orden;
$$;

-- Estado completo de una persona. Es la única fuente de verdad de qué puede
-- hacer: la página solo pinta lo que devuelve.
create or replace function public.onb_estado_de(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p           onb_participantes;
  ultimo      onb_intentos;
  en_curso    uuid;
  suspensos   integer;
  caps        jsonb;
  pendientes  integer;
  repaso      text[] := '{}';
  repaso_pend text[] := '{}';
  cert        onb_certificados;
  autov       boolean;
  hay_banco   boolean;
  fase        text;
begin
  select * into p from onb_participantes where user_id = p_user;
  if not found then return null; end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'clave', c.clave, 'bloque', c.bloque, 'bloque_titulo', c.bloque_titulo,
           'orden', c.orden, 'titulo', c.titulo, 'resumen', c.resumen,
           'video_path', c.video_path, 'vtt_path', c.vtt_path, 'poster_path', c.poster_path,
           'duracion_s', c.duracion_s,
           'contenido_desde_s', c.contenido_desde_s, 'contenido_hasta_s', c.contenido_hasta_s,
           'max_s', coalesce(v.max_s, 0),
           'completada', v.completada_at is not null,
           'ultima_completada_at', v.ultima_completada_at)
         order by c.bloque, c.orden), '[]'::jsonb),
         count(*) filter (where v.completada_at is null)
    into caps, pendientes
  from onb_capsulas_de(p_user) c
  left join onb_vistas v on v.user_id = p_user and v.capsula_clave = c.clave;

  select id into en_curso from onb_intentos
   where user_id = p_user and entregado is null order by empezado desc limit 1;
  select * into ultimo from onb_intentos
   where user_id = p_user and entregado is not null order by entregado desc limit 1;
  select count(*) into suspensos from onb_intentos
   where user_id = p_user and entregado is not null and not aprobado;
  select * into cert from onb_certificados where user_id = p_user;
  select exists(select 1 from onb_autovaloraciones where user_id = p_user) into autov;
  select exists(select 1 from onb_preguntas q join onb_capsulas_de(p_user) c on c.clave = q.capsula_clave
                where q.activa and c.preguntas_test > 0) into hay_banco;

  -- Repaso: cápsulas falladas en el último suspenso que aún no se han vuelto a ver.
  if ultimo.id is not null and not ultimo.aprobado then
    repaso := coalesce(ultimo.capsulas_falladas, '{}');
    select coalesce(array_agg(x), '{}') into repaso_pend
    from unnest(repaso) x
    where not exists (select 1 from onb_vistas v
                      where v.user_id = p_user and v.capsula_clave = x
                        and v.ultima_completada_at > ultimo.entregado);
  end if;

  fase := case
    when cert.codigo is not null and autov            then 'certificado'
    when cert.codigo is not null                      then 'autovaloracion'
    when p.bloqueado                                  then 'bloqueado'
    when en_curso is not null                         then 'test_en_curso'
    when jsonb_array_length(caps) = 0                 then 'sin_capsulas'
    when pendientes > 0                               then 'viendo'
    when cardinality(repaso_pend) > 0                 then 'repaso'
    when not hay_banco                                then 'sin_preguntas'
    else 'test_disponible' end;

  return jsonb_build_object(
    'participante', jsonb_build_object('nombre', p.nombre, 'perfil', p.perfil,
                     'responsable_nombre', p.responsable_nombre, 'alta', p.alta),
    'fase', fase,
    'capsulas', caps,
    'pendientes', pendientes,
    'repaso', to_jsonb(repaso),
    'repaso_pendiente', to_jsonb(repaso_pend),
    'suspensos', suspensos,
    'intento_en_curso', en_curso,
    'ultimo_intento', case when ultimo.id is null then null else jsonb_build_object(
        'numero', ultimo.numero, 'nota', ultimo.nota, 'aprobado', ultimo.aprobado,
        'entregado', ultimo.entregado, 'capsulas_falladas', to_jsonb(ultimo.capsulas_falladas)) end,
    'certificado', case when cert.codigo is null then null else jsonb_build_object(
        'codigo', cert.codigo, 'nombre', cert.nombre, 'nota', cert.nota, 'emitido', cert.emitido) end,
    'autovaloracion_hecha', autov,
    'bloqueado_desde', p.bloqueado_desde
  );
end $$;

-- ── 4. Funciones de la persona en formación ─────────────────────────────────

create or replace function public.onb_mi_estado()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not onb_es_participante() then
    raise exception 'No estás dado de alta en el onboarding' using errcode = '42501';
  end if;
  return onb_estado_de(auth.uid());
end $$;

-- Avance del vídeo. La página lo manda cada ~15 s y al terminar. Una cápsula
-- cuenta como vista al llegar al 90 % de su duración (la del vídeo si la tabla
-- aún no la tiene).
create or replace function public.onb_avance(p_capsula text, p_segundo numeric, p_duracion numeric, p_terminada boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  c   onb_capsulas;
  dur numeric;
  v   onb_vistas;
begin
  if not onb_es_participante() then
    raise exception 'No estás dado de alta en el onboarding' using errcode = '42501';
  end if;
  select * into c from onb_capsulas_de(auth.uid()) where clave = p_capsula;
  if not found then raise exception 'Cápsula desconocida'; end if;
  dur := coalesce(c.duracion_s, nullif(p_duracion, 0));
  p_segundo := greatest(0, least(coalesce(p_segundo, 0), coalesce(dur, p_segundo)));

  insert into onb_vistas (user_id, capsula_clave, max_s, ultima_at)
  values (auth.uid(), p_capsula, p_segundo, now())
  on conflict (user_id, capsula_clave) do update
    set max_s = greatest(onb_vistas.max_s, excluded.max_s), ultima_at = now()
  returning * into v;

  if p_terminada and dur is not null and p_segundo >= 0.9 * dur then
    update onb_vistas
       set completada_at = coalesce(completada_at, now()),
           ultima_completada_at = now(),
           veces = veces + 1
     where user_id = auth.uid() and capsula_clave = p_capsula
    returning * into v;
  end if;
  return jsonb_build_object('max_s', v.max_s, 'completada', v.completada_at is not null);
end $$;

-- Reparte el test (o devuelve el que está en curso, con las mismas preguntas:
-- abandonar y volver a empezar no cambia el sorteo).
create or replace function public.onb_empezar_test()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  est   jsonb;
  it    onb_intentos;
  sel   jsonb;
  n     integer;
begin
  if not onb_es_participante() then
    raise exception 'No estás dado de alta en el onboarding' using errcode = '42501';
  end if;
  est := onb_estado_de(auth.uid());

  select * into it from onb_intentos
   where user_id = auth.uid() and entregado is null order by empezado desc limit 1;

  if it.id is null then
    if est->>'fase' <> 'test_disponible' then
      raise exception 'El test no está disponible todavía (%)', est->>'fase';
    end if;
    -- Por cada cápsula exigida, `preguntas_test` preguntas al azar de su banco;
    -- y las opciones de cada una, también barajadas.
    select jsonb_agg(jsonb_build_object('id', q.id, 'capsula', q.capsula_clave,
             'orden', (select jsonb_agg(i order by random())
                       from generate_series(0, jsonb_array_length(q.opciones) - 1) i))
             order by random())
      into sel
    from (
      select q.*, row_number() over (partition by q.capsula_clave order by random()) rn, c.preguntas_test
      from onb_preguntas q join onb_capsulas_de(auth.uid()) c on c.clave = q.capsula_clave
      where q.activa
    ) q
    where q.rn <= q.preguntas_test;

    if sel is null then raise exception 'No hay preguntas en el banco'; end if;
    select coalesce(max(numero), 0) + 1 into n from onb_intentos where user_id = auth.uid();
    insert into onb_intentos (user_id, numero, preguntas) values (auth.uid(), n, sel) returning * into it;
  end if;

  -- Lo que ve la persona: enunciado y opciones en el orden sorteado, cada una
  -- con su índice original. Nunca la correcta.
  return jsonb_build_object(
    'intento', it.id, 'numero', it.numero,
    'preguntas', (
      select jsonb_agg(jsonb_build_object(
               'id', q.id, 'enunciado', q.enunciado,
               'opciones', (select jsonb_agg(jsonb_build_object('i', o::int, 'texto', q.opciones->>(o::int)) order by k)
                            from jsonb_array_elements_text(e->'orden') with ordinality as t(o, k)))
             order by pos)
      from jsonb_array_elements(it.preguntas) with ordinality as x(e, pos)
      join onb_preguntas q on q.id = (e->>'id')::uuid));
end $$;

-- Corrige en servidor. p_respuestas: {"<id de pregunta>": <índice original elegido>}.
-- Pregunta sin contestar = fallo (el total lo pone el servidor).
create or replace function public.onb_entregar_test(p_intento uuid, p_respuestas jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  it        onb_intentos;
  resp      jsonb;
  ac        integer;
  tot       integer;
  nt        numeric;
  ok        boolean;
  fall      text[];
  susp      integer;
  codigo    text;
  p         onb_participantes;
begin
  if not onb_es_participante() then
    raise exception 'No estás dado de alta en el onboarding' using errcode = '42501';
  end if;
  select * into it from onb_intentos where id = p_intento and user_id = auth.uid() for update;
  if not found then raise exception 'Intento desconocido'; end if;
  if it.entregado is not null then raise exception 'Este intento ya está entregado'; end if;

  select jsonb_agg(jsonb_build_object('id', q.id, 'capsula', q.capsula_clave,
           'elegida', (p_respuestas->>(q.id::text))::int,
           'acertada', coalesce((p_respuestas->>(q.id::text))::int = q.correcta, false)) order by pos)
    into resp
  from jsonb_array_elements(it.preguntas) with ordinality as x(e, pos)
  join onb_preguntas q on q.id = (e->>'id')::uuid;

  select count(*) filter (where (r->>'acertada')::boolean), count(*),
         coalesce(array_agg(distinct r->>'capsula') filter (where not (r->>'acertada')::boolean), '{}')
    into ac, tot, fall
  from jsonb_array_elements(resp) r;

  nt := round(100.0 * ac / greatest(tot, 1), 2);
  ok := nt >= 80;

  update onb_intentos
     set respuestas = resp, aciertos = ac, total = tot, nota = nt, aprobado = ok,
         capsulas_falladas = case when ok then '{}' else fall end, entregado = now()
   where id = it.id;

  select * into p from onb_participantes where user_id = auth.uid();
  if ok then
    codigo := 'ARE-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    insert into onb_certificados (codigo, user_id, intento_id, nombre, nota)
    values (codigo, auth.uid(), it.id, p.nombre, nt)
    on conflict (user_id) do nothing;
  else
    select count(*) into susp from onb_intentos
     where user_id = auth.uid() and entregado is not null and not aprobado;
    -- Segundo suspenso (y cada suspenso después de un desbloqueo): bloqueo
    -- hasta que el responsable hable con la persona.
    if susp >= 2 then
      update onb_participantes set bloqueado = true, bloqueado_desde = now() where user_id = auth.uid();
    end if;
  end if;

  perform onb_publicar_panel();

  return jsonb_build_object(
    'nota', nt, 'aciertos', ac, 'total', tot, 'aprobado', ok,
    'capsulas_falladas', to_jsonb(case when ok then '{}'::text[] else fall end),
    -- Al aprobar se enseñan las explicaciones; al suspender, solo qué cápsulas repasar.
    'explicaciones', case when ok then (
        select jsonb_agg(jsonb_build_object('enunciado', q.enunciado,
                 'correcta', q.opciones->>q.correcta, 'explicacion', q.explicacion,
                 'acertada', (r->>'acertada')::boolean))
        from jsonb_array_elements(resp) r join onb_preguntas q on q.id = (r->>'id')::uuid)
      else null end,
    'estado', onb_estado_de(auth.uid()));
end $$;

create or replace function public.onb_guardar_autovaloracion(p_respuestas jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not onb_es_participante() then
    raise exception 'No estás dado de alta en el onboarding' using errcode = '42501';
  end if;
  if jsonb_typeof(p_respuestas) <> 'object' then raise exception 'Formato no válido'; end if;
  insert into onb_autovaloraciones (user_id, respuestas) values (auth.uid(), p_respuestas);
  return onb_estado_de(auth.uid());
end $$;

-- Verificación pública del certificado (la usa onboarding-certificado.html con
-- ?c=CÓDIGO). Solo devuelve nombre, fecha y curso: nada de la nota.
create or replace function public.onb_verificar_certificado(p_codigo text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('valido', true, 'nombre', nombre, 'emitido', emitido,
                            'curso', 'Onboarding Grupo Arestora')
  from onb_certificados where codigo = upper(trim(p_codigo));
$$;

-- ── 5. Funciones de administración ─────────────────────────────────────────

-- La cuenta se crea antes en Supabase (Authentication → Add user, con su
-- contraseña). Esto solo la da de alta en el curso.
create or replace function public.onb_alta_participante(
  p_email text, p_nombre text, p_perfil text default 'oficina',
  p_responsable_nombre text default null, p_responsable_email text default null)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare uid uuid;
begin
  if not es_admin() then raise exception 'Solo administración' using errcode = '42501'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(p_email));
  if uid is null then
    raise exception 'No existe ninguna cuenta con ese correo. Créala primero en Supabase (Authentication → Add user).';
  end if;
  insert into onb_participantes (user_id, nombre, email, perfil, responsable_nombre, responsable_email)
  values (uid, trim(p_nombre), lower(trim(p_email)), p_perfil, p_responsable_nombre, p_responsable_email)
  on conflict (user_id) do update
    set nombre = excluded.nombre, perfil = excluded.perfil, activo = true,
        responsable_nombre = excluded.responsable_nombre, responsable_email = excluded.responsable_email;
  perform onb_publicar_panel();
  return jsonb_build_object('user_id', uid);
end $$;

create or replace function public.onb_baja_participante(p_user uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not es_admin() then raise exception 'Solo administración' using errcode = '42501'; end if;
  update onb_participantes set activo = false where user_id = p_user;
  perform onb_publicar_panel();
end $$;

-- Tras la conversación con el responsable. Queda anotado quién, cuándo y qué.
create or replace function public.onb_desbloquear(p_user uuid, p_nota text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not es_admin() then raise exception 'Solo administración' using errcode = '42501'; end if;
  if coalesce(trim(p_nota), '') = '' then raise exception 'Anota qué se habló con la persona'; end if;
  update onb_participantes
     set bloqueado = false, bloqueado_desde = null,
         desbloqueos = desbloqueos || jsonb_build_array(jsonb_build_object(
           'fecha', now(), 'por', (select nombre from perfiles where id = auth.uid()), 'nota', trim(p_nota)))
   where user_id = p_user;
  perform onb_publicar_panel();
end $$;

-- Seguimiento: una fila por persona con todo lo que pide el registro.
create or replace function public.onb_seguimiento()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not es_admin() then raise exception 'Solo administración' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'user_id', p.user_id, 'nombre', p.nombre, 'email', p.email, 'perfil', p.perfil,
      'responsable_nombre', p.responsable_nombre, 'responsable_email', p.responsable_email,
      'alta', p.alta, 'activo', p.activo, 'bloqueado', p.bloqueado, 'bloqueado_desde', p.bloqueado_desde,
      'desbloqueos', p.desbloqueos,
      'fase', e->>'fase',
      'capsulas_total', jsonb_array_length(e->'capsulas'),
      'capsulas_vistas', jsonb_array_length(e->'capsulas') - (e->>'pendientes')::int,
      'intentos', (select coalesce(jsonb_agg(jsonb_build_object('numero', i.numero, 'nota', i.nota,
                     'aprobado', i.aprobado, 'entregado', i.entregado, 'capsulas_falladas', i.capsulas_falladas)
                     order by i.numero), '[]') from onb_intentos i where i.user_id = p.user_id and i.entregado is not null),
      'certificado', e->'certificado',
      'autovaloracion', (select a.respuestas from onb_autovaloraciones a where a.user_id = p.user_id order by a.creada desc limit 1),
      'ultima_actividad', (select max(v.ultima_at) from onb_vistas v where v.user_id = p.user_id))
      order by p.activo desc, p.alta desc)
    from onb_participantes p, lateral onb_estado_de(p.user_id) e), '[]'::jsonb);
end $$;

-- ── 6. Panel del Hub («Te necesita» y «Cómo va») ───────────────────────────
-- Panel `onboarding` en hub_paneles con el contrato del maestro del Hub:
-- datos.esperan_ok = [{que}] para cada persona bloqueada por segundo suspenso.
create or replace function public.onb_publicar_panel()
returns void language plpgsql security definer set search_path = public as $$
declare d jsonb;
begin
  select jsonb_build_object(
    'participantes', count(*) filter (where p.activo),
    'certificados',  count(c.codigo) filter (where p.activo),
    'bloqueados',    count(*) filter (where p.activo and p.bloqueado),
    'esperan_ok', coalesce(jsonb_agg(jsonb_build_object('que',
        'Onboarding: ' || p.nombre || ' ha suspendido el test por segunda vez. Que ' ||
        coalesce(p.responsable_nombre, 'su responsable') || ' hable con la persona y la desbloquee'))
      filter (where p.activo and p.bloqueado), '[]'::jsonb))
  into d
  from onb_participantes p left join onb_certificados c on c.user_id = p.user_id;
  perform hub_publicar('onboarding', d, 'onboarding');
end $$;

-- Permisos: nada para anónimos salvo verificar un certificado.
revoke all on function public.onb_es_participante()                         from public, anon;
revoke all on function public.onb_capsulas_de(uuid)                         from public, anon, authenticated;
revoke all on function public.onb_estado_de(uuid)                           from public, anon, authenticated;
revoke all on function public.onb_publicar_panel()                          from public, anon, authenticated;
revoke all on function public.onb_mi_estado()                               from public, anon;
revoke all on function public.onb_avance(text, numeric, numeric, boolean)   from public, anon;
revoke all on function public.onb_empezar_test()                            from public, anon;
revoke all on function public.onb_entregar_test(uuid, jsonb)                from public, anon;
revoke all on function public.onb_guardar_autovaloracion(jsonb)             from public, anon;
revoke all on function public.onb_alta_participante(text, text, text, text, text) from public, anon;
revoke all on function public.onb_baja_participante(uuid)                   from public, anon;
revoke all on function public.onb_desbloquear(uuid, text)                   from public, anon;
revoke all on function public.onb_seguimiento()                             from public, anon;
grant execute on function public.onb_es_participante()                       to authenticated;
grant execute on function public.onb_mi_estado()                             to authenticated;
grant execute on function public.onb_avance(text, numeric, numeric, boolean) to authenticated;
grant execute on function public.onb_empezar_test()                          to authenticated;
grant execute on function public.onb_entregar_test(uuid, jsonb)              to authenticated;
grant execute on function public.onb_guardar_autovaloracion(jsonb)           to authenticated;
grant execute on function public.onb_alta_participante(text, text, text, text, text) to authenticated;
grant execute on function public.onb_baja_participante(uuid)                 to authenticated;
grant execute on function public.onb_desbloquear(uuid, text)                 to authenticated;
grant execute on function public.onb_seguimiento()                           to authenticated;
grant execute on function public.onb_verificar_certificado(text)             to anon, authenticated;

-- ── 7. Almacenamiento de vídeos ─────────────────────────────────────────────
-- Bucket PRIVADO `onboarding`: mp4, vtt y jpg. Lo leen (con URL firmada de 3 h)
-- las personas dadas de alta y administración; sube solo administración.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('onboarding', 'onboarding', false, 209715200, array['video/mp4', 'text/vtt', 'image/jpeg'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists onb_videos_leer on storage.objects;
create policy onb_videos_leer on storage.objects for select to authenticated
  using (bucket_id = 'onboarding' and (public.onb_es_participante() or public.es_admin()));
drop policy if exists onb_videos_subir on storage.objects;
create policy onb_videos_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'onboarding' and public.es_admin());
drop policy if exists onb_videos_cambiar on storage.objects;
create policy onb_videos_cambiar on storage.objects for update to authenticated
  using (bucket_id = 'onboarding' and public.es_admin());

-- ── 8. Cápsulas del curso y preguntas de C2 ────────────────────────────────
-- Estructura aprobada por Juancho el 10/12/2026. Sin vídeo todavía: cada
-- cápsula se activa sola al rellenar video_path y duracion_s.
insert into public.onb_capsulas (clave, bloque, bloque_titulo, orden, titulo, resumen, preguntas_test) values
  ('C01', 1, 'De dónde venimos',           1, 'Cómo funciona este onboarding',       'Qué vas a ver, cómo se evalúa y qué pasa al terminar.', 0),
  ('C02', 1, 'De dónde venimos',           2, 'Historia e hitos',                    'De Boiro en 2009 a hoy: cómo hemos crecido y por qué.', 2),
  ('C03', 2, 'Quiénes somos',              1, 'ADN, método y cómo hablamos',          'Alto rendimiento aplicado a personas y organizaciones.', 2),
  ('C04', 3, 'Cómo estamos organizados',   1, 'Organigrama',                          'Sociedades, equipo, sede de Boiro, delegados y consultores homologados.', 2),
  ('C05', 4, 'Qué hacemos',                1, 'Selección y headhunting',              'TMS: cómo seleccionamos.', 2),
  ('C06', 4, 'Qué hacemos',                2, 'PAMEE y absentismo',                   'Nuestro programa para reducir el absentismo.', 2),
  ('C07', 4, 'Qué hacemos',                3, 'Formación y Escuela Arestora',         'Formación para empresas y Escuela Arestora.', 2),
  ('C08', 4, 'Qué hacemos',                4, 'Arestora Seguro y sus sellos',         'Protección de la infancia y la adolescencia.', 2),
  ('C09', 4, 'Qué hacemos',                5, 'Back to Win y la Red',                 'Nuestro método de vuelta al deporte.', 2),
  ('C10', 4, 'Qué hacemos',                6, 'Innovation Lab',                       'Investigación e innovación.', 2),
  ('C11', 4, 'Qué hacemos',                7, 'Maritime y Peritaje',                  'Sector marítimo-pesquero y peritaje.', 2),
  ('C12', 5, 'Cómo trabajamos aquí',       1, 'Herramientas y circuitos',             'Odoo, presupuestos@, teléfono, de lead a proyecto, confidencialidad, marca y reseñas.', 3)
on conflict (clave) do nothing;

-- Preguntas de C2 a partir de datos verificados (grupoarestora.com y Juancho,
-- 10/12/2026; ver historia-arestora-datos). Las demás cápsulas se rellenan
-- cuando su guion tenga el OK.
insert into public.onb_preguntas (capsula_clave, enunciado, opciones, correcta, explicacion) values
  ('C02', '¿Dónde y cuándo nace Grupo Arestora?',
   '["En Madrid, en 2015","En Boiro (Galicia), en 2009, en plena crisis","En Vigo, en 2012"]', 1,
   'Grupo Arestora nace en Boiro en 2009, en plena crisis, y su sede sigue allí.'),
  ('C02', '¿Qué idea está en el origen de Arestora?',
   '["Ofrecer el catálogo de servicios más amplio del sector","Llevar al trabajo con personas y organizaciones los estándares del alto rendimiento deportivo","Especializarse solo en administración pública"]', 1,
   'Una lesión apartó al fundador de la primera división y su carrera siguió en la empresa con la misma premisa: si no mejoras, empeoras.'),
  ('C02', 'En Arestora, ¿cómo nace una línea de servicio nueva?',
   '["De un catálogo que se decide cada año","De un problema real que plantea un cliente, y sigue viva porque lo resuelve para otros","De lo que ofrece la competencia"]', 1,
   'No se crean servicios por catálogo: cada línea nace de un problema real de un cliente.'),
  ('C02', '¿Cuándo sale Arestora de Galicia por primera vez?',
   '["En 2010, a Málaga, Valencia y Madrid","En 2020, a Portugal","En 2026, con Back to Win"]', 0,
   'Solo un año después de nacer, en 2010, con Málaga, Valencia y Madrid.'),
  ('C02', '¿Qué dos marcas nuevas llegan en 2026?',
   '["PAMEE y Arestora Formación","Arestora Seguro y Back to Win","Maritime y Peritaje"]', 1,
   'En 2026 llegan Arestora Seguro (protección de la infancia y la adolescencia) y Back to Win; en septiembre arranca además el Innovation Lab.')
on conflict (capsula_clave, enunciado) do nothing;

commit;

-- ── 9. Comprobaciones (solo lectura) ───────────────────────────────────────
-- 1 · 12 cápsulas y 5 preguntas de C2:
--   select count(*) from onb_capsulas;  select count(*) from onb_preguntas;
-- 2 · Bucket privado:
--   select id, public from storage.buckets where id = 'onboarding';
-- 3 · Ninguna política deja leer las preguntas a quien no es admin:
--   select policyname, cmd, qual from pg_policies where tablename = 'onb_preguntas';
-- 4 · El panel existe en el Hub:
--   select public.onb_publicar_panel(); select clave, datos from hub_paneles where clave = 'onboarding';
