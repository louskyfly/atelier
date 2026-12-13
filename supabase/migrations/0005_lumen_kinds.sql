-- Lumen — ouvrir les types carnets / inspirations dans lumen_sync.
-- Optionnel : sans cette migration, carnets et inspirations se
-- synchronisent déjà sous le type « notes » avec un préfixe.
-- À exécuter dans Supabase → SQL Editor si tu veux les vrais types.

begin;

alter table public.lumen_sync drop constraint if exists lumen_sync_kind_check;
alter table public.lumen_sync
  add constraint lumen_sync_kind_check
  check (kind in ('apps', 'prompts', 'notes', 'notebooks', 'ideas'));

commit;
