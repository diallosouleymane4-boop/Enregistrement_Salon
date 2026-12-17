-- SALON DABA PLUS : schéma (à exécuter en premier dans Supabase > SQL Editor)
create extension if not exists pgcrypto;

create table if not exists public.clients (
  id               uuid primary key default gen_random_uuid(),            -- identifiant unique
  nom              varchar(100) not null check (length(trim(nom)) > 0),
  prenom           varchar(100) not null check (length(trim(prenom)) > 0),
  telephone        varchar(20)  not null unique check (telephone ~ '^\+?[0-9]{8,15}$'),
  email            varchar(150) check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  service          varchar(150),
  date_inscription timestamptz  not null default now()                    -- date et heure automatiques
);
create index if not exists idx_clients_date on public.clients (date_inscription desc);
create index if not exists idx_clients_nom  on public.clients (lower(nom), lower(prenom));
-- Évolutions futures : ajouter ici les tables rendez_vous / visites avec client_id references clients(id).
