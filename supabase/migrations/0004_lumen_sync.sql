-- Lumen — table de synchronisation entre appareils
-- À exécuter dans Supabase → SQL Editor, une seule fois (après 0001_init.sql).
-- Chaque enregistrement local (appli, prompt, note) est rangé tel quel en
-- JSON. RLS : un compte ne voit et ne modifie que ses propres lignes.

begin;

create table if not exists public.lumen_sync (
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('apps', 'prompts', 'notes')),
  record_id text not null,
  data jsonb,
  deleted_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, record_id)
);

alter table public.lumen_sync enable row level security;

drop policy if exists "synchro personnelle" on public.lumen_sync;
create policy "synchro personnelle" on public.lumen_sync
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

commit;
