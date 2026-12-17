-- SALON DABA PLUS : sécurité (à exécuter après schema.sql)
alter table public.clients enable row level security;

-- Les visiteurs (anon) n'ont AUCUN accès direct à la table.
revoke all on public.clients from anon;
-- Seul un utilisateur connecté (le compte admin) lit et gère tout.
drop policy if exists admin_all on public.clients;
create policy admin_all on public.clients for all to authenticated using (true) with check (true);

-- Inscription publique via une fonction sécurisée : insère sans jamais renvoyer de données personnelles.
create or replace function public.register_client(p_nom text, p_prenom text, p_telephone text, p_email text, p_service text)
returns json language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  insert into clients (nom, prenom, telephone, email, service)
  values (trim(p_nom), trim(p_prenom), p_telephone, nullif(trim(p_email), ''), nullif(trim(p_service), ''))
  on conflict (telephone) do nothing
  returning id into v_id;
  return json_build_object('nouveau', v_id is not null);  -- false = fiche déjà existante, aucun doublon
end $$;
revoke all on function public.register_client from public;
grant execute on function public.register_client to anon, authenticated;
