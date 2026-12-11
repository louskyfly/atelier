# Activer les comptes et la synchronisation

Durée : environ dix minutes. Aucun paiement n’est nécessaire.

## 1. Créer le projet Supabase

1. Ouvrir [supabase.com](https://supabase.com) → **Start your project**.
2. Se connecter avec GitHub ou une adresse e-mail.
3. **New project** :
   - nom : `atelier` ;
   - mot de passe de base de données : en générer un et le conserver ;
   - région : **Europe (Paris)** ou la plus proche.
4. Attendre la fin de la préparation (une à deux minutes).

## 2. Créer les tables

1. Dans le projet : **SQL Editor** → **New query**.
2. Copier tout le contenu de [`supabase/migrations/0001_init.sql`](../supabase/migrations/0001_init.sql).
3. Coller puis **Run**. Le résultat doit indiquer `Success`.

Cela crée les tables, les index, la recherche plein texte, les politiques RLS
et les buckets de stockage. Aucune donnée n’est encore présente.

## 3. Récupérer les deux clés

**Project Settings** → **API** :

- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Ces deux valeurs sont publiques par conception ; la sécurité repose sur les
politiques RLS. **Ne jamais** utiliser ni partager la clé `service_role`.

## 4. Renseigner le fichier `.env.local`

À la racine du projet :

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

Redémarrer `npm run dev`. La connexion, l’inscription et le mot de passe oublié
deviennent actifs ; les pages de la plateforme exigent alors une session.

## 5. Régler les URL d’authentification

**Authentication** → **URL Configuration** :

- Site URL : `http://localhost:3000` (puis l’adresse Vercel en production) ;
- Redirect URLs : ajouter
  `http://localhost:3000/auth/callback`
  et `https://<domaine>/auth/callback`.

Sans ces URL, les liens de confirmation et de réinitialisation renvoient une erreur.

## 6. Vérifier

1. Ouvrir `/signup`, créer un compte.
2. Confirmer l’adresse reçue par e-mail.
3. Se connecter, puis vérifier dans **Table Editor** qu’une ligne `profiles` existe.
4. Se déconnecter et se reconnecter depuis un autre navigateur : la session doit suivre.

## Import des données Nocturne

L’import s’appuie sur les fichiers exportés depuis Nocturne
(`nocturne-sauvegarde-*.json` et `nocturne-creation-*.json`).
Il sera branché après la création du compte, pour que les fichiers soient
rattachés au bon utilisateur.
