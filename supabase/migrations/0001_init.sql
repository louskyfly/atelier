-- Atelier — schéma initial
-- À exécuter dans Supabase → SQL Editor, une seule fois.
-- Toutes les tables métier sont protégées par RLS : un compte ne voit que ses lignes.

begin;

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- ---------------------------------------------------------------------------
-- Utilitaires
-- ---------------------------------------------------------------------------

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profils
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  theme text not null default 'light',
  locale text not null default 'fr',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Catalogue d'applications
-- ---------------------------------------------------------------------------

create table if not exists public.apps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  tagline text not null default '',
  description text not null default '',
  url text not null,
  repo text,
  icon_path text,
  category text not null default 'Divers',
  status text not null default 'termine'
    check (status in ('termine', 'en-developpement', 'en-pause', 'abandonne')),
  favorite boolean not null default false,
  language text,
  topics text[] not null default '{}',
  year text,
  launched_at date,
  source_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  search tsvector generated always as (
    to_tsvector('french',
      coalesce(name, '') || ' ' ||
      coalesce(tagline, '') || ' ' ||
      coalesce(description, '') || ' ' ||
      coalesce(category, '') || ' ' ||
      coalesce(array_to_string(topics, ' '), ''))
  ) stored
);

create index if not exists apps_search_idx on public.apps using gin (search);

create index if not exists apps_user_idx on public.apps (user_id) where deleted_at is null;
create index if not exists apps_category_idx on public.apps (user_id, category);
create index if not exists apps_name_trgm_idx on public.apps using gin (name gin_trgm_ops);

-- ---------------------------------------------------------------------------
-- Outils
-- ---------------------------------------------------------------------------

create table if not exists public.tools (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  slug text not null,
  name text not null,
  description text not null default '',
  kind text not null default 'lien',
  config jsonb not null default '{}',
  position integer not null default 0,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, slug)
);

-- ---------------------------------------------------------------------------
-- Prompts et versions
-- ---------------------------------------------------------------------------

create table if not exists public.prompts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text not null default '',
  body text not null default '',
  category text not null default 'Divers',
  tags text[] not null default '{}',
  project_app_id uuid references public.apps (id) on delete set null,
  favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  search tsvector generated always as (
    to_tsvector('french',
      coalesce(title, '') || ' ' ||
      coalesce(description, '') || ' ' ||
      coalesce(body, '') || ' ' ||
      coalesce(array_to_string(tags, ' '), ''))
  ) stored
);

create index if not exists prompts_user_idx on public.prompts (user_id) where deleted_at is null;
create index if not exists prompts_search_idx on public.prompts using gin (search);
create index if not exists prompts_tags_idx on public.prompts using gin (tags);

create table if not exists public.prompt_versions (
  id uuid primary key default gen_random_uuid(),
  prompt_id uuid not null references public.prompts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  body text not null,
  label text,
  created_at timestamptz not null default now()
);

create index if not exists prompt_versions_prompt_idx
  on public.prompt_versions (prompt_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Notes
-- ---------------------------------------------------------------------------

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'Sans titre',
  content jsonb not null default '{}',
  plain_text text not null default '',
  folder text,
  tags text[] not null default '{}',
  favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  search tsvector generated always as (
    to_tsvector('french',
      coalesce(title, '') || ' ' ||
      coalesce(plain_text, '') || ' ' ||
      coalesce(array_to_string(tags, ' '), ''))
  ) stored
);

create index if not exists notes_user_idx on public.notes (user_id) where deleted_at is null;
create index if not exists notes_search_idx on public.notes using gin (search);

-- ---------------------------------------------------------------------------
-- Carnets et pages
-- ---------------------------------------------------------------------------

create table if not exists public.notebooks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  subtitle text not null default '',
  kind text not null default 'memories' check (kind in ('memories', 'inspiration')),
  folder text,
  cover jsonb not null default '{}',
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists notebooks_user_idx on public.notebooks (user_id) where deleted_at is null;

