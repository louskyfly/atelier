# Atelier

Plateforme personnelle : applications, outils, prompts, notes, carnets et inspirations,
réunis dans un espace unique, synchronisé entre iPad, ordinateur et téléphone.

> Nom de code « Atelier », à confirmer.
> Ce dépôt remplace progressivement [Nocturne](https://github.com/louskyfly/nocturne),
> dont le catalogue et le contenu sont repris.

## Démarrer

```bash
npm install
npm run dev
```

Ouvrir http://localhost:3000.

## État actuel

- Direction visuelle ivoire et anthracite, navigation bureau / tablette / téléphone.
- Catalogue de 34 applications repris de Nocturne, avec recherche, filtres et deux affichages.
- Tableau de bord et réglages à l’état réel : aucun service n’est présenté comme connecté.
- Schéma Supabase complet (tables, index, recherche plein texte, RLS, stockage) et
  écrans de connexion, inscription, mot de passe oublié, réinitialisation.
- Connexion réelle à Supabase, garde de session sur toutes les pages, déconnexion.
- Catalogue synchronisé : les 34 applications sont importées dans le compte au
  premier passage.
- Bibliothèque de prompts : création, édition, sauvegarde automatique, catégories,
  étiquettes, favoris, recherche, copie, export Markdown/TXT, versions et restauration.
- Tableau de bord et réglages alimentés par les données réelles du compte.

Prochaine étape : créer le projet Supabase, puis importer les données Nocturne.

Voir [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md),
[`docs/SETUP-SUPABASE.md`](docs/SETUP-SUPABASE.md) et
[`docs/MIGRATION-NOCTURNE.md`](docs/MIGRATION-NOCTURNE.md).

## Structure

```text
src/
  app/(app)/        pages de la plateforme (shell commun)
  app/(auth)/       connexion, inscription, mot de passe
  app/auth/         callback et déconnexion
  components/       shell, catalogue, tableau de bord, formulaires
  data/apps.ts      catalogue repris de Nocturne
  lib/supabase/     clients navigateur et serveur, configuration
supabase/migrations/schema SQL, RLS et stockage
docs/               architecture, migration, mise en route
public/apps/        visuels du catalogue
```

