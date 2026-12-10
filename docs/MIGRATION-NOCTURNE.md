# Migration depuis Nocturne

## Principe

Nocturne n’est ni supprimé ni modifié tant que la migration n’est pas vérifiée.
La nouvelle plateforme reprend son modèle de données et son code utile ; les données
personnelles, elles, doivent être **exportées depuis le navigateur** où elles vivent.

## Ce qui est déjà repris

| Élément | Emplacement | État |
|---|---|---|
| Catalogue des 34 applications | `src/data/apps.ts` | fait |
| Visuels des applications | `public/apps/` (17 fichiers) | fait |
| Modèle carnets / pages / éléments | `src/types.ts` (Nocturne) — à porter | à faire |
| Moteur d’export PDF | `src/lib/pdf.tsx` | à faire |
| Carte des souvenirs | `src/components/MapView.tsx` | à faire |
| Pipeline image (redimensionnement) | `src/lib/image.ts` | à faire |
| Moodboards CLIP | `src/lib/clipWorker.ts` | à faire (optionnel) |

## Ce qui ne peut pas être récupéré depuis GitHub

- Les carnets, pages, photos et annotations au stylet.
- Les prompts, idées et moodboards de l’espace Création.
- Les dossiers et les réglages.

Ces données sont dans l’IndexedDB des navigateurs utilisés :

| Base | Contenu | Taille possible |
|---|---|---|
| `feuillets` | carnets + images (dataURL) + dossiers | plusieurs centaines de Mo |
| `nocturne-creation` | cartes prompts/idées/moodboards + images | jusqu’à quelques dizaines de Mo |

## Procédure d’export

1. Ouvrir **Nocturne** sur l’appareil qui contient les données (iPad en priorité).
   `https://louskyfly.github.io/nocturne/`
2. **Carnets** : Bibliothèque → bouton de sauvegarde → fichier
   `nocturne-sauvegarde-AAAA-MM-JJ.json`.
3. **Prompts / idées** : un export dédié doit être ajouté à Nocturne (inexistant aujourd’hui).
   Le bouton produira `nocturne-creation-AAAA-MM-JJ.json`.
4. Répéter sur **chaque appareil** utilisé (ordinateur, téléphone) : les bases locales
   peuvent différer.
5. Déposer les fichiers dans un dossier de migration, sans les renommer.

## Import dans la nouvelle plateforme

- Les images `dataURL` sont converties en fichiers et envoyées dans Supabase Storage.
- Les carnets gardent leurs identifiants et leur structure (pages, éléments, croquis).
- Les cartes Création sont converties :
  - `kind: prompt` → ligne `prompts` + version 1 ;
  - `kind: idea` / `moodboard` → ligne `ideas` avec images ;
  - `tags`, `pinned` (favori), `color`, `createdAt`, `updatedAt` conservés.
- Les dossiers deviennent des dossiers de carnets.
- Les conflits multi-appareils sont fusionnés par `id` + `updatedAt` ; une version
  divergente n’est jamais écrasée sans copie de sécurité.

## Checklist de sortie

- [ ] Export carnets reçu
- [ ] Export création reçu
- [ ] Nombre de carnets identique à l’original
- [ ] Nombre de pages identique
- [ ] Toutes les images présentes et lisibles
- [ ] Prompts copiables à l’identique (retours à la ligne et code inclus)
- [ ] Annotations au stylet visibles
- [ ] Export PDF régénéré et comparé
- [ ] Aucune suppression effectuée sur Nocturne
