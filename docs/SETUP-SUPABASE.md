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

- Site URL : l’adresse réellement ouverte — `http://localhost:3000` avec
  `npm run dev`, `http://localhost:3100` avec `next start -p 3100` — puis
  l’adresse Vercel en production ;
- Redirect URLs : ajouter
  `http://localhost:3000/auth/callback`,
  `http://localhost:3100/auth/callback`
  et `https://<domaine>/auth/callback`.

Sans ces URL, les liens de confirmation et de réinitialisation renvoient une erreur.

## 6. Si aucun e-mail de confirmation n’arrive

Le service d’envoi intégré à Supabase n’est pas un vrai service d’e-mail : il ne
livre **qu’aux adresses de l’équipe du projet** et plafonne à **2 e-mails par
heure**. Toute autre adresse échoue avec `Email address not authorized`, et rien
n’arrive dans la boîte.

Deux façons de débloquer :

- **Sans e-mail, tout de suite.** **Authentication** → **Sign In / Providers** →
  **Email** → désactiver **Confirm Email** → enregistrer. L’inscription connecte
  aussitôt et marque l’adresse comme confirmée. À réactiver avant d’ouvrir la
  plateforme à d’autres personnes.
- **Avec de vrais e-mails.** **Authentication** → **Emails** → **SMTP Settings** :
  brancher un fournisseur (Resend, Postmark, Brevo…). Le plafond passe à
  30 e-mails par heure, réglable ensuite dans **Rate Limits**.

Sans boîte lisible, « mot de passe oublié » reste inopérant : garder le mot de
passe dans un gestionnaire, et passer au SMTP avant de compter sur la
récupération de compte.

## 7. Vérifier

1. Ouvrir `/signup`, créer un compte.
2. Confirmer l’adresse reçue par e-mail (étape sautée si **Confirm Email**
   est désactivé).
3. Se connecter, puis vérifier dans **Table Editor** qu’une ligne `profiles` existe.
4. Se déconnecter et se reconnecter depuis un autre navigateur : la session doit suivre.

## Import des données Nocturne

L’import s’appuie sur les fichiers exportés depuis Nocturne
(`nocturne-sauvegarde-*.json` et `nocturne-creation-*.json`).
Il sera branché après la création du compte, pour que les fichiers soient
rattachés au bon utilisateur.

## Catalogue GitHub

Les dépôts publics du compte défini par `GITHUB_USER` (par défaut `louskyfly`)
entrent seuls dans le catalogue : nom tiré du dépôt, description, lien,
thèmes et année. La synchronisation tourne au plus une fois toutes les
dix minutes, à l’ouverture de `/apps`.

Une fiche déjà présente n’est jamais écrasée : seuls les champs vides sont
complétés, et seuls les thèmes et le langage sont rafraîchis.

Pour inclure aussi les dépôts privés, créer un jeton GitHub en lecture seule
(scope `repo`) et le placer dans `.env.local` :

```env
GITHUB_USER=louskyfly
GITHUB_TOKEN=ghp_...
```

Sans jeton, l’API GitHub limite à 60 requêtes par heure et par adresse : très
au-dessus du besoin, puisque le résultat est mutualisé par processus.
