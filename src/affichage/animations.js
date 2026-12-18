import { GAME } from '../jeu/index.js';
import { setShield } from './cartes-et-grille.js';
import { $, esc, reduce } from './dessins.js';
import { ui } from './etat.js';
import { SND } from './son.js';

// ===== Animations : on montre l'état d'avant, on rejoue les événements pas à pas, puis on affiche l'état d'après. =====
// Toucher l'écran pendant l'animation la termine d'un coup.
export const wait = ms => (ui.skip || reduce ? Promise.resolve() : new Promise(r => { const t = setTimeout(r, ms); ui.skipWake = () => { clearTimeout(t); r(); }; }));
export const restart = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
function bigFloat(el, txt, cls) {
  if (!el) return;
  const f = document.createElement('span'); f.className = 'fl ' + cls; f.textContent = txt; el.appendChild(f);
  setTimeout(() => f.remove(), 1400);
}
function setBar(el, hp, max, suffix = '') {
  const bar = el && el.querySelector('.bar'); if (!bar || hp == null) return;
  bar.querySelector('i').style.width = (100 * hp / max).toFixed(1) + '%';
  bar.querySelector('b').textContent = `${hp} / ${max}${suffix}`;
  restart(bar, 'flash');
}
export function banner(title, sub, cls = '') {
  const b = $('banner'); if (!b) return Promise.resolve();
  b.className = 'banner on ' + cls; b.innerHTML = `<div><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
  b.hidden = false;
  return wait(cls.includes('boss') ? 2100 : 1250).then(() => { b.hidden = true; b.className = 'banner'; });
}
function quake(big) { if (!reduce) restart($('app'), big ? 'quake2' : 'quake'); }
export async function animate(events) {
  const hero = $('hero'), board = $('board');
  let lit = null, enemyPhase = false, sh = ui.S.armor; SND.resetChain(); setShield(sh);
  for (const e of events) {
    if (ui.skip) break;
    const foe = e.who != null ? $('foe' + e.who) : null;
    switch (e.t) {
      case 'cell': {
        if (lit) lit.classList.remove('lit');
        lit = board.querySelector(`.cell[data-cell="${e.i}"]`);
        if (lit) { lit.classList.add('lit'); SND.sfx('cell'); await wait(260); }
        break;
      }
      case 'hit': {
        SND.sfx(e.tick ? 'tick' : 'hit', e.v);
        bigFloat(foe, '-' + e.v + (e.tick ? ' brûlure' : ''), e.tick ? 'fire big' : e.v >= 15 ? 'dmg huge' : 'dmg big');
        if (e.b) bigFloat(foe, e.b + ' bloqué', 'def');
        restart(foe, e.v >= 15 ? 'hit2' : 'hit');
        setBar(foe, e.hp, e.max);
        if (e.v >= 20) quake(true); else if (e.v >= 12) quake(false);
        await wait(e.tick ? 520 : 480);
        break;
      }
      case 'burn': SND.sfx('burn'); bigFloat(foe, 'Brûlure +' + e.v, 'fire'); restart(foe, 'singe'); await wait(380); break;
      case 'die': {
        if (foe) { foe.classList.add('ko'); quake(true); SND.sfx('die'); }
        await wait(780);
        break;
      }
      case 'armor': SND.sfx('armor'); if (e.v) setShield(sh += e.v); bigFloat(hero, e.v ? '+' + e.v + ' armure' : 'Épines', 'def big'); restart(hero, 'glow'); await wait(360); break;
      case 'heal': SND.sfx('heal'); bigFloat(hero, '+' + e.v + ' PV', 'heal big'); setBar(hero, e.hp, e.max, ' PV'); restart(hero, 'glow'); await wait(360); break;
      case 'sep': {
        if (lit) lit.classList.remove('lit');
        board.classList.add('spent'); enemyPhase = true; SND.sfx('turn');
        await banner('Au tour des ennemis', '', 'foes');
        break;
      }
      case 'act': {
        restart(foe, 'lunge'); if (e.k === 'atk') SND.sfx('lunge');
        await wait(e.k === 'atk' ? 300 : 200);
        break;
      }
      case 'phit': {
        SND.sfx(e.v ? 'phit' : 'blocked', e.v); if (e.b) setShield(sh = Math.max(0, sh - e.b));
        bigFloat(hero, e.v ? '-' + e.v : 'Bloqué !', e.v >= 12 ? 'dmg huge' : 'dmg big');
        if (e.b && e.v) bigFloat(hero, e.b + ' bloqué', 'def');
        restart(hero, e.v ? 'hit' : 'glow');
        setBar(hero, e.hp, e.max, ' PV');
        if (e.v >= 12) quake(true); else if (e.v) quake(false);
        await wait(480);
        break;
      }
      case 'eblock': SND.sfx('armor'); bigFloat(foe, '+' + e.v + ' armure', 'def big'); await wait(420); break;
      case 'buff': SND.sfx('growl'); bigFloat(foe, 'Force +' + e.v, 'atk big'); restart(foe, 'rage'); await wait(520); break;
      case 'steal': SND.sfx('debuff'); bigFloat(foe, '-1 énergie', 'atk big'); await wait(420); break;
      case 'glue': SND.sfx('debuff'); bigFloat(foe, 'Colle !', 'atk big'); await wait(420); break;
      case 'curse': SND.sfx('debuff'); bigFloat(foe, 'Chiendent !', 'atk big'); await wait(420); break;
      default: break;
    }
  }
  if (lit) lit.classList.remove('lit');
  return enemyPhase;
}
// Bannière de début de combat : plus grande et plus lente pour l'élite et le boss.
export function fightBanner() {
  const F = GAME.FIGHTS[ui.S.fight]; if (!F) return Promise.resolve();
  SND.sfx(F.boss ? 'gong' : 'fight');
  return banner(F.name, F.boss ? `Boss · combat ${ui.S.fight + 1} / ${GAME.FIGHTS.length}` : F.elite ? `Élite · combat ${ui.S.fight + 1} / ${GAME.FIGHTS.length}` : `Combat ${ui.S.fight + 1} / ${GAME.FIGHTS.length}`, F.boss ? 'boss' : F.elite ? 'elite' : 'fight');
}
