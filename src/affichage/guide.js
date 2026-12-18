// Guide sous le jeu : combos, reliques et cartothèque. Rempli une fois au démarrage.
import { GAME } from '../jeu/index.js';
import { cardHTML, gem, RORDER } from './cartes-et-grille.js';
import { $, esc, glyph, ricon, STARICON, svgIcon } from './dessins.js';

export function remplirGuide() {
  // Guide : combos et cartothèque (toutes les cartes, par famille).
  $('combos').innerHTML = GAME.COMBOS.map(c => {
    const icons = [c.a, c.b].filter(x => GAME.TAGS[x]).map(x => glyph(x, 'gl xs')).join('');
    return `<li>${icons || `<span class="sx">${c.a === '◆' ? ricon('cloche') : svgIcon(STARICON)}</span>`}<div><b>${esc(c.n)}</b><span>${esc(c.txt)}</span></div></li>`;
  }).join('');
  $('relcodex').innerHTML = Object.keys(GAME.RELICS).sort((a, b) => RORDER[GAME.RELICS[a].r] - RORDER[GAME.RELICS[b].r]).map(k => { const R = GAME.RELICS[k]; return `<div class="relt r-${R.r}"><span class="ri">${ricon(k)}</span><span><b>${esc(R.name)} ${gem(R.r, 'gem')}</b><small>${esc(R.txt)}</small></span></div>`; }).join('');
  $('relcodexn').textContent = Object.keys(GAME.RELICS).length;
  const all = Object.keys(GAME.CARDS).filter(k => !GAME.CARDS[k].junk);
  $('codexn').textContent = all.length;
  $('rar').innerHTML = ['C', 'R', 'E', 'L'].map(r => `<span>${gem(r)} ${GAME.RARITY[r].n} <small>${all.filter(k => GAME.CARDS[k].r === r).length}</small></span>`).join('');
  $('codex').innerHTML = ['lame', 'garde', 'feu', 'racine', 'echo', 'malus'].map(tag => {
    const ks = Object.keys(GAME.CARDS).filter(k => GAME.CARDS[k].tag === tag).sort((a, b) => RORDER[GAME.CARDS[a].r] - RORDER[GAME.CARDS[b].r]);
    return `<h3>${glyph(tag, 'gl xs')} ${esc(GAME.TAGS[tag].n)}</h3><div class="grid">${ks.map(k => cardHTML(k, { big: true })).join('')}</div>`;
  }).join('');
}
