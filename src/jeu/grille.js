// La grille 3×3 : voisines, ordre de jeu, calcul de chaque case (combos, reliques, personnage) et aperçu.
import { CARDS } from './cartes.js';
import { applyFx } from './combat.js';
import { ENEMIES } from './ennemis-et-chemin.js';
import { heroOf, RELICS } from './reliques-et-personnages.js';

export const CENTER = 4, CORNERS = [0, 2, 6, 8];
export function nbrs(i) {
  const r = Math.floor(i / 3), c = i % 3, o = [];
  if (r > 0) o.push(i - 3); if (r < 2) o.push(i + 3); if (c > 0) o.push(i - 1); if (c < 2) o.push(i + 1);
  return o;
}
// Valeurs projetées de chaque case, combos compris. Sert à l'aperçu ET à la résolution.
// Chaque case calculée a une liste fx d'effets à appliquer (un Écho peut en copier plusieurs).
export function relicAt(S, i) { const r = S.relics && S.relics[i]; return r ? RELICS[r.k] : null; }
function relicWins(S, i) { return (S.relics && S.relics[i] && S.relics[i].wins) || 0; }
// Coût d'une carte sur une case (Lanterne : -1).
export function costAt(S, k, cell) { const R = relicAt(S, cell); return Math.max(0, CARDS[k].cost - (R && R.discount ? R.discount : 0)); }
// Effets ajoutés par la relique de la case (marqués x), puis Cloche : tout s'active deux fois.
function relicFx(e, R, src) {
  if (!R) return;
  if (R.extra) {
    e.fx.push({ tag: 'racine', val: 0, hits: 1, aoe: false, burn: 0, pierce: false, thorns: 0, keep: false, draw: 0, energy: 0, burnx2: false, ...R.extra, src, x: true });
    e.combos.push(R.name);
  }
  if (R.twice) { e.fx = [...e.fx, ...e.fx.map(f => ({ ...f }))]; e.combos.push(R.name + ' ×2'); }
}
// Ordre de jeu : de gauche à droite et de haut en bas, sauf Lièvre (en premier) et Escargot (en dernier).
export function order(S) {
  const key = i => { const R = relicAt(S, i); return R && R.first ? -1 : R && R.last ? 99 : i; };
  return [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => S.board[i]).sort((a, b) => key(a) - key(b));
}
export function computeBoard(S) {
  const out = Array(9).fill(null);
  const ord = order(S), rank = Array(9).fill(-1); ord.forEach((c, r) => { rank[c] = r; });
  // Bonus des reliques d'ordre pour la carte de la case i (famille tag).
  const ordBonus = (R, i, tag) => {
    const o = { add: 0, combos: [], dbl: false }; if (!R) return o;
    const r = rank[i];
    if (R.snow && r > 0) { o.add += R.snow * r; o.combos.push(R.name + ' +' + R.snow * r); }
    if (R.braid && r > 0) { const pk = S.board[ord[r - 1]].k; if (CARDS[pk].tag !== tag) { o.add += R.braid; o.combos.push(R.name + ' +' + R.braid); } }
    if (R.dawn && r === 0) { o.dbl = true; o.combos.push(R.name + ' ×2'); }
    return o;
  };
  const card = i => (S.board[i] ? CARDS[S.board[i].k] : null);
  const tagAt = i => (S.board[i] ? CARDS[S.board[i].k].tag : null);
  const globals = S.board.map((b, i) => (b && CARDS[b.k].global ? i : -1)).filter(i => i >= 0);
  const rel = i => relicAt(S, i);
  // Multiplicateur d'une case : étoile du centre et Étoile filante se cumulent.
  const multOf = i => (i === CENTER ? 1.5 : 1) * (rel(i) && rel(i).mult ? rel(i).mult : 1);
  // Bonus donné aux voisines : multiplié par la case de la carte qui le donne. Le Terreau ajoute +2 à l'Engrais.
  const give = (j, key) => {
    const c = card(j); if (!c || c.junk) return 0;
    const v = (c[key] || 0) + (key === 'feed' && rel(j) && rel(j).feed ? rel(j).feed : 0);
    return Math.floor(v * multOf(j));
  };
  for (let i = 0; i < 9; i++) {
    const b = S.board[i]; if (!b) continue;
    const d = CARDS[b.k];
    if (d.tag === 'echo') continue;
    if (d.junk) { out[i] = { i, k: b.k, tag: 'malus', val: 0, fx: [], junk: true, combos: [] }; continue; }
    const nb = nbrs(i), nt = nb.map(tagAt);
    const e = {
      i, k: b.k, tag: d.tag, val: d.val, hits: d.hits || 1, aoe: !!d.aoe, burn: d.burn || 0, pierce: !!d.pierce,
      thorns: d.thorns || 0, keep: !!d.keep, draw: d.draw || 0, energy: d.energy || 0, burnx2: !!d.burnx2, combos: [],
    };
    if (d.feed || (rel(i) && rel(i).feed)) e.gives = give(i, 'feed');
    const feed = nb.reduce((s, j) => s + give(j, 'feed'), 0);
    if (feed) { e.val += feed; e.combos.push('Engrais +' + feed + (nb.includes(CENTER) && give(CENTER, 'feed') ? ' ★' : '')); }
    const glob = globals.filter(j => j !== i).reduce((s, j) => s + give(j, 'global'), 0);
    if (glob) { e.val += glob; e.combos.push('Forêt +' + glob); }
    if (d.perNbr) { const n = nb.filter(j => S.board[j]).length; if (n) { e.val += d.perNbr * n; e.combos.push('Meute +' + d.perNbr * n); } }
    if (d.tag === 'lame') {
      const l = nt.filter(t => t === 'lame').length;
      if (l) { e.val += 3 * l; e.combos.push('Rafale +' + 3 * l); }
      const aura = nb.reduce((s, j) => s + give(j, 'lameAura'), 0);
      if (aura) { e.val += aura; e.combos.push('Chêne +' + aura); }
    }
    if (d.tag === 'feu' && nt.includes('feu') && !e.aoe) { e.aoe = true; e.combos.push('Embrasé'); }
    if (d.tag === 'garde') {
      if (nt.includes('lame')) { e.thorns += 3; e.combos.push('Riposte'); }
      const aura = nb.reduce((s, j) => s + give(j, 'gardeAura'), 0);
      if (aura) { e.val += aura; e.combos.push('Renfort +' + aura); }
    }
    const R = rel(i);
    if (R && R.add) { e.val += R.add; e.combos.push(R.name + ' +' + R.add); }
    if (R && R.grow) { const g = R.grow * relicWins(S, i); if (g) { e.val += g; e.combos.push(R.name + ' +' + g); } }
    const ob = ordBonus(R, i, d.tag);
    if (ob.add) { e.val += ob.add; e.combos.push(...ob.combos.filter(c => !c.endsWith('×2'))); }
    if (R && R.aoe && (d.tag === 'lame' || d.tag === 'feu') && !e.aoe) { e.aoe = true; e.combos.push(R.name); }
    if (d.corner && CORNERS.includes(i)) { e.val *= 2; e.combos.push('Coin ×2'); }
    if (i === CENTER) { e.val = Math.floor(e.val * 1.5); e.star = true; }
    if (R && R.mult) { e.val = Math.floor(e.val * R.mult); e.combos.push(R.name + ' ×1,5'); }
    if (ob.dbl) { e.val *= 2; e.combos.push(R.name + ' ×2'); }
    e.fx = [{ tag: e.tag, val: e.val, hits: e.hits, aoe: e.aoe, burn: e.burn, pierce: e.pierce, thorns: e.thorns, keep: e.keep, draw: e.draw, energy: e.energy, burnx2: e.burnx2, src: b.k }];
    relicFx(e, R, b.k);
    out[i] = e;
  }
  // Échos, en ordre de lecture : un Écho peut copier un Écho déjà calculé au-dessus ou à gauche.
  for (let i = 0; i < 9; i++) {
    const b = S.board[i]; if (!b || CARDS[b.k].tag !== 'echo') continue;
    const d = CARDS[b.k];
    let src = [];
    if (d.copy === 'up' || d.copy === 'up2') src = i >= 3 && out[i - 3] ? [out[i - 3]] : [];
    else if (d.copy === 'left') src = i % 3 && out[i - 1] ? [out[i - 1]] : [];
    else if (d.copy === 'all') src = nbrs(i).filter(j => out[j] && tagAt(j) !== 'echo').map(j => out[j]);
    const fx = src.flatMap(s => s.fx).map(f => ({ ...f, val: d.copy === 'up2' ? f.val * 2 : f.val }));
    if (!fx.length) { out[i] = { i, k: b.k, tag: 'echo', val: 0, fizzle: true, fx: [], combos: [] }; continue; }
    const label = src.length === 1 && fx.length === 1 ? 'Copie ' + CARDS[src[0].k].name : src.length === 1 ? 'Copie ' + CARDS[src[0].k].name + ' ×' + fx.length : `Copie ×${fx.length}`;
    // Relique sous l'Écho : elle s'applique aux copies.
    // Les combos de la carte copiée sont déjà dans sa valeur : on les affiche aussi sur l'Écho.
    const inherited = src.length === 1 ? [...src[0].combos, ...(src[0].star ? ['Étoile ×1,5'] : [])] : [];
    const R = rel(i), combos = [label, ...inherited, ...(d.copy === 'up2' ? ['Valeur ×2'] : [])];
    if (R) {
      const ob = ordBonus(R, i, 'echo');
      const g = (R.add || 0) + (R.grow ? R.grow * relicWins(S, i) : 0) + ob.add;
      for (const f of fx) {
        if (f.x) continue;
        if (g) f.val += g;
        if (R.aoe && (f.tag === 'lame' || f.tag === 'feu')) f.aoe = true;
        if (R.mult || i === CENTER) f.val = Math.floor(f.val * multOf(i));
        if (ob.dbl) f.val *= 2;
      }
      if (ob.dbl) combos.push(R.name + ' ×2');
      if (g) combos.push(R.name + ' +' + g);
      if (R.aoe) combos.push(R.name);
      if (R.mult) combos.push(R.name + ' ×1,5');
    } else if (i === CENTER) for (const f of fx) if (!f.x) f.val = Math.floor(f.val * 1.5);
    const e = {
      i, k: b.k, tag: fx[0].tag, val: fx[0].val, hits: fx[0].hits, aoe: fx[0].aoe, burn: fx[0].burn, pierce: fx[0].pierce,
      fx, combos, star: i === CENTER,
    };
    relicFx(e, R, b.k);
    e.multi = e.fx.filter(f => !f.x).length > 1 ? e.fx.filter(f => !f.x).length : 0;
    out[i] = e;
  }
  // Reliques qui regardent la carte d'avant ou d'après dans l'ordre de jeu.
  const copyOf = (e, from, why) => {
    if (!from || !from.fx.length) return;
    e.fx.push(...from.fx.map(f => ({ ...f })));
    e.combos.push(why + ' : ' + CARDS[from.k].name);
    e.multi = e.fx.filter(f => !f.x).length > 1 ? e.fx.filter(f => !f.x).length : 0;
  };
  ord.forEach((i, r) => {
    const e = out[i], R = rel(i); if (!e || !R || e.junk) return;
    if (R.mirror && r > 0) copyOf(e, out[ord[r - 1]], R.name);
    if (R.reprise && r > 0 && r === ord.length - 1) copyOf(e, out[ord[0]], R.name);
    if (R.relay && r < ord.length - 1) {
      const n = out[ord[r + 1]];
      if (n && !n.junk && n.fx.length) { for (const f of n.fx) if (!f.x) f.val += R.relay; n.val += R.relay; n.combos.push(R.name + ' +' + R.relay); }
    }
  });
  // Avantage du personnage : première ou dernière carte jouée du tour.
  const H = heroOf(S), live = ord.filter(i => out[i] && !out[i].junk && out[i].fx.length);
  if (H.firstBurn && live.length) {
    const e = out[live[0]];
    e.fx.push({ tag: 'feu', val: 0, hits: 1, aoe: false, burn: H.firstBurn, pierce: false, thorns: 0, keep: false, draw: 0, energy: 0, burnx2: false, src: e.k, x: true });
    e.combos.push(H.name + ' : Brûl. ' + H.firstBurn);
  }
  if (H.lastAdd && live.length) {
    const e = out[live[live.length - 1]];
    for (const f of e.fx) if (!f.x) f.val += H.lastAdd;
    e.val += H.lastAdd; e.combos.push(H.name + ' +' + H.lastAdd);
  }
  return out;
}
// Paires voisines qui interagissent (pour dessiner les liens sur la grille).
export function links(S) {
  const L = [], card = i => (S.board[i] ? CARDS[S.board[i].k] : null);
  const pair = (x, y) => {
    if (!x || !y || x.junk || y.junk) return false;
    const a = x.tag, b = y.tag;
    if (a === 'echo' || b === 'echo') return false;
    if ((a === 'lame' && b === 'lame') || (a === 'feu' && b === 'feu') || (a === 'lame' && b === 'feu') || (a === 'feu' && b === 'lame')) return true;
    if ((a === 'garde' && b === 'lame') || (a === 'lame' && b === 'garde')) return true;
    if (x.feed || y.feed || x.perNbr || y.perNbr) return true;
    if ((x.lameAura && b === 'lame') || (y.lameAura && a === 'lame') || (x.gardeAura && b === 'garde') || (y.gardeAura && a === 'garde')) return true;
    return false;
  };
  for (let i = 0; i < 9; i++) for (const j of [i + 1, i + 3]) {
    if (j > 8 || (j === i + 1 && i % 3 === 2)) continue;
    const x = card(i), y = card(j);
    if (pair(x, y)) { L.push([i, j]); continue; }
    if (!x || !y || x.junk || y.junk) continue;
    if (y.copy && ((j === i + 3 && (y.copy === 'up' || y.copy === 'up2')) || (j === i + 1 && y.copy === 'left'))) { L.push([i, j]); continue; }
    if ((y.copy === 'all' && x.tag !== 'echo') || (x.copy === 'all' && y.tag !== 'echo')) L.push([i, j]);
  }
  return L;
}
export function preview(S) {
  const c = computeBoard(S), alive = S.enemies.filter(e => e.alive).length;
  const p = { dmg: 0, armor: 0, heal: 0, burn: 0, thorns: 0, draw: 0, energy: 0, keep: false };
  for (const e of c) {
    if (!e) continue;
    for (const f of e.fx) {
      const n = f.aoe ? alive : 1;
      if (f.tag === 'lame' || f.tag === 'feu') { p.dmg += f.val * f.hits * n; p.burn += f.burn * n; }
      if (f.tag === 'garde') { p.armor += f.val; p.thorns += f.thorns; p.keep = p.keep || f.keep; }
      if (f.tag === 'racine') p.heal += f.val;
      p.draw += f.draw; p.energy += f.energy;
    }
  }
  // Brûlure : on joue la grille sur une copie pour savoir ce que chaque ennemi recevra vraiment
  // (un effet « à tous » en donne une part à chacun, un ennemi tué avant ne prend rien, Fournaise double).
  const T = JSON.parse(JSON.stringify(S)), ev = [];
  for (const i of order(S)) if (c[i]) for (const f of c[i].fx) applyFx(T, f, ev);
  p.burnBy = S.enemies.map(() => 0);
  for (const x of ev) if (x.t === 'burn') p.burnBy[x.who] += x.v;
  p.burn = p.burnBy.reduce((s, v) => s + v, 0);
  return p;
}
export function intent(e) {
  const m = ENEMIES[e.k].moves[e.step % ENEMIES[e.k].moves.length];
  return m.k === 'atk' ? { ...m, v: m.v + e.str } : m;
}
export function incoming(S) {
  return S.enemies.filter(e => e.alive).reduce((s, e) => { const m = intent(e); return s + (m.k === 'atk' ? m.v * m.h : 0); }, 0);
}
