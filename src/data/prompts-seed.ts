import type { PromptRecord } from "@/lib/prompts";

/** Prompts design fournis avec Lumen : ils apparaissent sur tous les appareils. */
export const SEED_PROMPTS: PromptRecord[] = [
  {
    "body": "Crée un site web qui est un tableau de bord de gestion, en une seule page HTML avec le CSS et le JavaScript dans le même fichier.\n\nLe site s'appelle « Pinea — Tableau de bord » et sert à gérer une plantation de sapins. Il doit ressembler à un vrai outil professionnel, en mode sombre.\n\n1. Mise en page :\n   - Une barre latérale à gauche, sombre, avec le logo « Pinea » en haut et ce menu : Vue d'ensemble, Parcelles, Récolte, Équipes, Messages, Commandes. Le menu actif est surligné.\n   - Le contenu principal à droite, avec un titre « Vue d'ensemble » et la date du jour en haut.\n\n2. En haut du contenu, 4 cartes de chiffres clés, avec un petit graphique en barres dans chaque carte :\n   - Arbres expédiés : 12 800\n   - Qualité A : 91 %\n   - Parcelles actives : 24\n   - Commandes en attente : 56\n\n3. En dessous, deux blocs côte à côte :\n   - À gauche, une carte des parcelles : dessine une carte simple en CSS/SVG avec des zones vertes, de la neige (fond clair bleuté) et des parcelles numérotées. Quand on clique sur la parcelle 07, une fiche s'ouvre à droite avec ses infos (espèce : sapin Nordmann, hauteur moyenne : 1,8 m, état : prêt) et un gros bouton vert « Démarrer la récolte ».\n   - À droite, un graphique « Répartition des espèces » en barres horizontales : Nordmann 48 %, Noble 32 %, Épicéa bleu 20 %, avec les pourcentages écrits à côté de chaque barre.\n\n4. En bas, deux listes :\n   - « Commandes de fêtes » : 3 commandes avec le nom du client, le nombre d'arbres et la date de livraison.\n   - « Messages récents » : 3 messages courts avec le nom de l'expéditeur.\n\n5. Style :\n   - Fond très sombre (presque noir), cartes en gris foncé avec des coins arrondis (12 px), texte blanc et gris clair.\n   - Couleur principale : vert sapin (#2E7D5B). Boutons verts, chiffres importants en blanc et en gras.\n   - Police simple et moderne (par exemple Inter, depuis Google Fonts).\n   - Le site doit s'adapter au téléphone : sur petit écran, la barre latérale devient une barre en haut.\n\n6. Tout doit être cliquable et vivant : le menu change la section affichée, cliquer sur une parcelle met à jour sa fiche, le bouton « Démarrer la récolte » affiche un message de confirmation.\n\nÉcris du code simple, avec des commentaires en français pour expliquer chaque partie.",
    "category": "Design",
    "created_at": "2026-12-13T12:20:00.000Z",
    "description": "Tableau de bord de gestion en mode sombre, inspiré du post Instagram Felvra « Pinea Tree Farm OS » : barre latérale, cartes de chiffres, carte des parcelles cliquable et graphique de répartition.",
    "favorite": false,
    "id": "prompt-design-dashboard-pinea",
    "project_app_id": null,
    "tags": [
      "site web",
      "design",
      "tableau de bord",
      "mode sombre",
      "instagram"
    ],
    "title": "Tableau de bord sombre avec barre latérale et carte",
    "updated_at": "2026-12-13T12:20:00.000Z"
  },
  {
    "body": "Crée un site web qui est un tableau de bord d'énergie pour un quartier, en une seule page HTML avec le CSS et le JavaScript dans le même fichier.\n\nLe site s'appelle « Oakline — Centrale de quartier » et sert à piloter 214 bâtiments qui produisent de l'électricité ensemble (38 MW au total).\n\n1. Design à respecter exactement :\n   - Police : Urbanist (depuis Google Fonts), en Regular et Medium.\n   - Couleurs : fond noir #0E1016, cartes en gris très foncé, texte blanc #FFFFFF, bleu #4F7BFF pour les éléments principaux, jaune #FFBE3D pour les alertes et les chiffres importants, bleu clair #9DB6FF pour les détails secondaires.\n   - Coins arrondis (12 px), beaucoup d'espace, chiffres gros et en gras.\n\n2. En haut de la page :\n   - À gauche, le titre « Oakline » et le sous-titre « Quartier du port — 214 bâtiments, 38 MW ».\n   - À droite, le profil « Amara Lin, responsable flexibilité du réseau » avec un petit rond pour la photo.\n   - En dessous, 4 cartes de chiffres clés avec une petite barre de progression dans chacune :\n     - Puissance livrée : 31,6 MW (objectif : 32 MW)\n     - Batteries : 19,2 / 22 MW\n     - Chauffage : 8,7 / 11 MW\n     - Pompes à chaleur : 3,7 / 5 MW\n\n3. Au milieu, un graphique « Charge du quartier » : une courbe qui montre la puissance livrée pendant la journée, avec une deuxième ligne pour l'objectif. Dessine-le en SVG ou avec des divs, avec la zone sous la courbe en bleu clair transparent. Ajoute un badge jaune « Événement en cours » quand la puissance livrée est sous l'objectif.\n\n4. En dessous, une carte de ville en 3D isométrique : dessine 6 bâtiments en CSS/SVG avec des noms (Quay One, Marlow Tower, etc.). Quand on clique sur un bâtiment, une fiche s'ouvre à droite avec ses infos (puissance, batteries, état) et le bâtiment cliqué est surligné en bleu.\n\n5. En bas, une liste « Événements récents » avec 3 lignes : heure, description et état (vert = ok, jaune = attention).\n\n6. Tout doit être vivant : un bouton « Simuler un événement » qui fait baisser la puissance livrée et affiche le badge jaune, cliquer sur un bâtiment met à jour sa fiche, et les chiffres s'animent quand la page se charge.\n\n7. Le site doit s'adapter au téléphone : les cartes s'empilent, la carte de ville passe en dessous du graphique.\n\nÉcris du code simple, avec des commentaires en français pour expliquer chaque partie.",
    "category": "Design",
    "created_at": "2026-12-13T12:20:00.000Z",
    "description": "Tableau de bord d'énergie en mode sombre, inspiré du post Instagram Arounda « Oakline » : chiffres clés en direct, graphique de charge, carte de ville 3D cliquable, police Urbanist et palette bleu/jaune exacte.",
    "favorite": false,
    "id": "prompt-design-dashboard-oakline",
    "project_app_id": null,
    "tags": [
      "site web",
      "design",
      "tableau de bord",
      "mode sombre",
      "carte 3D",
      "instagram"
    ],
    "title": "Tableau de bord énergie avec carte 3D et système de design",
    "updated_at": "2026-12-13T12:20:00.000Z"
  }
];
