import { GAME } from '../jeu/index.js';
import { animate, banner, fightBanner, wait } from './animations.js';
import { $, esc, heroNow, heroSpr, HEROSPR, K, reduce, SPRITE } from './dessins.js';
import { render } from './ecran.js';
import { ui } from './etat.js';
import { SND } from './son.js';

// ===== Cinématiques : départ, arrivée du boss, victoire, défaite. Purement visuelles : rien n'est sauvegardé,
// donc une partie reprise ne peut jamais rester coincée dessus. Un appui les passe en entier. =====
const BG = {
  night: `<defs><linearGradient id="gN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2550"/><stop offset="1" stop-color="#4a3c74"/></linearGradient></defs>
      <rect width="300" height="200" fill="url(#gN)"/><circle cx="238" cy="42" r="20" fill="#fff4dc" stroke="${K}" stroke-width="2"/><circle cx="246" cy="36" r="17" fill="#3a3868"/>
      <g fill="#fff4dc"><circle cx="30" cy="30" r="1.6"/><circle cx="80" cy="18" r="1.2"/><circle cx="130" cy="40" r="1.6"/><circle cx="180" cy="20" r="1.2"/><circle cx="60" cy="58" r="1"/><circle cx="200" cy="64" r="1.3"/></g>
      <path d="M0 150Q80 132 150 146T300 140V200H0z" fill="#2c4a2e" stroke="${K}" stroke-width="2.5"/>
      <g fill="#4f7d3f" stroke="${K}" stroke-width="1.6"><circle cx="40" cy="168" r="8"/><circle cx="72" cy="172" r="8"/><circle cx="104" cy="170" r="8"/><circle cx="200" cy="170" r="8"/><circle cx="232" cy="173" r="8"/><circle cx="264" cy="170" r="8"/></g>`,
  dusk: `<defs><linearGradient id="gD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b3a7a"/><stop offset=".6" stop-color="#e2412b"/><stop offset="1" stop-color="#f28a1a"/></linearGradient></defs>
      <rect width="300" height="200" fill="url(#gD)"/><circle cx="150" cy="150" r="46" fill="#ffd66b" opacity=".85"/>
      <path d="M0 160Q90 120 150 138T300 150V200H0z" fill="#3a2414" stroke="${K}" stroke-width="2.5"/>`,
  dawn: `<rect width="300" height="200" fill="#ffe08a"/><g class="rays" fill="#ffd23a" opacity=".7"><path d="M150 150L60 0h30zM150 150L130 0h40zM150 150L210 0h30zM150 150L280 20v30zM150 150L20 20v30z"/></g>
      <circle cx="150" cy="150" r="40" fill="#ffc93c" stroke="${K}" stroke-width="2.5"/>
      <path d="M0 150Q80 136 150 148T300 142V200H0z" fill="#7cc94f" stroke="${K}" stroke-width="2.5"/>
      <g fill="#e2412b" stroke="${K}" stroke-width="1.6"><circle cx="34" cy="172" r="6"/><circle cx="66" cy="176" r="6"/><circle cx="234" cy="176" r="6"/><circle cx="266" cy="172" r="6"/></g>`,
  storm: `<rect width="300" height="200" fill="#4b4f5c"/><g fill="#6b7080" stroke="${K}" stroke-width="2"><path d="M20 50a20 20 0 0 1 36-12 22 22 0 0 1 40 6 16 16 0 0 1-6 26H24a14 14 0 0 1-4-20z"/><path d="M180 36a20 20 0 0 1 36-12 22 22 0 0 1 40 6 16 16 0 0 1-6 26h-66a14 14 0 0 1-4-20z"/></g>
      <path d="M0 156Q90 140 150 150T300 146V200H0z" fill="#3b4a2a" stroke="${K}" stroke-width="2.5"/>`,
  wheat: `<defs><linearGradient id="gW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a8a"/><stop offset="1" stop-color="#f28a1a"/></linearGradient></defs>
      <rect width="300" height="200" fill="url(#gW)"/><g class="wind" stroke="#fff4dc" stroke-width="2" stroke-linecap="round" opacity=".7"><path d="M20 50h40M90 70h50M200 44h44"/></g>
      <path d="M0 140H300V200H0z" fill="#d9a441" stroke="${K}" stroke-width="2.5"/>
      <g class="sway" stroke="#8a5a1b" stroke-width="2" stroke-linecap="round">${Array.from({ length: 24 }, (_, i) => `<path d="M${6 + i * 12.5} 200V${146 - (i % 3) * 6}"/>`).join('')}</g>`,
};
const scene = (bg, acts, extra = '') => `<div class="cs bg-${bg}"><svg class="bgs" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${BG[bg]}</svg>${acts}${extra}</div>`;
const actor = (svg, cls, st) => `<div class="act ${cls}" style="${st}">${svg}</div>`;
const STRAW = `<div class="straw">${Array.from({ length: 10 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 5) * 0.12}s;--r:${(i * 53) % 360}deg"></i>`).join('')}</div>`;
const CONFETTI = `<div class="confetti">${Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 29) % 100}%;--d:${(i % 6) * 0.15}s;--c:${['#e2412b', '#2f7fd1', '#3f9d4a', '#ffc93c', '#8b5bc4'][i % 5]}"></i>`).join('')}</div>`;
const CINE = {
  intro: () => [
    { ms: 2900, html: scene('night', actor(SPRITE.limace, 'creep', 'left:4%;bottom:6%;width:30%') + actor(SPRITE.corbeau, 'fly', 'right:6%;top:16%;width:24%')), cap: 'Une nuit, au fond du potager…' },
    { ms: 3100, html: scene('dusk', actor(SPRITE.epouvantail, 'loom', 'left:30%;bottom:8%;width:40%') + actor(SPRITE.corbeau, 'fly', 'left:4%;top:10%;width:18%') + actor(SPRITE.corbeau, 'fly late', 'right:4%;top:20%;width:16%')), cap: 'L’Épouvantail en chef et ses nuisibles envahissent les plates-bandes.' },
    { ms: 3400, html: scene('dawn', ['brin', 'pique', 'lucie', 'tic'].map((k, i) => actor(HEROSPR[k], 'walkin', `left:${3 + i * 24}%;bottom:6%;width:22%;animation-delay:${i * 0.15}s`)).join('')), cap: `Quatre petits héros se lèvent pour les chasser : ${GAME.FIGHTS.length} combats jusqu’au Grand champ ! Qui part ?` },
  ],
  boss: () => [
    { ms: 2700, html: scene('wheat', ''), cap: 'Le Grand champ. Le vent tombe. Plus un corbeau ne chante.' },
    { ms: 3300, sfx: 'thunder', html: scene('storm', actor(SPRITE.epouvantail, 'rise', 'left:22%;bottom:4%;width:56%'), '<div class="flash"></div>'), cap: 'L’Épouvantail en chef se dresse devant toi !', cls: 'boss' },
  ],
  win: () => [
    { ms: 2700, sfx: 'die', html: scene('storm', actor(SPRITE.epouvantail, 'collapse', 'left:26%;bottom:4%;width:48%'), STRAW), cap: 'L’Épouvantail s’effondre dans un nuage de paille.' },
    { ms: 3400, sfx: 'win', html: scene('dawn', actor(heroSpr(), 'cheer', 'left:32%;bottom:6%;width:36%'), CONFETTI), cap: `Le potager est sauvé ! Bravo, ${heroNow().name}.`, cls: 'win' },
  ],
  lose: foes => [
    { ms: 2500, sfx: 'lose', html: scene('dusk', actor(heroSpr(), 'faint', 'left:32%;bottom:6%;width:34%')), cap: `${heroNow().name} tombe dans la terre meuble…` },
    { ms: 3000, html: scene('night', foes.slice(0, 3).map((k, i, a) => actor(SPRITE[k], 'gloat', `left:${a.length === 1 ? 30 : 4 + i * (92 / a.length)}%;bottom:6%;width:${a.length === 1 ? 40 : 88 / a.length}%;animation-delay:${i * 0.15}s`)).join('')), cap: 'Les nuisibles gardent le potager… pour cette fois.', cls: 'lose' },
  ],
};
// Les cinématiques jouent aussi quand le téléphone demande moins d'animations : les images restent alors fixes (CSS), et un appui passe toujours.
const pause = ms => (ui.skip ? Promise.resolve() : new Promise(r => { const t = setTimeout(r, ms); ui.skipWake = () => { clearTimeout(t); r(); }; }));
export async function cine(kind, foes = []) {
  if (!CINE[kind]) return;
  const box = $('cine'), mine = !ui.busy;
  ui.busy = true; if (mine) ui.skip = false;
  box.hidden = false; if (kind === 'win' || kind === 'lose') SND.mood('none');
  try {
    for (const p of CINE[kind](foes)) {
      if (ui.skip) break;
      if (p.sfx) SND.sfx(p.sfx);
      box.innerHTML = `${p.html}<p class="cap ${p.cls || ''}">${esc(p.cap)}</p><p class="cskip">Touche l’écran pour passer</p>`;
      await pause(p.ms);
    }
  } finally { box.hidden = true; box.innerHTML = ''; if (mine) { ui.busy = false; ui.skip = false; ui.skipWake = null; } }
}
export async function show(before, after, a, events) {
  ui.busy = true; ui.skip = false; ui.real = after;
  try {
    if (a.t === 'end' && !reduce) {
      ui.S = before; render();
      await animate(events);
      if (after.tuto && after.phase !== 'play') await banner(after.phase === 'won' ? 'Victoire !' : 'Défaite…', '', after.phase === 'won' ? 'win' : 'foes');
      else if (after.phase === 'lost') await cine('lose', before.enemies.filter(e => e.alive).map(e => e.k).filter(k => SPRITE[k]));
      else if (after.phase === 'won') await cine('win');
      else if (after.phase !== 'play') await banner('Victoire !', '', 'win');
      ui.S = after; $('board').classList.remove('spent'); render();
      if (after.phase === 'play') { dealIn(); await wait(200); }
    } else {
      ui.S = after; render();
      if (a.t === 'end' && !after.tuto) { if (after.phase === 'lost') await cine('lose', before.enemies.filter(e => e.alive).map(e => e.k).filter(k => SPRITE[k])); else if (after.phase === 'won') await cine('win'); }
      else if (before.phase !== 'play' && after.phase === 'play') { if (GAME.FIGHTS[after.fight]?.boss) await cine('boss'); if (!reduce) { dealIn(); await fightBanner(); } }
    }
  } finally { ui.S = after; ui.busy = false; ui.skip = false; ui.skipWake = null; $('banner').hidden = true; $('board').classList.remove('spent'); const en = $('end'); if (en) en.disabled = ui.S.phase !== 'play'; }
}
function dealIn() {
  if (reduce) return;
  [...$('hand').querySelectorAll('.card')].forEach((c, i) => { c.style.animationDelay = i * 90 + 'ms'; c.classList.add('deal'); });
}
