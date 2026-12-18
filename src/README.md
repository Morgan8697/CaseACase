# Case à case : l’expédition (prototype v2)

La page publiée est un seul fichier, `index.html`. Il est assemblé à partir de `src/` par `sh build.sh`.

## Où trouver quoi
- `src/jeu/` : les règles, sans aucun affichage (aussi écrites dans `build/logic.js` pour les tests).
  - `1-donnees-cartes.js` : familles, raretés, les cartes.
  - `2-donnees-ennemis-chemin.js` : ennemis, combats, chemin, événements.
  - `3-donnees-reliques-personnages.js` : reliques, personnages, combos.
  - `4-partie-et-tours.js` : nouvelle partie, début de combat, début de tour.
  - `5-grille.js` : ordre de jeu, calcul de chaque case, aperçu.
  - `6-combat.js` : dégâts, brûlure, tour des ennemis.
  - `7-expedition-et-actions.js` : récompenses, événements, toutes les actions du joueur, anciennes sauvegardes.
- `src/affichage/` : dessins et icônes, cartes et grille, écran, son, animations, cinématiques, trace, tutoriel, actions et sauvegarde.
  - `8-tutoriel.js` : le petit combat guidé (bulles d’une ligne). Sa logique est `GAME.newTutorial()` dans `jeu/4-partie-et-tours.js`; il n’est jamais sauvegardé.
- `src/page/` : le haut de la page, le style (CSS) et la structure de l’écran.
  `5-base-commune.css` est la base de style partagée : tailles de texte, bords, ombres, un seul style de bouton et un seul style de boîte à choisir. Un nouvel écran doit reprendre ces règles plutôt que d’en inventer de nouvelles.

Les fichiers d’un même dossier sont des morceaux d’un seul script : on les assemble dans l’ordre du numéro.
Pour ajouter une relique ou un personnage, il suffit en général de toucher `3-donnees-reliques-personnages.js`
(et son dessin dans `affichage/1-icones-et-dessins.js`).
