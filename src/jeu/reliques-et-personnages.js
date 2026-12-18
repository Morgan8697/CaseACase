// Reliques (plantées sur une case pour toute l'expédition), personnages jouables et textes des combos.
// Reliques : chacune se plante sur UNE case de la grille pour toute l'expédition.
// Toute carte posée sur cette case profite de son effet. Une règle d'une ligne par relique.
// add (+valeur), extra (effet ajouté), feed (bonus aux voisines), aoe, discount (coût), mult (×), grow (+ par victoire), twice (2 activations).
export const RELICS = {
  aiguise: { name: 'Pierre à aiguiser', ic: '🪨', r: 'C', add: 3, txt: 'La carte posée ici gagne +3.' },
  coquille: { name: 'Coquille', ic: '🐚', r: 'C', extra: { tag: 'garde', val: 4 }, txt: 'La carte posée ici te donne aussi 4 armure.' },
  source: { name: 'Petite source', ic: '💧', r: 'C', extra: { tag: 'racine', val: 3 }, txt: 'La carte posée ici te soigne aussi de 3 PV.' },
  charbon: { name: 'Charbon ardent', ic: '♨️', r: 'C', extra: { tag: 'feu', val: 0, burn: 3 }, txt: 'La carte posée ici pose aussi 3 Brûlure sur la cible.' },
  ronce: { name: 'Ronce', ic: '🌹', r: 'C', extra: { tag: 'garde', val: 0, thorns: 3 }, txt: 'La carte posée ici te donne aussi 3 Épines.' },
  terreau: { name: 'Terreau', ic: '🪱', r: 'R', feed: 2, txt: 'La carte posée ici donne +2 à ses voisines.' },
  girouette: { name: 'Girouette', ic: '🐓', r: 'R', aoe: true, txt: 'La carte posée ici touche tous les ennemis.' },
  sablier: { name: 'Sablier', ic: '⏳', r: 'R', extra: { tag: 'racine', val: 0, draw: 1 }, txt: 'Une carte posée ici te fait piocher 1 carte de plus au prochain tour.' },
  lanterne: { name: 'Lanterne', ic: '🏮', r: 'R', discount: 1, txt: 'La carte posée ici coûte 1 énergie de moins.' },
  etoile: { name: 'Étoile filante', ic: '✨', r: 'E', mult: 1.5, txt: 'Cette case multiplie par 1,5, comme la case étoile (bonus aux voisines compris).' },
  graine: { name: 'Graine d’or', ic: '🌰', r: 'E', grow: 2, txt: 'La carte posée ici gagne +2 par combat gagné depuis que la graine est plantée.' },
  cloche: { name: 'Cloche', ic: '🔔', r: 'L', twice: true, txt: 'La carte posée ici s’active deux fois.' },
  // Reliques d'ordre : les cartes se jouent l'une après l'autre (numéros sur la grille), et l'ordre compte.
  lievre: { name: 'Lièvre', ic: '', r: 'C', first: true, txt: 'La carte posée ici est jouée en premier.' },
  escargot: { name: 'Escargot', ic: '', r: 'C', last: true, txt: 'La carte posée ici est jouée en dernier.' },
  relais: { name: 'Relais', ic: '', r: 'C', relay: 3, txt: 'La carte jouée juste après celle-ci gagne +3.' },
  neige: { name: 'Boule de neige', ic: '', r: 'R', snow: 2, txt: 'La carte posée ici gagne +2 par carte jouée avant elle.' },
  tresse: { name: 'Tresse', ic: '', r: 'R', braid: 5, txt: 'La carte posée ici gagne +5 si la carte jouée juste avant est d’une autre famille.' },
  coq: { name: 'Coq matinal', ic: '', r: 'R', dawn: true, txt: 'Jouée en premier, la carte posée ici vaut double.' },
  miroir: { name: 'Miroir de poche', ic: '', r: 'E', mirror: true, txt: 'La carte posée ici rejoue aussi la carte jouée juste avant.' },
  ritournelle: { name: 'Ritournelle', ic: '', r: 'L', reprise: true, txt: 'Jouée en dernier, la carte posée ici rejoue aussi la première carte du tour.' },
};
// Personnages jouables : chacun a un petit avantage passif d'une ligne. Sans personnage (vieille sauvegarde) = Brin.
export const HEROES = {
  brin: { name: 'Brin', title: 'chevalier de mousse', txt: 'Commence avec 45 PV au lieu de 40.', hp: 5 },
  pique: { name: 'Pique', title: 'la hérissonne', txt: 'Chaque tour, tu as 3 Épines.', thorns: 3 },
  lucie: { name: 'Lucie', title: 'la luciole', txt: 'La première carte jouée chaque tour pose aussi 3 Brûlure.', firstBurn: 3 },
  tic: { name: 'Tic', title: 'le grillon', txt: 'La dernière carte jouée chaque tour gagne +2.', lastAdd: 2 },
};
export const heroOf = S => HEROES[S.hero] || HEROES.brin;
export const RELIC_W = { start: { C: 60, R: 35, E: 5, L: 0 }, mid: { C: 40, R: 42, E: 15, L: 3 }, elite: { C: 0, R: 50, E: 38, L: 12 } };
export const CELLN = ['en haut à gauche', 'en haut', 'en haut à droite', 'à gauche', 'au centre', 'à droite', 'en bas à gauche', 'en bas', 'en bas à droite'];
export const COMBOS = [
  { n: 'Rafale', a: 'lame', b: 'lame', txt: 'Chaque Lame gagne +3 dégâts par Lame voisine.' },
  { n: 'Embrasement', a: 'feu', b: 'feu', txt: 'Une Étincelle voisine d’une autre touche tous les ennemis.' },
  { n: 'Riposte', a: 'garde', b: 'lame', txt: 'La Garde donne 3 Épines : chaque coup reçu blesse l’attaquant.' },
  { n: 'Engrais', a: 'racine', b: '*', txt: 'Une Racine donne un bonus à ses voisines (+2 pour la Pousse).' },
  { n: 'Écho', a: 'echo', b: '↑', txt: 'L’Écho rejoue la carte du dessus, combos compris.' },
  { n: 'Reliques', a: '◆', b: '', txt: 'Une relique se plante sur une case pour toute l’expédition. Toute carte posée sur cette case profite de son effet.' },
  { n: 'Case étoile', a: '★', b: '', txt: 'La case du centre multiplie par 1,5 la valeur de la carte, et aussi les bonus qu’elle donne à ses voisines (Arrosoir +4 → +6).' },
];
