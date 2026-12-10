# Architecture — Atelier

> Nom de code. Le nom définitif reste à confirmer.

## 1. Stack

| Couche | Choix | Pourquoi |
|---|---|---|
| Application | **Next.js 16 (App Router) + TypeScript** | routes serveur pour les secrets, rendu rapide, déploiement simple |
| Hébergement | **Vercel** | HTTPS, prévisualisations, variables d’environnement, gratuit au départ |
| Auth + base + fichiers | **Supabase** | PostgreSQL, Auth, Storage, RLS : tout le cahier des charges en un service |
| UI | CSS éditorial maison + composants React | contrôle typographique fin, aucune dépendance de design lourde |
| Glisser-déposer | `@dnd-kit` | tactile iPad + clavier + accessibilité |
| Éditeurs | TipTap (notes, carnets), textarea mono pour les prompts | Markdown fiable, longs textes, code |
| Recherche | PostgreSQL `tsvector` + `pg_trgm` | une seule recherche sur tous les modules |
| PWA | manifest + service worker (cache app) | ouverture façon application sur iPad |

## 2. Règle de stockage

- **Supabase = source de vérité.** PostgreSQL pour les données, Storage pour les fichiers.
- **IndexedDB = cache local** en lecture, jamais la seule copie.
- Chaque écriture passe par le serveur ; l’interface est optimiste puis confirme.
- Les secrets (Spotify, Navitia) ne quittent jamais le serveur : routes API uniquement.

## 3. Modèle de données

Toutes les tables métier portent `user_id uuid references auth.users` et une politique RLS
`user_id = auth.uid()`, en lecture comme en écriture.

```txt
profiles            id, display_name, avatar_url, theme, locale, created_at
apps                id, user_id, name, tagline, description, url, repo,
                    icon_path, category, status, favorite, launched_at, year,
                    created_at, updated_at, deleted_at
tools               id, user_id, slug, name, description, kind, config jsonb,
                    position, enabled
prompts             id, user_id, title, description, body, category, tags[],
                    project_id, favorite, created_at, updated_at, deleted_at
prompt_versions     id, prompt_id, user_id, body, label, created_at
notes               id, user_id, title, content jsonb, folder, tags[], favorite,
                    created_at, updated_at, deleted_at
notebooks           id, user_id, title, subtitle, kind, cover jsonb, folder,
                    created_at, updated_at
notebook_pages      id, notebook_id, user_id, title, date, place jsonb,
                    background, elements jsonb, sketches jsonb, position,
                    created_at, updated_at
ideas               id, user_id, title, description, kind, category, tags[],
                    images jsonb, links jsonb, app_id, created_at, updated_at
idea_links          idea_id, linked_idea_id, user_id
dashboards          id, user_id, name, position, created_at
widgets             id, dashboard_id, user_id, type, config jsonb, layout jsonb,
                    position
settings            user_id (pk), weather_city, timezones[], spotify jsonb,
                    backup_frequency, last_export_at
spotify_accounts    user_id (pk), access_token_enc, refresh_token_enc,
                    expires_at, scope, display_name
train_routes        id, user_id, from_station, to_station, days[], earliest,
                    latest, preferred[], position
train_snapshots     route_id, fetched_at, payload jsonb   -- cache serveur court
share_links         id, user_id, resource_type, resource_id, token, expires_at
```

Fichiers (Storage) :
- `avatars/{user_id}/…`
- `notebook-assets/{user_id}/{notebook_id}/…`
- `idea-images/{user_id}/…`
- `note-images/{user_id}/…`

Politiques Storage : lecture/écriture seulement si le premier segment du chemin
correspond à `auth.uid()`.

## 4. Synchronisation et conflits

- Chaque enregistrement a `updated_at` (trigger `now()`).
- Écriture : `update … where id = ? and updated_at = ?` (verrou optimiste).
- Si la version a changé côté serveur : comparaison côte à côte pour les textes
  (prompt, note, page), conservation de la version distante dans `prompt_versions`
  ou `*_conflicts`, jamais d’écrasement silencieux.
- Suppression douce (`deleted_at`) pour permettre la restauration.
- Indicateur de synchronisation réel dans la barre supérieure : en ligne / hors ligne,
  dernière réussite, erreurs.
- Realtime Supabase pour les changements entre appareils.

## 5. Intégrations externes

### Spotify
- Authorization Code avec `state` + PKCE, `client_secret` côté serveur uniquement.
- Jetons stockés chiffrés (clé serveur), rafraîchissement dans une route dédiée.
- Scopes : `user-read-playback-state`, `user-modify-playback-state`,
  `user-read-currently-playing`, `playlist-read-private`, `user-read-private`.
- Le contrôle de lecture exige un compte Premium : l’interface le dit si l’API refuse.
- Respect du rate limit : cache court, `Retry-After` honoré.

### Horaires de train
- **Aucune API SNCF publique gratuite et stable.** Deux sources réalistes :
  1. **Navitia.io** (clé gratuite, couverture SNCF/Transilien) — recommandé ;
  2. **GTFS + GTFS-RT** d’Île-de-France Mobilités (données ouvertes, sans clé) pour le ferroviaire francilien.
- Le serveur interroge la source, filtre les trajets configurés (gares, plage horaire, jours),
  met en cache 60 s et renvoie `fetchedAt`.
- Si la source échoue : le widget affiche l’erreur et la dernière heure de mise à jour.
  **Jamais d’horaire inventé, jamais de « à jour » sans requête réussie.**

### Météo
- Open-Meteo, sans clé. Géocodage Open-Meteo. Cache 10 min.

## 6. Sécurité

- RLS activée sur toutes les tables, testée avec deux comptes.
- Aucun `service_role` dans le client.
- Entrées validées par Zod côté serveur.
- En-têtes de sécurité (CSP, `Referrer-Policy`, `X-Content-Type-Options`).
- Limitation de débit sur l’auth et les routes externes.
- Journal des connexions et des exports.

## 7. Sauvegardes

- Export JSON complet à la demande (tous les modules + fichiers en URLs signées).
- Sauvegarde PostgreSQL quotidienne (plan Supabase) et export hebdomadaire automatique
  vers un dossier privé Storage.
- Aucune suppression de Nocturne avant un export vérifié et une restauration testée.

## 8. Découpage des livraisons

1. **Socle** — design system, shell, catalogue repris. *(fait)*
2. **Comptes + base + RLS** — Supabase, auth, profils.
3. **Migration** — import Nocturne (carnets, images, prompts, idées) + catalogue éditable.
4. **Prompts + notes** — éditeurs, versions, recherche, copie.
5. **Tableau de bord** — widgets, grille, plusieurs tableaux.
6. **Carnets + inspirations** — moteur Nocturne porté, carte, liens entre idées.
7. **Services** — météo, Spotify, train, horloge, minuteur.
8. **Recherche globale + export**.
9. **Tests multi-appareils + déploiement**.
