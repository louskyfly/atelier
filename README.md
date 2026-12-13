# Lumen

Plateforme personnelle : applications, prompts, notes et inspirations, réunis
dans un espace unique.

**En ligne :** https://louskyfly.github.io/atelier/

Lumen (anciennement Atelier, même adresse) fonctionne **dans le navigateur** :
les données sont stockées dans l’IndexedDB de chaque appareil et s’exportent
en un fichier JSON. En branchant **Supabase** (gratuit, sans carte bancaire)
dans **Réglages → Synchronisation**, prompts, notes et applis se synchronisent
entre appareils, comme Nocturne : tu écris sur ton iPad, tu retrouves sur ton
PC. Guide pas à pas : [docs/SETUP-SUPABASE.md](docs/SETUP-SUPABASE.md).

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
- Notes rapides, onglet Prompts sur mobile, prompts design fournis par défaut.
- Carnets à pages (créer, éditer, couleurs, recherche) avec import de la
  sauvegarde Nocturne depuis l'onglet Carnets.
- Inspirations : liens, images, catégories, favoris (2 design fournies).
- Outils sans compte : minuteur, chronomètre, convertisseurs, compteur de
  texte, générateur de prompt OpenCode, mot de passe, hasard, couleur.
- Météo Open-Meteo sur l'accueil (ville ou position, sans clé) et tableau
  de bord personnalisable (widgets affichés ou masqués).
- Ajout à l'écran d'accueil (iPad, iPhone, Android) avec le logo Lumen :
  manifest PWA + icônes PNG 180/192/512 et maskable, régénérables avec
  `node scripts/generate-icons.mjs`.
- Synchronisation Supabase entre appareils (compte e-mail + mot de passe,
  table `lumen_sync`, RLS) ; sans Supabase, mode local comme avant.
- Le site reste un dossier de fichiers statiques (GitHub Pages).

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
| `notebooks` | carnets à pages |
| `ideas` | inspirations |
| `meta` | amorçage, date de la dernière synchro GitHub |

Une sauvegarde JSON complète s’obtient dans **Réglages → Sauvegarde**.
