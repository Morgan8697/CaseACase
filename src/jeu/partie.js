// Nouvelle partie, tutoriel, début de combat et début de tour.
import { STARTER } from './cartes.js';
import { ENEMIES, FIGHTS } from './ennemis-et-chemin.js';
import { shuffle } from './hasard.js';
import { heroOf } from './reliques-et-personnages.js';

export function newGame(seed) {
  const S = {
    v: 4, seed: seed >>> 0, rng: seed >>> 0, fight: 0, node: 0, turn: 0, phase: 'play', event: null, seenEv: [], then: 'play',
    hp: 40, maxHp: 40, armor: 0, thorns: 0, keepArmor: false, energy: 3, maxEnergy: 3, stolen: 0, nextDraw: 0, nextEnergy: 0,
    deck: [], draw: [], hand: [], discard: [], exile: [], board: Array(9).fill(null), glued: [], target: 0, nextId: 1,
    enemies: [], reward: null, log: [], relics: Array(9).fill(null), relicOffer: null,
  };
  S.deck = STARTER.map(k => ({ id: S.nextId++, k }));
  startFight(S, []);
  S.phase = 'hero'; S.hero = null;
  return S;
}
// Tutoriel : un seul petit combat, toujours le même (une guêpe de 38 PV, qui ne tombe pas au 1er tour, et une main fixe). L'état porte tuto: true et n'est jamais sauvegardé.
export function newTutorial() {
  const S = newGame(7);
  const mk = k => ({ id: S.nextId++, k });
  S.tuto = true; S.hero = 'brin'; S.phase = 'play'; S.relicOffer = null; S.log = [];
  S.enemies = [{ k: 'guepe', hp: 38, maxHp: 38, block: 0, burn: 0, str: 0, step: 0, alive: true }];
  S.hand = ['taille', 'taille', 'garde', 'etin', 'racine'].map(mk);
  // Prochaine main : la pioche se tire par la fin, donc Taille, Taille, Parade, Étincelle, Pousse.
  S.draw = ['racine', 'etin', 'garde', 'taille', 'taille'].map(mk);
  S.deck = [...S.hand, ...S.draw].map(c => ({ ...c }));
  S.discard = []; S.exile = []; S.board = Array(9).fill(null); S.glued = [];
  S.relics[1] = { k: 'aiguise', wins: 0 }; // une Pierre à aiguiser plantée en haut, pour montrer les reliques
  S.turn = 1; S.energy = S.maxEnergy; S.armor = 0; S.thorns = 0; S.target = 0;
  return S;
}
export function startFight(S, ev) {
  const f = FIGHTS[S.fight];
  S.enemies = f.foes.map(k => { const hp = Math.round(ENEMIES[k].hp * (f.hpx || 1)); return { k, hp, maxHp: hp, block: 0, burn: 0, str: f.str || 0, step: 0, alive: true }; });
  S.draw = shuffle(S, S.deck.map(c => ({ ...c })));
  S.hand = []; S.discard = []; S.exile = []; S.glued = []; S.board = Array(9).fill(null);
  S.turn = 0; S.armor = 0; S.thorns = 0; S.keepArmor = false; S.stolen = 0; S.nextDraw = 0; S.nextEnergy = 0; S.reward = null;
  ev.push({ t: 'note', txt: `Combat ${S.fight + 1} : ${f.name}.` });
  startTurn(S, ev);
}
function drawN(S, n) {
  while (n-- > 0) {
    if (!S.draw.length) { if (!S.discard.length) return; S.draw = shuffle(S, S.discard); S.discard = []; }
    S.hand.push(S.draw.pop());
  }
}
export function pickTarget(S) { return S.enemies[S.target] && S.enemies[S.target].alive ? S.target : S.enemies.findIndex(e => e.alive); }
export function startTurn(S, ev) {
  S.turn++;
  if (!S.keepArmor) S.armor = 0;
  else if (S.armor) ev.push({ t: 'note', txt: `Le fort de racines garde ${S.armor} armure.` });
  S.keepArmor = false; S.thorns = heroOf(S).thorns || 0;
  S.energy = Math.max(0, S.maxEnergy - S.stolen + S.nextEnergy);
  if (S.stolen) ev.push({ t: 'note', txt: 'On t’a chapardé 1 énergie ce tour.' });
  const n = 5 + S.nextDraw;
  S.stolen = 0; S.nextDraw = 0; S.nextEnergy = 0; S.board = Array(9).fill(null);
  drawN(S, n); S.phase = 'play'; S.target = Math.max(0, pickTarget(S));
}
