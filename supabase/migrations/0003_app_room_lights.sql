-- Ajoute room-lights au catalogue du compte connecté.
-- Rejouable sans risque : ne fait rien si l'entrée existe déjà (source_id = room-lights).
-- À exécuter dans Supabase > SQL Editor.

insert into public.apps (
  user_id, name, tagline, description, url, repo, icon_path,
  category, status, language, topics, year, source_id
)
select
  u.id,
  'room-lights',
  'Mes lampes réagissent à ce que fait l''ordinateur.',
  'Pont local entre les ampoules Tuya / LSC Smart Connect et le PC : quinze scénarios synchronisés, interface web depuis le téléphone, respiration verte en fin de prompt OpenCode, lueur bleue à chaque message WhatsApp.',
  'http://192.168.1.187:8799',
  'https://github.com/louskyfly/room-lights',
  '/apps/room-lights.jpg',
  'Outils',
  'en-developpement',
  'Python',
  array['tuya', 'lights', 'home-automation', 'opencode'],
  '2026',
  'room-lights'
from (select id from auth.users order by created_at limit 1) u
where not exists (
  select 1 from public.apps a where a.source_id = 'room-lights'
);
