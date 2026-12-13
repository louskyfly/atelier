# Brancher la synchronisation Lumen (Supabase)

But : écrire sur ton iPad et retrouver sur ton PC, comme Nocturne.
Gratuit, sans carte bancaire, environ dix minutes, une seule fois.

## Étape 1 — Créer le projet Supabase

1. Ouvre [supabase.com](https://supabase.com) → **Start your project**, connecte-toi avec GitHub ou ton e-mail.
2. **New project** : nom `lumen`, région **Europe (Paris)**, mot de passe de base de données généré et conservé dans ton gestionnaire de mots de passe.
3. Attends la fin de la préparation (une à deux minutes).

## Étape 2 — Créer les tables

Dans le projet : **SQL Editor** → **New query**, puis exécute, l'un après l'autre :

1. tout le contenu de [`supabase/migrations/0001_init.sql`](../supabase/migrations/0001_init.sql) → **Run** ;
2. tout le contenu de [`supabase/migrations/0004_lumen_sync.sql`](../supabase/migrations/0004_lumen_sync.sql) → **Run**.

Chaque fois, le résultat doit indiquer `Success`.

Astuce e-mail : **Authentication → Sign In / Providers → Email**, désactive
**Confirm Email** pour pouvoir créer ton compte sans attendre un e-mail de
confirmation (le service d'envoi gratuit est très limité).

## Étape 3 — Brancher Lumen et créer ton compte

1. Dans Supabase : **Project Settings → API**. Copie `Project URL` et la clé
   `anon public`. Ne copie **jamais** la clé `service_role`.
2. Ouvre Lumen → **Réglages → Synchronisation** : colle l'URL et la clé
   `anon public`, clique **Brancher Supabase**.
3. Juste en dessous, écris ton e-mail et un mot de passe, clique
   **Créer mon compte**. Tes prompts, notes et applis partent dans le nuage.
4. Sur ton autre appareil : ouvre Lumen, colle la même URL et la même clé
   dans les Réglages, puis **Se connecter** avec le même e-mail et mot de
   passe. Tout se retrouve, et ensuite c'est automatique.

Sans Supabase branché, Lumen continue en mode local, appareil par appareil,
avec export/import JSON dans les Réglages.

## Bon à savoir

- La clé `anon public` est publique par conception : la sécurité repose sur
  les politiques RLS, chaque compte ne voit que ses propres lignes.
- En cas de modification des deux côtés, la plus récente gagne. Les
  suppressions sont propagées aussi.
- Ne donne jamais ton mot de passe Supabase ni ta clé `service_role` dans un
  chat, à personne.
