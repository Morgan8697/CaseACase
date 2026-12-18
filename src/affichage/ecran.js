// Dessine tout l'écran à partir de ui.S : combat, fenêtres entre les combats et feuille des cartes.
import { GAME } from '../jeu/index.js';
import { burnTxt, cardHTML, cellHTML, gem, hpBar, intentHTML, minCost, nextTxt, pathHTML, relBadge, relKey, relOf, sortCards } from './cartes-et-grille.js';
import { $, esc, EVICON, heroNow, heroSpr, HEROSPR, ricon, SPRITE, STARICON, svgIcon } from './dessins.js';
import { ui } from './etat.js';
import { SND, sndBtn } from './son.js';
import { renderTuto, tutoFin } from './tutoriel.js';

export function render() {
  if (ui.S) SND.mood(ui.S.phase === 'play' ? (GAME.FIGHTS[ui.S.fight]?.boss ? 'boss' : 'main') : ui.S.phase === 'won' || ui.S.phase === 'lost' ? 'none' : 'calm'); sndBtn();
  const p = GAME.preview(ui.S), comp = GAME.computeBoard(ui.S), inc = GAME.incoming(ui.S), F = GAME.FIGHTS[Math.min(ui.S.fight, GAME.FIGHTS.length - 1)];
  $('turn').textContent = ui.S.turn;
  $('fight').textContent = Math.min(ui.S.fight + 1, GAME.FIGHTS.length); $('fightN').textContent = GAME.FIGHTS.length;
  $('seed').textContent = ui.S.seed; $('seed2').textContent = ui.S.seed;
  $('deckn').textContent = ui.S.deck.length;

  $('foes').style.setProperty('--n', ui.S.enemies.length); $('foes').classList.toggle('solo', ui.S.enemies.length === 1);
  $('foes').innerHTML = ui.S.enemies.map((e, i) => {
    const d = GAME.ENEMIES[e.k], tgt = e.alive && i === ui.S.target && ui.S.enemies.length > 1;
    const st = [e.block ? `<span class="chip def">Armure ${e.block}</span>` : '', e.burn ? `<span class="chip fire" title="Inflige ${e.burn} dégâts au début de son tour, puis baisse de 1">Brûlure ${e.burn}</span>` : '', e.str ? `<span class="chip atk">Force +${e.str}</span>` : ''].join('');
    return `<button class="foe${tgt ? ' tgt' : ''}${e.alive ? '' : ' dead'}${F.boss ? ' boss' : F.elite ? ' elite' : ''}" id="foe${i}" data-i="${i}" ${e.alive ? '' : 'disabled'} aria-label="Cibler ${esc(d.name)}">
        ${e.alive ? intentHTML(e) : '<span class="intent ko">Vaincu</span>'}
        ${SPRITE[e.k]}<span class="nm">${esc(d.name)}</span>
        <span class="bar"><i style="width:${(100 * e.hp / e.maxHp).toFixed(1)}%"></i><b>${e.hp} / ${e.maxHp}</b></span>
        <span class="st">${st}</span></button>`;
  }).join('');

  const L = GAME.links(ui.S);
  $('board').innerHTML = ui.S.board.map((b, i) => {
    if (b) return cellHTML(b, i, comp[i]);
    const glued = ui.S.glued.includes(i), star = i === GAME.CENTER, ok = ui.sel != null && !glued, RL = relOf(i);
    const lab = (glued ? 'Case collante' : star ? 'Case étoile' : GAME.CORNERS.includes(i) ? 'Case de coin' : 'Case vide') + (RL ? `, relique ${RL.name} : ${RL.txt}` : '');
    const inner = glued ? '<span class="slime">Collante</span>' : RL ? `<span class="rl r-${RL.r}">${ricon(relKey(i))}<small>${esc(RL.name)}</small>${star ? '<b>×1,5</b>' : ''}</span>` : star ? `<span class="sx">${svgIcon(STARICON)}<small>×1,5</small></span>` : '';
    return `<button class="cell${star ? ' star' : ''}${glued ? ' glued' : ''}${ok ? ' ok' : ''}${RL ? ' relic' : ''}" data-cell="${i}" ${glued ? 'aria-disabled="true"' : ''} aria-label="${esc(lab)}">${glued && RL ? relBadge(i, 'rlb') : ''}${inner}</button>`;
  }).join('') + L.map(([a, b]) => {
    const r = Math.floor(a / 3), c = a % 3, h = b === a + 1;
    const edge = k => `calc(var(--p) + (100% - 2 * var(--p) - 2 * var(--g)) * ${k + 1} / 3 + var(--g) * ${k + 0.5})`;
    const mid = k => `calc(var(--p) + (100% - 2 * var(--p) - 2 * var(--g)) * ${k + 0.5} / 3 + var(--g) * ${k})`;
    return `<span class="lk ${h ? 'h' : 'v'}" style="left:${h ? edge(c) : mid(c)};top:${h ? mid(r) : edge(r)}"></span>`;
  }).join('');

  const pips = Array.from({ length: Math.max(ui.S.maxEnergy, ui.S.energy) }, (_, i) => `<i class="${i < ui.S.energy ? 'on' : ''}"></i>`).join('');
  const next = [p.draw ? `+${p.draw} carte${p.draw > 1 ? 's' : ''}` : '', p.energy ? `+${p.energy} énergie` : ''].filter(Boolean).join(', ');
  $('hero').innerHTML = `<div class="hid" title="${esc(heroNow().txt)}">${heroSpr()}<div class="hn">${esc(heroNow().name + ', ' + heroNow().title)}</div></div>
      ${hpBar(p)}
      <div class="st">${ui.S.armor ? `<span class="chip def">Armure ${ui.S.armor}</span>` : ''}${ui.S.thorns ? `<span class="chip atk">Épines ${ui.S.thorns}</span>` : ''}</div>
      <div class="en" aria-label="Énergie ${ui.S.energy}"><span>Énergie</span>${pips}</div>
      <div class="pv">
        <span><b>${p.dmg}</b> dégâts${p.burn ? ` <small>${burnTxt(p.burnBy)}</small>` : ''}</span>
        ${p.thorns ? `<span><b>${p.thorns}</b> épines</span>` : ''}
        ${next ? `<span class="nx">Prochain tour : ${esc(next)}</span>` : ''}
        <span class="inc"><span class="lg">Les ennemis annoncent</span><span class="smo">Ennemis :</span> <b>${inc}</b> dégâts</span>
      </div>
      <button id="end" class="go" ${ui.S.phase !== 'play' || ui.busy ? 'disabled' : ''}>Jouer</button>`;

  $('pDraw').innerHTML = `<span class="stack" aria-hidden="true"></span><span>Pioche</span><b>${ui.S.draw.length}</b>`;
  $('pDisc').innerHTML = `<span class="stack dis" aria-hidden="true"></span><span>Défausse</span><b>${ui.S.discard.length}</b>${ui.S.exile.length ? `<em>+${ui.S.exile.length} exil</em>` : ''}`;

  $('hand').innerHTML = ui.S.hand.map(c => {
    const can = minCost(c.k) <= ui.S.energy && ui.S.phase === 'play';
    return cardHTML(c.k, { tag: 'button', sel: ui.sel === c.id, attrs: `data-id="${c.id}" draggable="${can}" ${can ? '' : 'aria-disabled="true"'}` });
  }).join('') || '<p class="empty">Main vide. Touche Jouer pour finir le tour.</p>';

  $('log').innerHTML = (ui.S.log.length ? ui.S.log : ['Pose des cartes sur la grille, puis touche Jouer.']).map(t => `<li>${esc(t)}</li>`).join('');
  const sc = ui.sel != null && ui.S.hand.find(x => x.id === ui.sel);
  $('hint').textContent = sc ? GAME.CARDS[sc.k].txt : ui.S.board.some(Boolean) ? 'Touche une carte posée pour la reprendre.' : 'Touche une carte, puis une case.';
  $('hint').classList.toggle('on', !!sc);

  renderOver(); renderSheet(); renderTuto();
}
function renderOver() {
  const ov = $('over');
  if (ui.S.phase === 'play') { ov.hidden = true; return; }
  ov.hidden = false;
  let h = '';
  if (ui.S.tuto) {
    h = tutoFin();
  } else if (ui.S.phase === 'hero') {
    const H = GAME.HEROES;
    h = `<h2>Qui part en expédition ?</h2>
        <p>Chaque personnage a un petit avantage pour toute l’expédition.</p>
        <div class="heros">${Object.keys(H).map(k => `<button class="herot${ui.hsel === k ? ' sel' : ''}" data-hero="${k}" aria-pressed="${ui.hsel === k}"><span class="hs">${HEROSPR[k]}</span><span><b>${esc(H[k].name)}</b><i>${esc(H[k].title)}</i><small>${esc(H[k].txt)}</small></span></button>`).join('')}</div>
        <div class="acts"><button id="tutoGo">Tutoriel</button><button id="heroGo" class="go sm" ${ui.hsel ? '' : 'disabled'}>Partir</button></div>`;
  } else if (ui.S.phase === 'relic') {
    const first = ui.S.fight === 0 && ui.S.turn <= 1 && !ui.S.reward, last = GAME.FIGHTS[ui.S.fight - 1];
    h = `<h2>${first ? 'Choisis ta première relique' : last && last.elite ? 'Relique d’élite !' : 'Une relique t’attend'}</h2>
        ${first ? '' : pathHTML(ui.S.node + (ui.S.event ? 0 : 1))}
        <p>Une relique se plante sur une case de la grille pour toute l’expédition. Toute carte posée sur cette case profite de son effet.</p>
        <div class="rels">${ui.S.relicOffer.map((k, i) => { const R = GAME.RELICS[k]; return `<button class="relt r-${R.r}${ui.rlsel === i ? ' sel' : ''}" data-relic="${i}" aria-pressed="${ui.rlsel === i}"><span class="ri">${ricon(k)}</span><span><b>${esc(R.name)} ${gem(R.r, 'gem')}</b><small>${esc(R.txt)}</small></span></button>`; }).join('')}</div>
        <p class="sub">${ui.rlsel == null && ui.plsel == null ? '<b>1.</b> Touche une relique, puis <b>2.</b> la case où la planter.' : ui.rlsel != null ? '<b>2.</b> Touche la case où planter ' + esc(GAME.RELICS[ui.S.relicOffer[ui.rlsel]].name) + '.' : 'Touche la relique à planter ' + GAME.CELLN[ui.plsel] + '.'}${ui.S.relics.some(Boolean) ? ' Une case qui a déjà une relique la remplace.' : ''}</p>
        <div class="mini">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const RL = relOf(i); return `<button class="mc${i === GAME.CENTER ? ' star' : ''}${ui.plsel === i ? ' sel' : ''}" data-plant="${i}" aria-pressed="${ui.plsel === i}" aria-label="Case ${GAME.CELLN[i]}${RL ? ', relique ' + esc(RL.name) : ''}">${RL ? ricon(relKey(i)) : i === GAME.CENTER ? svgIcon(STARICON) : ''}</button>`; }).join('')}</div>
        <div class="acts"><button id="relSkip">Passer</button></div>`;
  } else if (ui.S.phase === 'event') {
    const E = GAME.EVENTS[ui.S.event];
    // PV après chaque choix, calculés comme dans la logique (perte, PV max, soin).
    const after = o => { let hp = ui.S.hp, mx = ui.S.maxHp; if (o.hp) hp -= Math.min(o.hp, hp - 1); if (o.maxhp) { mx += o.maxhp; hp += o.maxhp; } if (o.heal) hp = Math.min(mx, hp + o.heal); if (o.healPct) hp = Math.min(mx, hp + Math.round(mx * o.healPct / 100)); return { hp, mx }; };
    const pvTag = o => { const r = after(o); if (r.hp === ui.S.hp && r.mx === ui.S.maxHp) return ''; const cls = r.hp < ui.S.hp ? 'lose' : 'gain'; return `<span class="evpv ${cls}">PV ${ui.S.hp} → <b>${r.hp}</b> / ${r.mx}</span>`; };
    h = `<div class="evi" aria-hidden="true">${svgIcon(EVICON[ui.S.event])}</div><h2>${esc(E.name)}</h2>${pathHTML(ui.S.node)}
        <div class="evhp"><span>Tes PV</span><span class="bar me"><i style="width:${(100 * ui.S.hp / ui.S.maxHp).toFixed(1)}%"></i><b>${ui.S.hp} / ${ui.S.maxHp} PV</b></span></div>
        <p>${esc(E.txt)}</p>
        <div class="evos">${E.opts.map((o, i) => `<button class="evo" data-evo="${i}"><b>${esc(o.n)}</b><small>${esc(o.txt)}</small>${pvTag(o)}</button>`).join('')}</div>
        <p class="sub">Deck de ${ui.S.deck.length} cartes · ensuite : ${nextTxt()}. <button class="chipbtn" data-view="deck">Mon deck</button></p>`;
  } else if (ui.S.phase === 'reward') {
    const last = GAME.FIGHTS[ui.S.fight - 1], kind = ui.S.rewardKind;
    if (kind === 'prune') ui.prune = true;
    if (ui.prune) {
      h = `<h2>Retirer une carte</h2><p>Choisis une carte à enlever de ton deck pour le reste de l’expédition (en anglais : <i>remove a card</i>). Un deck plus petit te fait piocher plus souvent tes meilleures cartes.</p>
          <div class="grid">${sortCards(ui.S.deck).map(c => cardHTML(c.k, { tag: 'button', big: true, sel: ui.psel === c.id, attrs: `data-prune="${c.id}"` })).join('')}</div>
          <div class="acts"><button id="pruneOk" class="go sm" ${ui.psel == null || ui.S.deck.length <= GAME.MIN_DECK ? 'disabled' : ''}>Retirer</button>${kind === 'prune' ? '<button id="skip">Passer</button>' : '<button id="pruneBack">Retour</button>'}</div>
          ${ui.S.deck.length <= GAME.MIN_DECK ? `<p class="warn">Ton deck doit garder au moins ${GAME.MIN_DECK} cartes.</p>` : ''}`;
    } else {
      h = (kind === 'event' ? `<h2>Une trouvaille !</h2>${pathHTML(ui.S.node)}
          <p>Choisis une carte pour ton deck, retire une carte de ton deck, ou passe. ${ui.S.hp} / ${ui.S.maxHp} PV.</p>` : `<h2>${last.elite ? 'Élite vaincue !' : 'Combat gagné !'}</h2>${pathHTML(ui.S.node + 1)}
          <p>Tu reprends ton souffle : ${ui.S.hp} / ${ui.S.maxHp} PV. Prends une carte pour ton deck${last.elite ? ' (la première est au moins Rare)' : ''}, retire une carte de ton deck, ou passe.</p>`) + `
          <div class="grid three">${ui.S.reward.map((k, i) => cardHTML(k, { tag: 'button', big: true, sel: ui.rsel === i, attrs: `data-pick="${i}"` })).join('')}</div>
          <p class="sub tip">Touche une carte pour la voir en grand, retouche-la pour la prendre.</p>
          <div class="acts"><button id="take" class="go sm" ${ui.rsel == null ? 'disabled' : ''}>Prendre</button><button id="pruneGo">Retirer</button><button id="skip">Passer</button></div>
          <p class="sub">Ensuite : ${nextTxt()}. Deck : ${ui.S.deck.length} cartes. <button class="chipbtn" data-view="deck">Mon deck</button></p>`;
    }
  } else if (ui.S.phase === 'won') {
    h = `<h2>Victoire !</h2>${pathHTML(GAME.PATH.length)}<p>Le potager est sauvé au bout des ${GAME.FIGHTS.length} combats, avec ${ui.S.hp} PV restants et un deck de ${ui.S.deck.length} cartes.</p>
        <div class="acts"><button id="retry">Rejouer cette seed</button><button id="again" class="go sm">Nouvelle partie</button><button class="chipbtn" data-view="deck">Mon deck</button></div>`;
  } else {
    h = `<h2>Défaite…</h2>${pathHTML(ui.S.node)}<p>${esc(heroNow().name)} tombe au combat ${ui.S.fight + 1} sur ${GAME.FIGHTS.length} (${esc(GAME.FIGHTS[ui.S.fight].name)}), au tour ${ui.S.turn}. Groupe tes Lames, garde une Garde près d’elles, et retire les cartes faibles de ton deck.</p>
        <div class="acts"><button id="retry">Rejouer cette seed</button><button id="again" class="go sm">Nouvelle partie</button></div>`;
  }
  $('ovb').innerHTML = h;
  $('ovb').classList.toggle('wide', ui.S.phase === 'reward' || ui.S.phase === 'relic' || ui.S.phase === 'hero');
  $('ovb').classList.toggle('relic', ui.S.phase === 'relic');
  $('ovb').classList.toggle('pickhero', ui.S.phase === 'hero');
  $('ovb').classList.toggle('event', ui.S.phase === 'event');
}
const VIEWS = {
  deck: ['Deck', 'Toutes les cartes de ton expédition.'],
  draw: ['Pioche', 'Pioche (draw pile) : les cartes que tu vas tirer. Triée par rareté, l’ordre réel reste caché.'],
  discard: ['Défausse', 'Défausse (discard pile) : les cartes déjà jouées. Elle est mélangée dans la pioche quand la pioche est vide.'],
  relics: ['Reliques', 'Tes reliques et la case où chacune est plantée. Toute carte posée sur sa case profite de son effet.'],
  exile: ['Exil', 'Exil (exile) : les cartes éphémères jouées, hors jeu jusqu’à la fin du combat. Elles reviennent au combat suivant, sauf le Chiendent.'],
};
function renderSheet() {
  const sh = $('sheet');
  if (!ui.view) { sh.hidden = true; return; }
  sh.hidden = false;
  const planted = (ui.S.relics || []).map((r, i) => (r ? { i, k: r.k, wins: r.wins } : null)).filter(Boolean);
  const list = { deck: ui.S.deck, draw: ui.S.draw, discard: ui.S.discard, exile: ui.S.exile, relics: planted }[ui.view];
  $('shb').innerHTML = `<div class="tabs" role="tablist">${Object.keys(VIEWS).map(k => {
      const n = { deck: ui.S.deck, draw: ui.S.draw, discard: ui.S.discard, exile: ui.S.exile, relics: planted }[k].length;
      return `<button role="tab" aria-selected="${k === ui.view}" data-view="${k}">${VIEWS[k][0]} <b>${n}</b></button>`;
    }).join('')}<button id="shClose" class="x" aria-label="Fermer">✕</button></div>
      <p class="sub">${esc(VIEWS[ui.view][1])}</p>
      ${ui.view === 'relics' ? `<div class="rels">${list.length ? list.map(r => { const R = GAME.RELICS[r.k]; return `<div class="relt r-${R.r}"><span class="ri">${ricon(r.k)}</span><span><b>${esc(R.name)} ${gem(R.r, 'gem')}</b><small>${esc(R.txt)}${R.grow ? ` Actuellement +${R.grow * (r.wins || 0)}.` : ''}</small><em>Plantée ${GAME.CELLN[r.i]}</em></span></div>`; }).join('') : '<p class="empty">Aucune relique pour l’instant.</p>'}</div>`
        : `<div class="grid">${list.length ? sortCards(list).map(c => cardHTML(c.k, { big: true })).join('') : '<p class="empty">Aucune carte ici.</p>'}</div>`}`;
}
function float(el, txt, cls) {
  if (!el) return;
  const f = document.createElement('span'); f.className = 'fl ' + cls; f.textContent = txt; el.appendChild(f);
  setTimeout(() => f.remove(), 1000);
}
