  const ENEMIES = {
    limace: { name: 'Limace grinçante', hp: 38, moves: [{ k: 'atk', v: 8, h: 1 }, { k: 'glue', v: 1 }, { k: 'atk', v: 10, h: 1 }] },
    corbeau: { name: 'Corbeau chapardeur', hp: 28, moves: [{ k: 'atk', v: 5, h: 2 }, { k: 'steal' }, { k: 'atk', v: 6, h: 2 }] },
    bolet: { name: 'Bolet grognon', hp: 45, moves: [{ k: 'block', v: 10 }, { k: 'atk', v: 14, h: 1 }, { k: 'buff', v: 3 }] },
    guepe: { name: 'Guêpe teigneuse', hp: 27, moves: [{ k: 'atk', v: 5, h: 3 }, { k: 'atk', v: 10, h: 1 }, { k: 'buff', v: 2 }] },
    taupe: { name: 'Taupe fouisseuse', hp: 94, moves: [{ k: 'atk', v: 14, h: 1 }, { k: 'glue', v: 2 }, { k: 'atk', v: 8, h: 2 }, { k: 'block', v: 14 }, { k: 'buff', v: 2 }] },
    rat: { name: 'Rat du grenier', hp: 140, moves: [{ k: 'atk', v: 9, h: 2 }, { k: 'steal' }, { k: 'block', v: 12 }, { k: 'atk', v: 22, h: 1 }, { k: 'buff', v: 3 }] },
    epouvantail: { name: 'Épouvantail en chef', hp: 138, moves: [{ k: 'curse', v: 2 }, { k: 'atk', v: 7, h: 3 }, { k: 'block', v: 14 }, { k: 'atk', v: 23, h: 1 }, { k: 'buff', v: 2 }] },
  };
  const FIGHTS = [
    { name: 'Carré de laitues', foes: ['limace', 'corbeau'] },
    { name: 'Rang de tomates', foes: ['guepe', 'bolet'] },
    { name: 'La serre', foes: ['limace', 'guepe', 'corbeau'] },
    { name: 'Tas de compost', foes: ['taupe'], elite: true },
    { name: 'Le verger', foes: ['corbeau', 'bolet'], hpx: 1.25, str: 1 },
    { name: 'Les ruches', foes: ['guepe', 'guepe'], hpx: 1.45 },
    { name: 'Le grenier', foes: ['rat'], elite: true },
    { name: 'Grand champ', foes: ['epouvantail'], boss: true, hpx: 1.3, str: 2 },
  ];
  // Le chemin de l'expédition : F = combat (dans l'ordre de FIGHTS), E = événement hors combat.
  const PATH = ['F', 'E', 'F', 'F', 'E', 'F', 'E', 'F', 'F', 'E', 'F', 'E', 'F'];
  // Événements : un court texte et 2 choix d'une ligne. Effets : heal, healPct, maxhp, hp (coût), cards (carte au choix), relic, prune, curse.
  const EVENTS = {
    puits: { name: 'Le vieux puits', txt: 'Un puits moussu au bord du chemin. L’eau a l’air fraîche.', opts: [
      { n: 'Boire', txt: 'Soigne 15 PV.', heal: 15 }, { n: 'Jeter un caillou', txt: '+5 PV max.', maxhp: 5 }] },
    marchand: { name: 'Le marchand de graines', txt: 'Un hérisson vend des sachets de graines rares. Il se paie en sève.', opts: [
      { n: 'Acheter', txt: 'Perds 8 PV, puis choisis une carte Rare ou mieux.', hp: 8, cards: 'rare' }, { n: 'Partir', txt: 'Tu reprends la route.' }] },
    cabane: { name: 'La cabane à outils', txt: 'La porte grince. Des outils rouillés et un vieux coffre.', opts: [
      { n: 'Fouiller le coffre', txt: 'Choisis une relique Commune et plante-la.', relic: 'C' }, { n: 'Ranger ton sac', txt: 'Retire une carte de ton deck.', prune: true }] },
    orage: { name: 'Orage d’été', txt: 'Le ciel gronde. Un éclair frappe un vieux chêne tout près.', opts: [
      { n: 'Courir au chêne', txt: 'Perds 6 PV, puis choisis une carte Épique ou mieux.', hp: 6, cards: 'epic' }, { n: 'T’abriter', txt: 'Soigne 5 PV.', heal: 5 }] },
    ruche: { name: 'La ruche sauvage', txt: 'Du miel coule d’un tronc creux. Les abeilles dorment… presque.', opts: [
      { n: 'Prendre le miel', txt: '+8 PV max, mais un Chiendent rejoint ton deck.', maxhp: 8, curse: 1 }, { n: 'Partir doucement', txt: 'Tu reprends la route.' }] },
    feu: { name: 'Le feu de camp', txt: 'Dernière halte avant le Grand champ. Les braises crépitent.', opts: [
      { n: 'Te reposer', txt: 'Soigne 30 % de tes PV max.', healPct: 30 }, { n: 'T’entraîner', txt: 'Choisis une carte Rare ou mieux.', cards: 'rare' }] },
  };
  const EVENT_POOL = ['puits', 'marchand', 'cabane', 'orage', 'ruche'];
  const STARTER = ['taille', 'taille', 'taille', 'garde', 'garde', 'garde', 'etin', 'etin', 'racine', 'echo'];
  const POOL = Object.keys(CARDS).filter(k => !CARDS[k].junk && !['taille', 'garde', 'etin', 'racine', 'echo'].includes(k));
  const WEIGHTS = { normal: { C: 58, R: 30, E: 10, L: 2 }, elite: { C: 0, R: 62, E: 30, L: 8 }, rare: { C: 0, R: 65, E: 28, L: 7 }, epic: { C: 0, R: 0, E: 80, L: 20 } };
  const HEAL_AFTER = 6, MIN_DECK = 6;

