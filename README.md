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
- Comptes, synchronisation Supabase et modules métier : étapes suivantes.

Voir [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) et
[`docs/MIGRATION-NOCTURNE.md`](docs/MIGRATION-NOCTURNE.md).

## Structure

```text
src/
  app/(app)/        pages de la plateforme (shell commun)
  components/       shell, catalogue, tableau de bord
  data/apps.ts      catalogue repris de Nocturne
  lib/              navigation, utilitaires
docs/               architecture et migration
public/apps/        visuels du catalogue
```
