// Cartes : familles, raretés, les cartes, le deck de départ et les chances de chaque rareté en récompense.
export const TAGS = {
  lame: { n: 'Lame', c: '#e2412b' },
  garde: { n: 'Garde', c: '#2f7fd1' },
  feu: { n: 'Étincelle', c: '#f28a1a' },
  racine: { n: 'Racine', c: '#3f9d4a' },
  echo: { n: 'Écho', c: '#8b5bc4' },
  malus: { n: 'Malus', c: '#8a8172' },
};
export const RARITY = {
  C: { n: 'Commune' },
  R: { n: 'Rare' },
  E: { n: 'Épique' },
  L: { n: 'Légendaire' },
  M: { n: 'Malus' },
};
// Champs : val (valeur de base), hits (coups), aoe (tous les ennemis), burn (Brûlure posée), pierce (ignore l'armure),
// thorns (Épines), feed (bonus donné aux voisines), perNbr (bonus par voisine occupée), corner (×2 dans un coin),
// eph (Éphémère : part en exil après usage), keep (armure gardée au tour suivant), draw / energy (bonus au prochain tour),
// burnx2 (double la Brûlure de la cible), lameAura / gardeAura (bonus aux voisines de cette famille), global (bonus à toute la grille),
// copy (Écho : up, left, up2, all), junk (carte malus).
export const CARDS = {
  // Lames
  taille: { name: 'Taille', tag: 'lame', r: 'C', cost: 1, val: 6, txt: 'Inflige 6 dégâts à la cible.', short: '6 dégâts' },
  estoc: { name: 'Estoc', tag: 'lame', r: 'C', cost: 1, val: 5, pierce: true, txt: 'Inflige 5 dégâts qui ignorent l’armure.', short: '5 perçants' },
  double: { name: 'Double taille', tag: 'lame', r: 'C', cost: 1, val: 3, hits: 2, txt: 'Inflige 3 dégâts deux fois. Chaque bonus compte deux fois.', short: '3 × 2' },
  faux: { name: 'Faux de jardin', tag: 'lame', r: 'R', cost: 2, val: 7, aoe: true, txt: 'Inflige 7 dégâts à tous les ennemis.', short: '7 à tous' },
  ronces: { name: 'Coupe-ronces', tag: 'lame', r: 'R', cost: 1, val: 3, perNbr: 3, txt: 'Inflige 3 dégâts, +3 par voisine occupée.', short: '3 +3/voisine' },
  secateur: { name: 'Sécateur', tag: 'lame', r: 'R', cost: 1, val: 6, corner: true, txt: 'Inflige 6 dégâts. Double sa valeur dans un coin.', short: '6, coin ×2' },
  rosee: { name: 'Lame de rosée', tag: 'lame', r: 'E', cost: 0, val: 5, eph: true, txt: 'Inflige 5 dégâts. Éphémère : exilée jusqu’à la fin du combat.', short: '5, éphémère' },
  chene: { name: 'Épée de chêne', tag: 'lame', r: 'E', cost: 2, val: 12, lameAura: 3, txt: 'Inflige 12 dégâts. Ses Lames voisines gagnent +3.', short: '12, Lames +3' },
  saison: { name: 'Tranche-saison', tag: 'lame', r: 'L', cost: 2, val: 5, hits: 3, pierce: true, txt: 'Inflige 5 dégâts trois fois, en ignorant l’armure.', short: '5 × 3 perçants' },
  // Gardes
  garde: { name: 'Parade', tag: 'garde', r: 'C', cost: 1, val: 5, txt: 'Gagne 5 armure.', short: '5 armure' },
  ecorce: { name: 'Bouclier d’écorce', tag: 'garde', r: 'C', cost: 2, val: 12, txt: 'Gagne 12 armure.', short: '12 armure' },
  carapace: { name: 'Carapace', tag: 'garde', r: 'C', cost: 1, val: 4, thorns: 2, txt: 'Gagne 4 armure et 2 Épines.', short: '4 armure, épines' },
  mousse: { name: 'Mur de mousse', tag: 'garde', r: 'R', cost: 1, val: 2, perNbr: 3, txt: 'Gagne 2 armure, +3 par voisine occupée.', short: '2 +3/voisine' },
  renfort: { name: 'Renfort', tag: 'garde', r: 'R', cost: 1, val: 6, gardeAura: 3, txt: 'Gagne 6 armure. Ses Gardes voisines gagnent +3.', short: '6, Gardes +3' },
  fort: { name: 'Fort de racines', tag: 'garde', r: 'E', cost: 2, val: 11, keep: true, txt: 'Gagne 11 armure. Ton armure ne disparaît pas au prochain tour.', short: '11, durable' },
  egide: { name: 'Égide du potager', tag: 'garde', r: 'L', cost: 1, val: 10, thorns: 5, eph: true, txt: 'Gagne 10 armure et 5 Épines. Éphémère.', short: '10 + 5 épines' },
  // Étincelles
  etin: { name: 'Étincelle', tag: 'feu', r: 'C', cost: 1, val: 0, burn: 4, txt: 'Pose 4 Brûlure sur la cible : 4 dégâts au début de son tour, puis 3, 2, 1.', short: '4 brûlure' },
  braise: { name: 'Braise', tag: 'feu', r: 'C', cost: 1, val: 2, burn: 4, txt: 'Inflige 2 dégâts et 4 Brûlure.', short: '2 + 4 brûlure' },
  flamme: { name: 'Flammèche', tag: 'feu', r: 'C', cost: 0, val: 3, txt: 'Inflige 3 dégâts. Ne coûte rien.', short: '3 dégâts' },
  follet: { name: 'Feu follet', tag: 'feu', r: 'R', cost: 1, val: 4, aoe: true, txt: 'Inflige 4 dégâts à tous les ennemis.', short: '4 à tous' },
  fournaise: { name: 'Fournaise', tag: 'feu', r: 'E', cost: 2, val: 7, burnx2: true, txt: 'Inflige 7 dégâts, puis double la Brûlure de la cible.', short: '7, brûlure ×2' },
  phenix: { name: 'Phénix de paille', tag: 'feu', r: 'L', cost: 2, val: 6, aoe: true, burn: 3, txt: 'Inflige 6 dégâts et 3 Brûlure à tous les ennemis.', short: '6 + 3 brûl. à tous' },
  // Racines
  racine: { name: 'Pousse', tag: 'racine', r: 'C', cost: 1, val: 2, feed: 2, txt: 'Soigne 2 PV. Ses voisines gagnent +2.', short: 'Soin 2, voisines +2' },
  bourgeon: { name: 'Bourgeon', tag: 'racine', r: 'C', cost: 0, val: 0, feed: 1, draw: 1, txt: 'Ses voisines gagnent +1. Pioche 1 carte de plus au prochain tour.', short: '+1, pioche +1' },
  seve: { name: 'Sève', tag: 'racine', r: 'R', cost: 1, val: 6, txt: 'Soigne 6 PV.', short: 'Soin 6' },
  arrosoir: { name: 'Arrosoir', tag: 'racine', r: 'R', cost: 1, val: 0, feed: 4, txt: 'Ses voisines gagnent +4.', short: 'Voisines +4' },
  vieux: { name: 'Vieux chêne', tag: 'racine', r: 'E', cost: 2, val: 3, feed: 3, energy: 1, txt: 'Soigne 3 PV. Ses voisines gagnent +3. +1 énergie au prochain tour.', short: 'Voisines +3, énergie +1' },
  foret: { name: 'Cœur de forêt', tag: 'racine', r: 'L', cost: 2, val: 4, global: 3, txt: 'Soigne 4 PV. Toutes les autres cartes de la grille gagnent +3.', short: 'Toute la grille +3' },
  // Échos
  echo: { name: 'Écho', tag: 'echo', r: 'C', cost: 0, val: 0, copy: 'up', txt: 'Rejoue la carte posée juste au-dessus.', short: 'Copie le dessus' },
  reflet: { name: 'Reflet', tag: 'echo', r: 'R', cost: 0, val: 0, copy: 'left', txt: 'Rejoue la carte posée juste à gauche.', short: 'Copie la gauche' },
  miroir: { name: 'Miroir double', tag: 'echo', r: 'E', cost: 1, val: 0, copy: 'up2', txt: 'Rejoue la carte du dessus avec une valeur doublée.', short: 'Dessus ×2' },
  carillon: { name: 'Carillon', tag: 'echo', r: 'L', cost: 1, val: 0, copy: 'all', txt: 'Rejoue chacune de ses voisines qui n’est pas un Écho.', short: 'Copie ses voisines' },
  // Malus
  chiendent: { name: 'Chiendent', tag: 'malus', r: 'M', cost: 1, val: 0, eph: true, junk: true, txt: 'Ne fait rien. Pose-le pour l’exiler jusqu’à la fin du combat.', short: 'Ne fait rien' },
};
export const STARTER = ['taille', 'taille', 'taille', 'garde', 'garde', 'garde', 'etin', 'etin', 'racine', 'echo'];
export const POOL = Object.keys(CARDS).filter(k => !CARDS[k].junk && !['taille', 'garde', 'etin', 'racine', 'echo'].includes(k));
export const WEIGHTS = { normal: { C: 58, R: 30, E: 10, L: 2 }, elite: { C: 0, R: 62, E: 30, L: 8 }, rare: { C: 0, R: 65, E: 28, L: 7 }, epic: { C: 0, R: 0, E: 80, L: 20 } };
export const HEAL_AFTER = 6, MIN_DECK = 6;
