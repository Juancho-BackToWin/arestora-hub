-- 28/12/2026 · onboarding-arestora. Un administrador no podía guardar su propia ficha: «grupo» solo se rellenaba para quien no es administrador.
create or replace function public.fichas_propia_normalizar() returns trigger language plpgsql security definer set search_path to 'public' as $function$
begin
  if not es_admin() then
    new.grupo := coalesce((select tipo from perfiles where id = auth.uid()), 'matriz');
    new.publicada := false;
    if tg_op = 'INSERT' then new.orden := 100; else new.orden := old.orden; end if;
  elsif new.grupo is null then
    new.grupo := coalesce((select tipo from perfiles where id = new.user_id), 'matriz');
  end if;
  return new;
end $function$;
