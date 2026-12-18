// Combat : effets des cartes, Brûlure, tour des ennemis.
import { CARDS } from './cartes.js';
import { ENEMIES } from './ennemis-et-chemin.js';
import { computeBoard, intent, order } from './grille.js';
import { rnd } from './hasard.js';
import { pickTarget } from './partie.js';

function hitEnemy(S, i, dmg, ev, ignoreBlock) {
  const e = S.enemies[i]; if (!e.alive) return;
  let d = dmg, b = 0;
  if (!ignoreBlock) { b = Math.min(e.block, d); e.block -= b; d -= b; }
  e.hp = Math.max(0, e.hp - d);
  ev.push({ t: 'hit', who: i, v: d, b, hp: e.hp, max: e.maxHp, txt: `${ENEMIES[e.k].name} perd ${d} PV${b ? ` (${b} bloqué${b > 1 ? 's' : ''})` : ''}.` });
  if (e.hp <= 0) { e.alive = false; ev.push({ t: 'die', who: i, txt: `${ENEMIES[e.k].name} est vaincu !` }); }
}
function addBurn(S, i, v, ev) {
  const e = S.enemies[i]; if (!v || !e.alive) return;
  e.burn += v; ev.push({ t: 'burn', who: i, v, txt: `${ENEMIES[e.k].name} prend ${v} Brûlure.` });
}
export const allDead = S => S.enemies.every(e => !e.alive);
export function applyFx(S, f, ev) {
  if (f.tag === 'lame' || f.tag === 'feu') {
    const targets = f.aoe ? S.enemies.map((x, j) => (x.alive ? j : -1)).filter(j => j >= 0) : [pickTarget(S)].filter(j => j >= 0);
    for (const t of targets) {
      if (f.val > 0) for (let h = 0; h < f.hits; h++) hitEnemy(S, t, f.val, ev, f.pierce);
      addBurn(S, t, f.burn, ev);
      if (f.burnx2 && S.enemies[t].alive && S.enemies[t].burn) addBurn(S, t, S.enemies[t].burn, ev);
    }
  } else if (f.tag === 'garde') {
    S.armor += f.val; S.thorns += f.thorns; if (f.keep) S.keepArmor = true;
    if (f.x && !f.val) ev.push({ t: 'armor', v: 0, txt: `Tu gagnes ${f.thorns} Épines.` }); else ev.push({ t: 'armor', v: f.val, txt: `Tu gagnes ${f.val} armure${f.thorns ? ` et ${f.thorns} Épines` : ''}.` });
  } else if (f.tag === 'racine' && f.val > 0) {
    const h = Math.min(f.val, S.maxHp - S.hp); S.hp += h;
    ev.push({ t: 'heal', v: h, hp: S.hp, max: S.maxHp, txt: `Tu récupères ${h} PV.` });
  }
  if (f.draw) S.nextDraw += f.draw;
  if (f.energy) S.nextEnergy += f.energy;
}
export function resolve(S, ev) {
  const c = computeBoard(S);
  for (const i of order(S)) {
    const e = c[i]; if (!e) continue;
    ev.push({ t: 'cell', i });
    for (const f of e.fx) applyFx(S, f, ev);
  }
  for (const b of S.board) if (b) (CARDS[b.k].eph ? S.exile : S.discard).push(b);
  S.discard.push(...S.hand); S.hand = []; S.board = Array(9).fill(null); S.glued = [];
}
function damagePlayer(S, d, ev, who) {
  const b = Math.min(S.armor, d); S.armor -= b; const r = d - b; S.hp = Math.max(0, S.hp - r);
  ev.push({ t: 'phit', v: r, b, hp: S.hp, max: S.maxHp, who, txt: `${ENEMIES[S.enemies[who].k].name} frappe : ${r} dégâts${b ? ` (${b} bloqué${b > 1 ? 's' : ''})` : ''}.` });
  if (S.thorns > 0 && S.enemies[who].alive) hitEnemy(S, who, S.thorns, ev);
}
export function enemyTurn(S, ev) {
  S.enemies.forEach((e, i) => {
    if (!e.alive || !e.burn) return;
    ev.push({ t: 'note', txt: 'La brûlure fait effet.' });
    const at = ev.length; hitEnemy(S, i, e.burn, ev, true); e.burn = Math.max(0, e.burn - 1);
    if (ev[at] && ev[at].t === 'hit') { ev[at].tick = true; ev[at].txt = `${ENEMIES[e.k].name} brûle : ${ev[at].v} dégâts, il reste ${e.burn} Brûlure.`; }
  });
  if (allDead(S)) return;
  for (let i = 0; i < S.enemies.length && S.hp > 0; i++) {
    const e = S.enemies[i]; if (!e.alive) continue;
    e.block = 0; const m = intent(e), nm = ENEMIES[e.k].name;
    ev.push({ t: 'act', who: i, k: m.k });
    if (m.k === 'atk') for (let h = 0; h < m.h && e.alive && S.hp > 0; h++) damagePlayer(S, m.v, ev, i);
    else if (m.k === 'block') { e.block += m.v; ev.push({ t: 'eblock', who: i, v: m.v, txt: `${nm} se protège (+${m.v} armure).` }); }
    else if (m.k === 'buff') { e.str += m.v; ev.push({ t: 'buff', who: i, v: m.v, txt: `${nm} s’énerve : +${m.v} force.` }); }
    else if (m.k === 'steal') { S.stolen = 1; ev.push({ t: 'steal', who: i, txt: `${nm} chaparde 1 énergie pour ton prochain tour.` }); }
    else if (m.k === 'glue') {
      for (let n = 0; n < (m.v || 1); n++) {
        const free = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(c => !S.glued.includes(c));
        S.glued.push(free[Math.floor(rnd(S) * free.length)]);
      }
      ev.push({ t: 'glue', who: i, txt: `${nm} rend ${m.v > 1 ? m.v + ' cases collantes' : 'une case collante'} au prochain tour.` });
    } else if (m.k === 'curse') {
      for (let n = 0; n < m.v; n++) S.discard.push({ id: S.nextId++, k: 'chiendent' });
      ev.push({ t: 'curse', who: i, v: m.v, txt: `${nm} sème ${m.v} Chiendent dans ta défausse.` });
    }
    e.step++;
  }
}
