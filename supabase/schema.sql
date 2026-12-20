-- SC REAL ESTATE — esquema inicial do CRM
-- Executar uma vez no SQL Editor do projeto Supabase.
-- As tabelas sensíveis têm Row Level Security (RLS) ativa.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text unique,
  role text not null default 'consultant' check (role in ('master','consultant')),
  created_at timestamptz not null default now()
);

create or replace function public.create_profile_for_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
    new.email,
    'consultant'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_sc on auth.users;
create trigger on_auth_user_created_sc
after insert on auth.users
for each row execute procedure public.create_profile_for_new_user();

create or replace function public.sc_is_master()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'master'
  );
$$;

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  purpose text not null check (purpose in ('Compra','Arrendamento','Empreendimentos Exclusivos')),
  municipality text not null,
  typology text,
  price numeric(14,2) not null check (price >= 0),
  area_m2 numeric(10,2) check (area_m2 is null or area_m2 >= 0),
  energy_certificate text,
  photo_url text,
  description text,
  is_published boolean not null default false,
  owner_id uuid not null default auth.uid() references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  interest text not null,
  message text,
  source text not null default 'website',
  consent boolean not null default false,
  consent_at timestamptz,
  status text not null default 'novo'
    check (status in ('novo','em_acompanhamento','fechado','sem_conversao')),
  assigned_to uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create index if not exists properties_public_idx on public.properties (is_published, created_at desc);
create index if not exists properties_owner_idx on public.properties (owner_id);
create index if not exists leads_assigned_idx on public.leads (assigned_to, created_at desc);
create index if not exists leads_created_idx on public.leads (created_at desc);

alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.leads enable row level security;

drop policy if exists "profiles_read_self_or_master" on public.profiles;
create policy "profiles_read_self_or_master" on public.profiles
for select to authenticated
using (id = (select auth.uid()) or public.sc_is_master());

drop policy if exists "properties_read_published_or_owned" on public.properties;
create policy "properties_read_published_or_owned" on public.properties
for select to anon, authenticated
using (
  is_published = true
  or (auth.uid() is not null and (owner_id = (select auth.uid()) or public.sc_is_master()))
);

drop policy if exists "properties_insert_owner_or_master" on public.properties;
create policy "properties_insert_owner_or_master" on public.properties
for insert to authenticated
with check (owner_id = (select auth.uid()) or public.sc_is_master());

drop policy if exists "properties_update_owner_or_master" on public.properties;
create policy "properties_update_owner_or_master" on public.properties
for update to authenticated
using (owner_id = (select auth.uid()) or public.sc_is_master())
with check (owner_id = (select auth.uid()) or public.sc_is_master());

drop policy if exists "properties_delete_owner_or_master" on public.properties;
create policy "properties_delete_owner_or_master" on public.properties
for delete to authenticated
using (owner_id = (select auth.uid()) or public.sc_is_master());

drop policy if exists "leads_public_insert_with_consent" on public.leads;
create policy "leads_public_insert_with_consent" on public.leads
for insert to anon, authenticated
with check (consent = true and assigned_to is null and status = 'novo');

drop policy if exists "leads_read_assigned_or_master" on public.leads;
create policy "leads_read_assigned_or_master" on public.leads
for select to authenticated
using (assigned_to = (select auth.uid()) or public.sc_is_master());

drop policy if exists "leads_update_assigned_or_master" on public.leads;
create policy "leads_update_assigned_or_master" on public.leads
for update to authenticated
using (assigned_to = (select auth.uid()) or public.sc_is_master())
with check (assigned_to = (select auth.uid()) or public.sc_is_master());

-- Privilégios mínimos; as políticas RLS continuam a controlar as linhas.
grant usage on schema public to anon, authenticated;
grant select on public.properties to anon, authenticated;
grant insert (name, phone, email, interest, message, source, consent, consent_at)
  on public.leads to anon, authenticated;
grant select, update on public.leads to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.properties to authenticated;

-- Depois de criar a conta da pessoa responsável em Authentication > Users,
-- promover essa conta a Master executando a instrução indicada no README.
