-- SALON DABA PLUS : script TOUT-EN-UN (table + sécurité). Peut être relancé sans risque.
create extension if not exists pgcrypto;
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  nom varchar(100) not null check (length(trim(nom)) > 0),
  prenom varchar(100) not null check (length(trim(prenom)) > 0),
  telephone varchar(20) not null unique check (telephone ~ '^\+?[0-9]{8,15}$'),
  email varchar(150) check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  service varchar(150),
  date_inscription timestamptz not null default now()
);
create index if not exists idx_clients_date on public.clients (date_inscription desc);

alter table public.clients enable row level security;
revoke all on public.clients from anon;
grant select, insert, update, delete on public.clients to authenticated;
drop policy if exists admin_all on public.clients;
create policy admin_all on public.clients for all to authenticated using (true) with check (true);

create or replace function public.register_client(p_nom text, p_prenom text, p_telephone text, p_email text, p_service text)
returns json language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  insert into clients (nom, prenom, telephone, email, service)
  values (trim(p_nom), trim(p_prenom), p_telephone, nullif(trim(p_email), ''), nullif(trim(p_service), ''))
  on conflict (telephone) do nothing returning id into v_id;
  return json_build_object('nouveau', v_id is not null);
end $$;
revoke all on function public.register_client from public;
grant execute on function public.register_client to anon, authenticated;