create table if not exists public.notebook_pages (
  id uuid primary key default gen_random_uuid(),
  notebook_id uuid not null references public.notebooks (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default '',
  page_date date,
  place jsonb,
  category text,
  background text not null default 'plain',
  elements jsonb not null default '[]',
  sketches jsonb not null default '[]',
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists notebook_pages_notebook_idx
  on public.notebook_pages (notebook_id, position);
create index if not exists notebook_pages_user_idx on public.notebook_pages (user_id);

-- ---------------------------------------------------------------------------
-- Inspirations et liens entre idées
-- ---------------------------------------------------------------------------

create table if not exists public.ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default '',
  description text not null default '',
  kind text not null default 'idea' check (kind in ('idea', 'moodboard', 'reference')),
  category text,
  tags text[] not null default '{}',
  images jsonb not null default '[]',
  links jsonb not null default '[]',
  app_id uuid references public.apps (id) on delete set null,
  favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  search tsvector generated always as (
    to_tsvector('french',
      coalesce(title, '') || ' ' ||
      coalesce(description, '') || ' ' ||
      coalesce(category, '') || ' ' ||
      coalesce(array_to_string(tags, ' '), ''))
  ) stored
);

create index if not exists ideas_user_idx on public.ideas (user_id) where deleted_at is null;
create index if not exists ideas_search_idx on public.ideas using gin (search);

create table if not exists public.idea_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  idea_id uuid not null references public.ideas (id) on delete cascade,
  linked_idea_id uuid not null references public.ideas (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (idea_id, linked_idea_id),
  check (idea_id <> linked_idea_id)
);

-- ---------------------------------------------------------------------------
-- Tableaux de bord et widgets
-- ---------------------------------------------------------------------------

create table if not exists public.dashboards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null default 'Accueil',
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.widgets (
  id uuid primary key default gen_random_uuid(),
  dashboard_id uuid not null references public.dashboards (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null,
  config jsonb not null default '{}',
  layout jsonb not null default '{"w":6,"h":2}',
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists widgets_dashboard_idx on public.widgets (dashboard_id, position);

-- ---------------------------------------------------------------------------
-- Réglages et services
-- ---------------------------------------------------------------------------

create table if not exists public.settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  weather_city text,
  weather_lat double precision,
  weather_lng double precision,
  timezones text[] not null default '{Europe/Paris}',
  spotify_connected boolean not null default false,
  last_export_at timestamptz,
  updated_at timestamptz not null default now()
);

-- Jetons Spotify : accessibles uniquement au serveur (service_role).
-- RLS activée sans politique : aucun client ne peut lire ces jetons.
create table if not exists public.spotify_accounts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  access_token text not null,
  refresh_token text not null,
  expires_at timestamptz not null,
  scope text not null default '',
  display_name text,
  updated_at timestamptz not null default now()
);

create table if not exists public.train_routes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null default '',
  from_station text not null,
  from_code text,
  to_station text not null,
  to_code text,
  days smallint[] not null default '{1,2,3,4,5}',
  earliest time not null default '06:00',
  latest time not null default '10:00',
  preferred time[] not null default '{}',
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.apps enable row level security;
alter table public.tools enable row level security;
alter table public.prompts enable row level security;
alter table public.prompt_versions enable row level security;
alter table public.notes enable row level security;
alter table public.notebooks enable row level security;
alter table public.notebook_pages enable row level security;
alter table public.ideas enable row level security;
alter table public.idea_links enable row level security;
alter table public.dashboards enable row level security;
alter table public.widgets enable row level security;
alter table public.settings enable row level security;
alter table public.spotify_accounts enable row level security;
alter table public.train_routes enable row level security;

create policy "profil personnel" on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

create policy "apps personnelles" on public.apps
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "outils personnels" on public.tools
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "prompts personnels" on public.prompts
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "versions personnelles" on public.prompt_versions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "notes personnelles" on public.notes
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "carnets personnels" on public.notebooks
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "pages personnelles" on public.notebook_pages
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "idees personnelles" on public.ideas
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "liens personnels" on public.idea_links
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "tableaux personnels" on public.dashboards
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "widgets personnels" on public.widgets
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "reglages personnels" on public.settings
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "trajets personnels" on public.train_routes
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- spotify_accounts : aucune politique → accès serveur uniquement.

-- ---------------------------------------------------------------------------
-- Triggers updated_at
-- ---------------------------------------------------------------------------

do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'apps', 'tools', 'prompts', 'notes',
    'notebooks', 'notebook_pages', 'ideas',
    'dashboards', 'widgets', 'settings', 'train_routes'
  ] loop
    execute format(
      'drop trigger if exists touch_%1$s on public.%1$s;
       create trigger touch_%1$s before update on public.%1$s
       for each row execute function public.touch_updated_at();', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Recherche globale (RLS appliquée : security invoker)
-- ---------------------------------------------------------------------------

create or replace function public.search_all(q text)
returns table (
  kind text,
  id uuid,
  title text,
  snippet text,
  updated_at timestamptz
)
language sql
stable
security invoker
set search_path = public
as $$
  with term as (
    select plainto_tsquery('french', coalesce(nullif(q, ''), ' ')) as tsq
  )
  select 'app'::text, a.id, a.name, a.tagline, a.updated_at
    from public.apps a, term
   where a.deleted_at is null and a.search @@ term.tsq
  union all
  select 'prompt', p.id, p.title, left(p.body, 180), p.updated_at
    from public.prompts p, term
   where p.deleted_at is null and p.search @@ term.tsq
  union all
  select 'note', n.id, n.title, left(n.plain_text, 180), n.updated_at
    from public.notes n, term
   where n.deleted_at is null and n.search @@ term.tsq
  union all
  select 'idea', i.id, i.title, left(i.description, 180), i.updated_at
    from public.ideas i, term
   where i.deleted_at is null and i.search @@ term.tsq
  union all
  select 'page', pg.id, coalesce(nullif(pg.title, ''), 'Page'), '', pg.updated_at
    from public.notebook_pages pg, term
   where to_tsvector('french', coalesce(pg.title, '')) @@ term.tsq
  order by updated_at desc
  limit 60;
$$;

-- ---------------------------------------------------------------------------
-- Storage
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', false),
  ('notebook-assets', 'notebook-assets', false),
  ('idea-images', 'idea-images', false),
  ('note-images', 'note-images', false)
on conflict (id) do nothing;

create policy "avatars lecture" on storage.objects
  for select using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars ecriture" on storage.objects
  for insert with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars maj" on storage.objects
  for update using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars suppression" on storage.objects
  for delete using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "fichiers carnets" on storage.objects
  for all using (
    bucket_id in ('notebook-assets', 'idea-images', 'note-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  ) with check (
    bucket_id in ('notebook-assets', 'idea-images', 'note-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

commit;
