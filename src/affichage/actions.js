// Actions du joueur : chaque appui devient une action GAME.act, puis l'écran s'anime vers le nouvel état.
import { GAME } from '../jeu/index.js';
import { minCost, relOf } from './cartes-et-grille.js';
import { cine, show } from './cinematiques.js';
import { $, reduce } from './dessins.js';
import { render } from './ecran.js';
import { ui } from './etat.js';
import { persist, seed } from './sauvegarde.js';
import { SND, sndBtn } from './son.js';
import { copyTrace, saveTrace, trace } from './trace.js';
import { quitTuto, startTuto } from './tutoriel.js';

function dispatch(a) {
  const before = ui.S, r = GAME.act(ui.S, a);
  if (r.error) { $('hint').textContent = r.error; SND.sfx('error'); return false; }
  SND.sfx({ place: 'place', unplace: 'unplace', pick: 'coin', relic: 'chime', hero: 'chime', event: 'chime', end: 'whoosh', prune: 'unplace' }[a.t] || 'tap');
  try { if (!ui.S.tuto) trace(a, before, r); } catch (e) { /* la trace ne doit jamais bloquer le jeu */ }
  ui.S = r.state; ui.fresh = false; persist(); show(before, r.state, a, r.events); return true;
}
export const reset = st => { ui.TRACE = []; ui.S = st; ui.fresh = true; persist(); saveTrace(); ui.hsel = null; ui.sel = null; ui.rsel = null; ui.prune = false; ui.psel = null; ui.view = null; render(); cine('intro'); };
export function brancherEvenements() {
  document.addEventListener('click', ev => {
    const sb = ev.target.closest('#snd'); if (sb) { SND.toggle(); SND.unlock(); sndBtn(); return; }
    if (ui.busy) { ui.skip = true; if (ui.skipWake) ui.skipWake(); return; }
    const t = ev.target.closest('button'); if (!t) return;
    // Tutoriel
    if (t.id === 'tutoPasse' || t.id === 'tutoFin') { quitTuto(); return; }
    if (t.id === 'tutoGo' || t.id === 'tutoRejoue' || t.id === 'tutoAide') { startTuto(); return; }
    if (t.id === 'new' && !ui.fresh && !['won', 'lost'].includes(ui.S.phase) && !t.dataset.arm) {
      t.dataset.arm = '1'; const old = t.innerHTML; t.innerHTML = '<span>Sûr ?</span>'; t.classList.add('arm');
      $('hint').textContent = 'Retouche « Nouvelle partie » pour abandonner l’expédition en cours.';
      setTimeout(() => { if (t.dataset.arm) { delete t.dataset.arm; t.innerHTML = old; t.classList.remove('arm'); } }, 3500); return;
    }
    if (t.id === 'new' || t.id === 'again') { if (t.dataset.arm) delete t.dataset.arm; reset(GAME.newGame(seed())); return; }
    if (t.id === 'retry') { reset(GAME.newGame(ui.S.seed)); return; }
    if (t.id === 'copyTrace') { copyTrace(); return; }
    if (t.id === 'back') { $('app').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
    if (t.id === 'help') { ui.view = null; render(); $('guide').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
    if (t.id === 'shClose') { ui.view = null; render(); return; }
    if (t.dataset.view) { ui.view = t.dataset.view; render(); return; }
    if (t.id === 'pDraw') { ui.view = 'draw'; render(); return; }
    if (t.id === 'pDisc') { ui.view = ui.S.discard.length || !ui.S.exile.length ? 'discard' : 'exile'; render(); return; }
    if (t.id === 'deckBtn') { ui.view = 'deck'; render(); return; }
    // Reliques
    if (t.dataset.hero != null) { ui.hsel = t.dataset.hero; SND.sfx('tap'); render(); return; }
    if (t.id === 'heroGo' && ui.hsel) { const k = ui.hsel; ui.hsel = null; dispatch({ t: 'hero', k }); return; }
    if (t.dataset.relic != null) { ui.rlsel = ui.rlsel === +t.dataset.relic ? null : +t.dataset.relic; if (ui.rlsel != null && ui.plsel != null) { const i = ui.rlsel, cell = ui.plsel; ui.rlsel = ui.plsel = null; dispatch({ t: 'relic', i, cell }); } else { SND.sfx('tap'); render(); } return; }
    if (t.dataset.plant != null) { ui.plsel = ui.plsel === +t.dataset.plant ? null : +t.dataset.plant; if (ui.rlsel != null && ui.plsel != null) { const i = ui.rlsel, cell = ui.plsel; ui.rlsel = ui.plsel = null; dispatch({ t: 'relic', i, cell }); } else { SND.sfx('tap'); render(); } return; }
    if (t.id === 'plantOk' && ui.rlsel != null && ui.plsel != null) { const i = ui.rlsel, cell = ui.plsel; ui.rlsel = ui.plsel = null; dispatch({ t: 'relic', i, cell }); return; }
    if (t.id === 'relSkip') { ui.rlsel = ui.plsel = null; dispatch({ t: 'skip' }); return; }
    // Récompenses
    if (t.dataset.pick != null) { const i = +t.dataset.pick; if (ui.rsel === i) { ui.rsel = null; dispatch({ t: 'pick', i }); return; } ui.rsel = i; SND.sfx('tap'); render(); return; }
    if (t.id === 'take' && ui.rsel != null) { const i = ui.rsel; ui.rsel = null; dispatch({ t: 'pick', i }); return; }
    if (t.id === 'skip') { ui.rsel = null; ui.prune = false; ui.psel = null; dispatch({ t: 'skip' }); return; }
    // Événements
    if (t.dataset.evo != null) { dispatch({ t: 'event', o: +t.dataset.evo }); return; }
    if (t.id === 'pruneGo') { ui.prune = true; ui.psel = null; render(); return; }
    if (t.id === 'pruneBack') { ui.prune = false; ui.psel = null; render(); return; }
    if (t.dataset.prune != null) { ui.psel = ui.psel === +t.dataset.prune ? null : +t.dataset.prune; SND.sfx('tap'); render(); return; }
    if (t.id === 'pruneOk' && ui.psel != null) { const id = ui.psel; ui.prune = false; ui.psel = null; ui.rsel = null; dispatch({ t: 'prune', id }); return; }
    // Combat
    if (t.id === 'end') { ui.sel = null; dispatch({ t: 'end' }); return; }
    if (t.dataset.i != null) { dispatch({ t: 'target', i: +t.dataset.i }); return; }
    if (t.dataset.id != null) {
      const id = +t.dataset.id, c = ui.S.hand.find(x => x.id === id);
      if (c && minCost(c.k) > ui.S.energy) { $('hint').textContent = 'Pas assez d’énergie pour ' + GAME.CARDS[c.k].name + '.'; return; }
      ui.sel = ui.sel === id ? null : id; SND.sfx('tap'); render(); return;
    }
    if (t.dataset.cell != null) {
      const cell = +t.dataset.cell;
      if (ui.S.board[cell] && ui.sel != null) {
        // Une carte choisie sur une case occupée : on échange les deux cartes.
        const id = ui.sel; ui.sel = null;
        const r1 = GAME.act(ui.S, { t: 'unplace', cell }), r2 = r1.error ? r1 : GAME.act(r1.state, { t: 'place', id, cell });
        if (r2.error) { render(); $('hint').textContent = r2.error; return; }
        try { trace({ t: 'swap' }, ui.S, r2); } catch (e) {}
        ui.S = r2.state; ui.fresh = false; persist(); render(); return;
      }
      if (ui.S.board[cell]) { ui.sel = null; dispatch({ t: 'unplace', cell }); return; }
      if (ui.sel != null) { const id = ui.sel; ui.sel = null; if (!dispatch({ t: 'place', id, cell })) render(); }
      else if (relOf(cell)) { const RL = relOf(cell); $('hint').textContent = `${RL.name} : ${RL.txt}`; $('hint').classList.add('on'); }
    }
  });
  document.addEventListener('dragstart', ev => { const c = ev.target.closest('.card[data-id]'); if (c) { ui.sel = +c.dataset.id; ev.dataTransfer.setData('text/plain', c.dataset.id); } });
  document.addEventListener('dragover', ev => { const c = ev.target.closest('.cell'); if (c && !c.classList.contains('full')) ev.preventDefault(); });
  document.addEventListener('drop', ev => {
    const c = ev.target.closest('.cell'); if (!c) return; ev.preventDefault();
    const id = +ev.dataTransfer.getData('text/plain'); ui.sel = null;
    if (!dispatch({ t: 'place', id, cell: +c.dataset.cell })) render();
  });
  document.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape') return;
    if (ui.view) { ui.view = null; render(); } else if (ui.sel != null) { ui.sel = null; render(); }
  });
  $('sheet').addEventListener('click', ev => { if (ev.target.id === 'sheet') { ui.view = null; render(); } });
}
