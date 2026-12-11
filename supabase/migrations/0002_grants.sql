-- À exécuter une fois après 0001_init.sql.
-- Sans ces privilèges, l’API renvoie « permission denied » (42501) même avec
-- une session valide : la RLS filtre les lignes, mais les GRANT ouvrent la table.
-- Les politiques RLS de 0001 continuent de limiter chaque compte à ses données.

begin;

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public
  grant usage, select on sequences to authenticated;

grant execute on function public.search_all(text) to authenticated;

commit;
