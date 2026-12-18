import { GAME } from '../jeu/index.js';
import { $ } from './dessins.js';
import { ui } from './etat.js';

// ===== Trace de partie, pour déboguer : un bloc par tour joué (avant, aperçu, événements, après). =====
const TRACE_MAX = 80, TKEY = 'cac-v2-trace';
const nm = k => (GAME.CARDS[k] ? GAME.CARDS[k].name : k);
function snap(st) {
  const F = GAME.FIGHTS[Math.min(st.fight, GAME.FIGHTS.length - 1)];
  const row = r => [0, 1, 2].map(c => { const i = r * 3 + c, b = st.board[i], rl = st.relics && st.relics[i]; return (b ? nm(b.k) : '·') + (i === GAME.CENTER ? '★' : '') + (rl ? `[${GAME.RELICS[rl.k].name}${rl.wins ? ' ' + rl.wins + 'v' : ''}]` : '') + (st.glued.includes(i) ? '(collante)' : ''); }).join(' | ');
  return [
    `Héros : ${st.hp}/${st.maxHp} PV, armure ${st.armor}, épines ${st.thorns}, énergie ${st.energy}`,
    'Ennemis : ' + st.enemies.map((e, i) => `${i === st.target ? '>' : ''}${GAME.ENEMIES[e.k].name} ${e.alive ? `${e.hp}/${e.maxHp} PV, armure ${e.block}, brûlure ${e.burn}, force ${e.str}` : 'vaincu'}`).join(' ; '),
    `Grille (${F ? F.name : ''}) :`, '  ' + row(0), '  ' + row(1), '  ' + row(2),
    'Main : ' + (st.hand.map(c => nm(c.k)).join(', ') || 'vide'),
    `Pioche ${st.draw.length}, défausse ${st.discard.length}, exil ${st.exile.length}`,
  ];
}
export function trace(a, before, r) {
  const head = `--- Combat ${before.fight + 1}, tour ${before.turn} · ${({ end: 'Jouer', pick: 'Prendre', prune: 'Retirer', skip: 'Passer', relic: 'Planter', event: 'Événement' })[a.t] || a.t}`;
  let lines;
  if (a.t === 'end') {
    const p = GAME.preview(before), c = GAME.computeBoard(before);
    lines = [head, 'AVANT', ...snap(before),
      `Aperçu : ${p.dmg} dégâts, brûlure par ennemi [${p.burnBy.join(', ')}], ${p.armor} armure, ${p.heal} soin`,
      'Cases calculées : ' + c.map((e, i) => (e ? `${i}:${nm(e.k)}=${e.val}${e.burn ? ' brûl.' + e.burn : ''}${e.aoe ? ' tous' : ''}${e.combos.length ? ' [' + e.combos.join(', ') + ']' : ''}` : null)).filter(Boolean).join(' ; '),
      'ÉVÉNEMENTS', ...r.events.filter(e => e.t !== 'cell' && e.t !== 'act').map(e => '  ' + (e.txt || e.t + (e.v != null ? ' ' + e.v : ''))),
      'APRÈS', ...snap(r.state)];
  } else if (['hero', 'pick', 'prune', 'skip', 'relic', 'event'].includes(a.t)) {
    const offer = before.phase === 'relic' ? ' (offertes : ' + before.relicOffer.map(k => GAME.RELICS[k].name).join(', ') + ')' : '';
    const evo = a.t === 'event' ? ` ${GAME.EVENTS[before.event].name} : ${GAME.EVENTS[before.event].opts[a.o].n}` : '';
    lines = [head + evo + (a.t === 'hero' ? ' ' + GAME.HEROES[a.k].name : '') + (a.t === 'pick' ? ' ' + nm(before.reward[a.i]) : '') + offer, ...r.events.map(e => '  ' + (e.txt || e.t))];
  } else return;
  ui.TRACE.push(lines.join('\n'));
  if (ui.TRACE.length > TRACE_MAX) ui.TRACE = ui.TRACE.slice(-TRACE_MAX);
  saveTrace();
}
export function saveTrace() { try { localStorage.setItem(TKEY, JSON.stringify({ seed: ui.S.seed, t: ui.TRACE })); } catch {} }
export function loadTrace() { try { const d = JSON.parse(localStorage.getItem(TKEY) || 'null'); return d && d.seed === ui.S.seed ? d.t : []; } catch { return []; } }
function traceText() {
  return [`Case à case : l’expédition · trace de partie`, `Seed ${ui.S.seed} · combat ${ui.S.fight + 1}, tour ${ui.S.turn} · ${new Date().toISOString()}`, ...ui.TRACE, '--- ÉTAT ACTUEL', ...snap(ui.S)].join('\n');
}
export async function copyTrace() {
  const txt = traceText(), msg = $('traceMsg');
  try { await navigator.clipboard.writeText(txt); msg.textContent = `Trace copiée (${ui.TRACE.length} tours). Colle-la-moi dans le chat.`; $('traceBox').hidden = true; }
  catch { const t = $('traceBox'); t.hidden = false; t.value = txt; t.focus(); t.select(); msg.textContent = 'Copie automatique impossible : sélectionne le texte ci-dessous et copie-le.'; }
}
