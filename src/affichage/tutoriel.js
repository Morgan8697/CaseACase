import { GAME } from '../jeu/index.js';
import { reset } from './actions.js';
import { replaying } from './cartes-et-grille.js';
import { $, esc } from './dessins.js';
import { render } from './ecran.js';
import { ui } from './etat.js';
import { loadLocal, resume, seed } from './sauvegarde.js';

// ===== Tutoriel : un petit combat guidé contre une guêpe, avec une bulle d'une ligne à la place du titre. =====
// Le joueur joue lui-même; la bulle dit seulement quoi toucher. L'état du tutoriel (tuto: true) n'est jamais sauvegardé.
// Accès : la toute première visite (aucune sauvegarde) commence par lui; ensuite, bouton « Tutoriel » au choix du
// personnage et « Rejouer le tutoriel » dans l'Aide. Ici, que des fonctions : elles servent dès le démarrage.
export function tutoVu() { try { return localStorage.getItem('cac-tuto') === 'vu'; } catch { return true; } }
export function startTuto() {
  ui.sel = null; ui.rsel = null; ui.prune = false; ui.psel = null; ui.rlsel = null; ui.plsel = null; ui.hsel = null; ui.view = null;
  ui.S = GAME.newTutorial(); render();
  $('app').scrollIntoView({ behavior: 'auto' });
}
// Fin ou « Passer » : on retrouve la partie sauvegardée, sinon une nouvelle expédition.
export function quitTuto() {
  try { localStorage.setItem('cac-tuto', 'vu'); } catch {}
  ui.sel = null; ui.view = null;
  const local = loadLocal();
  if (local) resume(local.s, local.at, 'là où tu l’avais laissée');
  else reset(GAME.newGame(seed()));
}
// Fenêtre de fin : le but du vrai jeu en une phrase.
export function tutoFin() {
  const local = loadLocal(), going = local && !['won', 'lost', 'hero'].includes(local.s.phase);
  return (ui.S.phase === 'won' ? '<h2>Bien joué !</h2>' : '<h2>Presque !</h2><p>Colle tes cartes pour faire des combos.</p>') +
    `<p>Ton but : traverser l’expédition, ${GAME.FIGHTS.length} combats jusqu’à l’Épouvantail en chef. Après chaque victoire, ton deck grandit.</p>
      <div class="acts"><button id="tutoRejoue">Rejouer</button><button id="tutoFin" class="go sm">${going ? 'Reprendre' : 'Partir'}</button></div>`;
}
// La bulle de l'étape en cours, et ce qu'il faut toucher, qui pulse. Un voile assombrit tout l'écran; la bulle, la grille,
// la cible et la carte choisie passent par-dessus.
// Tour 1 : poser, combo, armure (Parade), énergie. Tour 2 : relique, soin (Pousse), ordre de jeu. Ensuite : finir la guêpe.
const TUTO_RELIC = 1;
export function renderTuto() {
  const on = !!(ui.S && ui.S.tuto), b = $('tuto');
  $('app').classList.toggle('en-tuto', on);
  document.querySelectorAll('.tuto-vise').forEach(e => e.classList.remove('tuto-vise'));
  document.querySelectorAll('.tuto-haut').forEach(e => e.classList.remove('tuto-haut'));
  let voile = $('tutoVoile');
  if (!voile) { voile = document.createElement('div'); voile.id = 'tutoVoile'; voile.className = 'tuto-voile'; voile.hidden = true; document.body.appendChild(voile); }
  voile.hidden = true;
  if (!on || ui.S.phase !== 'play') { b.hidden = true; return; }
  const all = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const cells = is => is.map(i => $('board').querySelector(`.cell[data-cell="${i}"]`));
  const empty = i => !ui.S.board[i] && !ui.S.glued.includes(i);
  const placed = all.filter(i => ui.S.board[i]);
  const onBoard = tag => placed.some(i => GAME.CARDS[ui.S.board[i].k].tag === tag);
  const handOf = tag => [...$('hand').querySelectorAll('.card:not([aria-disabled])')].filter(e => { const c = ui.S.hand.find(x => String(x.id) === e.dataset.id); return c && GAME.CARDS[c.k].tag === tag; });
  const anyHand = () => [...$('hand').querySelectorAll('.card:not([aria-disabled])')];
  // Une seule carte à la fois : la première de la famille voulue, sinon n'importe laquelle.
  const one = tag => { const t = handOf(tag); return t.length ? [t[0]] : anyHand().slice(0, 1); };
  const selTag = () => { const c = ui.sel != null && ui.S.hand.find(x => x.id === ui.sel); return c ? GAME.CARDS[c.k].tag : null; };
  const near = () => [...new Set(placed.flatMap(GAME.nbrs))].filter(empty);
  // Avec une carte choisie, on montre les cases; sinon les cartes de la main.
  const pick = (cards, where) => ui.sel == null ? cards : cells(where);
  let txt, vise = [];
  if (replaying()) txt = 'Tes cartes jouent, puis la guêpe attaque.';
  else if (ui.S.turn === 1 && !placed.length) {
    if (ui.sel == null) { txt = 'Bats la guêpe ! Touche une Taille dans ta main.'; vise = one('lame'); }
    else { txt = 'Puis touche une case de la grille.'; vise = cells(all.filter(empty)); }
  } else if (ui.S.turn === 1 && !GAME.links(ui.S).length) {
    if (!ui.S.energy) { txt = 'Plus d’énergie : touche une carte posée pour la reprendre.'; vise = cells(placed); }
    else if (placed.some(i => GAME.nbrs(i).some(j => ui.S.board[j]))) { txt = 'Pas de combo entre ces deux-là. Essaie deux Tailles côte à côte.'; vise = one('lame'); }
    else if (ui.sel == null) { txt = 'Pose une Taille juste à côté : les voisines font des combos.'; vise = one('lame'); }
    else { txt = 'Pose-la sur une case collée à ta 1re carte.'; vise = cells(near()); }
  } else if (ui.S.turn === 1 && ui.S.energy && !onBoard('garde') && handOf('garde').length) {
    txt = 'Combo ! La guêpe va piquer : une Parade te donne de l’armure.';
    vise = ui.sel == null ? [...one('garde'), ...$('foes').querySelectorAll('.intent')] : cells(all.filter(empty));
  } else if (ui.S.turn === 1 && !ui.S.energy) { txt = 'Chaque carte coûte 1 énergie, et tu n’en as plus. Touche Jouer.'; vise = [$('hero').querySelector('.en'), $('end')]; }
  else if (ui.S.turn === 1) { txt = 'Combo ! Les numéros donnent l’ordre de jeu. Touche Jouer.'; vise = [$('end')]; }
  else if (ui.S.turn === 2 && ui.S.energy && !ui.S.board[TUTO_RELIC] && empty(TUTO_RELIC)) {
    txt = 'Pose une Taille sur la relique : elle y gagne +3.';
    vise = pick([...one('lame'), ...cells([TUTO_RELIC])], [TUTO_RELIC]);
  } else if (ui.S.turn === 2 && ui.S.energy && !onBoard('racine') && handOf('racine').length && ui.S.hp < ui.S.maxHp) {
    txt = 'La Pousse te soigne et donne +2 à ses voisines.';
    vise = selTag() === 'racine' ? cells(near().length ? near() : all.filter(empty)) : ui.sel == null ? [...one('racine'), $('hero').querySelector('.hprow')] : cells(all.filter(empty));
  } else if (ui.S.turn === 2) { txt = 'Les numéros donnent l’ordre de jeu. Touche Jouer.'; vise = [$('end')]; }
  else if (!placed.length) { txt = 'En haut, la guêpe annonce son coup. À toi de la finir !'; vise = [...$('foes').querySelectorAll('.intent')]; }
  else { txt = 'Touche Jouer quand tu es prêt.'; vise = [$('end')]; }
  b.innerHTML = `<span>${esc(txt)}</span><button id="tutoPasse" class="tuto-passe">Passer</button>`;
  b.hidden = false;
  vise = vise.filter(Boolean);
  vise.forEach(e => e.classList.add('tuto-vise'));
  // Le voile : tout l'écran s'assombrit; la bulle, la grille, les cibles et la carte choisie restent claires au-dessus.
  if (!vise.length) return;
  const chosen = ui.sel != null && $('hand').querySelector(`.card[data-id="${ui.sel}"]`);
  const board = $('board').parentElement;
  [b, board, chosen, ...vise.filter(e => !board.contains(e))].filter(Boolean).forEach(e => e.classList.add('tuto-haut'));
  voile.hidden = false;
}
