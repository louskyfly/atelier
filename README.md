# Atelier

Plateforme personnelle : applications, prompts, notes et inspirations, réunis
dans un espace unique.

**En ligne :** https://louskyfly.github.io/atelier/

Tout fonctionne **dans le navigateur** : aucune base distante, aucun compte,
aucun serveur. Les données sont stockées dans l’IndexedDB du navigateur
(site par site, appareil par appareil) et s’exportent en un fichier JSON.

## Lancer

```bash
npm install
npm run dev      # http://localhost:3000
```

## Publier

```bash
npm run deploy:pages
```

Le script construit une version statique (`out/`) avec le préfixe `/atelier`
et la pousse sur la branche `gh-pages` :

- site : https://louskyfly.github.io/atelier/
- dépôt : https://github.com/louskyfly/atelier

## Ce qui est en place

- Direction visuelle sombre, typographie éditoriale (Fraunces + Inter Tight).
- Catalogue de 40 applications : reprise de Nocturne, puis **synchronisation
  automatique des dépôts publics GitHub** (nom, description, thèmes, année).
- Bibliothèque de prompts : catégories, étiquettes, favoris, copies,
  export `.md` / `.txt`, sauvegarde automatique locale.
- Réglages : espace utilisé, export/import JSON, remise à zéro.
- Aucun serveur : le site est un dossier de fichiers statiques.

## Architecture

```text
src/
  app/(app)/        accueil, applications, prompts, réglages
  components/       shell, catalogue, bibliothèque, éditeur
  data/apps.ts      catalogue d’amorçage (reprise de Nocturne)
  lib/local/        IndexedDB, magasin local, synchronisation GitHub
  lib/prompts.ts    types et catégories de prompts
scripts/deploy-pages.mjs   publication sur GitHub Pages
```

## Données

| Magasin | Contenu |
|---|---|
| `apps` | catalogue des applications |
| `prompts` | prompts, avec catégories et étiquettes |
| `notes` | notes rapides |
| `meta` | amorçage, date de la dernière synchro GitHub |

Une sauvegarde JSON complète s’obtient dans **Réglages → Sauvegarde**.
