#!/bin/sh
# Assemble les sources en une seule page : index.html (ce qui est publié).
# Écrit aussi build/logic.js : la logique seule, pour les tests et le bot (node).
# Les fichiers sont des morceaux d'un même script : l'ordre ci-dessous compte.
set -e
cd "$(dirname "$0")"
mkdir -p build
cat src/jeu/1-donnees-cartes.js src/jeu/2-donnees-ennemis-chemin.js src/jeu/3-donnees-reliques-personnages.js \
    src/jeu/4-partie-et-tours.js src/jeu/5-grille.js src/jeu/6-combat.js src/jeu/7-expedition-et-actions.js > build/logic.js
{
  cat src/page/1-debut.html src/page/2-style-base.css src/page/3-style-cartes-reliques.css \
      src/page/4-style-telephone-et-ajouts.css src/page/5-base-commune.css src/page/6-ecran.html
  cat build/logic.js
  printf '</script>\n<script>\n'
  cat src/affichage/1-icones-et-dessins.js src/affichage/2-cartes-et-grille.js src/affichage/3-ecran.js \
      src/affichage/4-son.js src/affichage/5-animations.js src/affichage/6-cinematiques.js \
      src/affichage/7-trace.js src/affichage/8-tutoriel.js src/affichage/9-actions-et-sauvegarde.js
  printf '\n</script>\n</body>\n</html>\n'
} > index.html
echo "index.html : $(wc -c < index.html) octets"
