# Case à case : l’expédition — architecture du code

Jeu de cartes tour par tour sur une grille 3×3, en JavaScript sans framework ni étape d’assemblage :
le navigateur charge directement `index.html`, quatre feuilles de style et des modules ES (`import` / `export`).

## Lancer le jeu
- En ligne : GitHub Pages sert `index.html` tel quel.
- En local : les modules ES ne se chargent pas depuis `file://`. Il faut un petit serveur à la racine du repo,
  par exemple `npx serve .` (ou `npm run serve`) ou `python3 -m http.server`, puis ouvrir l’adresse affichée.

## Tests
`npm test` (Node 20 ou plus, aucune dépendance). Les tests jouent des parties au hasard, mais avec une seed fixée,
et comparent une empreinte de chaque partie (actions, états, événements, aperçu de la grille) à celle de la v3.5,
la dernière version assemblée en un seul fichier. Si une empreinte change, c’est que les règles ont changé.
Après un vrai changement de règles voulu, il faut régénérer `tests/reference-v3.5.json` (et le renommer).

## Arborescence
```
index.html                 structure de la page, liens vers les styles, <script type="module" src="src/main.js">
src/
  main.js                  point d’entrée : branche les écouteurs, remplit le guide, reprend la partie
  jeu/                     les règles, sans aucun accès au DOM (tournent aussi dans Node)
    index.js               l’API publique GAME (seul module importé par l’affichage)
    cartes.js              familles, raretés, cartes, deck de départ, chances des raretés
    ennemis-et-chemin.js   ennemis, combats, chemin de l’expédition, événements
    reliques-et-personnages.js  reliques, personnages, textes des combos
    hasard.js              générateur pseudo-aléatoire (mulberry32), son état est dans la partie
    partie.js              nouvelle partie, tutoriel, début de combat et de tour
    grille.js              voisines, ordre de jeu, calcul de chaque case, aperçu
    combat.js              effets, Brûlure, tour des ennemis
    expedition.js          act() : toutes les actions du joueur; récompenses, événements, migration des sauvegardes
  affichage/               tout ce qui touche au DOM, au son et au stockage
    etat.js                l’état partagé de l’interface (objet ui)
    dessins.js             outils du DOM, icônes et personnages en SVG
    cartes-et-grille.js    cartes, cases, intentions des ennemis, barres de PV
    ecran.js               render() : dessine tout l’écran à partir de ui.S
    animations.js          rejoue les événements d’un tour pas à pas
    cinematiques.js        cinématiques, et show() : passage animé d’un état au suivant
    son.js                 effets et musique fabriqués avec Web Audio
    trace.js               trace de débogage (un bloc par tour joué)
    tutoriel.js            le combat guidé
    actions.js             clics, glisser-déposer, touches → GAME.act
    guide.js               combos, reliques et cartothèque sous le jeu
    sauvegarde.js          sauvegarde automatique, reprise, démarrage
  styles/                  dans l’ordre de la cascade : base, cartes-et-reliques, telephone-et-ajouts, base-commune
tests/
```

## Les principes
1. **Règles pures et déterministes.** Une partie est un objet JSON (`S`). Le générateur de hasard garde son état
   dans `S.rng` : la même seed et les mêmes actions donnent toujours la même partie, et sauvegarder revient à
   `JSON.stringify(S)`.
2. **Une seule porte d’entrée.** `GAME.act(S, action)` ne modifie jamais `S` : il renvoie `{ state, events }`
   (le nouvel état et ce qui s’est passé, pour les animations) ou `{ error }`. Les fonctions de lecture
   (`computeBoard`, `preview`, `incoming`, `links`) calculent l’aperçu à partir de l’état, sans rien changer.
3. **L’affichage ne calcule aucune règle.** Il lit l’état, le dessine, et envoie des actions.
4. **Un seul état partagé d’interface.** Un module ES ne peut pas réassigner une variable importée.
   Ce que plusieurs modules lisent et modifient vit donc dans l’objet `ui` d’`affichage/etat.js` :
   `ui.S` (la partie en cours), les sélections, la fenêtre ouverte, l’animation en cours.

Le trajet d’un clic : `actions.js` → `GAME.act` → trace et sauvegarde → `show()` anime les événements → `render()`.

## Sauvegarde
Automatique sur l’appareil (`localStorage`, clé `cac-v2-save`), après chaque action. Le tutoriel, les cinématiques
et le réglage du son n’entrent jamais dans la sauvegarde. Les anciennes sauvegardes (v2, v3) sont migrées à la reprise.

## Ajouter du contenu
- Une carte : `jeu/cartes.js`. Une relique ou un personnage : `jeu/reliques-et-personnages.js`,
  puis son dessin dans `affichage/dessins.js`.
- Un nouvel écran reprend `styles/base-commune.css` (tailles de texte, bords, ombres, un seul style de bouton).
  Une fenêtre ne réutilise jamais une classe CSS du jeu.
