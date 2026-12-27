-- Hoy cualquier usuario puede ponerse is_official = true en su propia fila de
-- sala_creators (las políticas "insert own" y "update own" no limitan columnas)
-- y con eso accede al admin. Desde ahora solo el servidor o el editor SQL pueden.
-- Sin SECURITY DEFINER: current_user debe ser el rol que hace la escritura.

create or replace function public.sala_protect_official()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      new.is_official := false;
    else
      new.is_official := old.is_official;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists sala_protect_official_trg on public.sala_creators;
create trigger sala_protect_official_trg
  before insert or update on public.sala_creators
  for each row execute function public.sala_protect_official();
