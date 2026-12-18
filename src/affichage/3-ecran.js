  function render() {
    if (S) SND.mood(S.phase === 'play' ? (GAME.FIGHTS[S.fight]?.boss ? 'boss' : 'main') : S.phase === 'won' || S.phase === 'lost' ? 'none' : 'calm'); sndBtn();
    const p = GAME.preview(S), comp = GAME.computeBoard(S), inc = GAME.incoming(S), F = GAME.FIGHTS[Math.min(S.fight, GAME.FIGHTS.length - 1)];
    $('turn').textContent = S.turn;
    $('fight').textContent = Math.min(S.fight + 1, GAME.FIGHTS.length); $('fightN').textContent = GAME.FIGHTS.length;
    $('seed').textContent = S.seed; $('seed2').textContent = S.seed;
    $('deckn').textContent = S.deck.length;

    $('foes').style.setProperty('--n', S.enemies.length); $('foes').classList.toggle('solo', S.enemies.length === 1);
    $('foes').innerHTML = S.enemies.map((e, i) => {
      const d = GAME.ENEMIES[e.k], tgt = e.alive && i === S.target && S.enemies.length > 1;
      const st = [e.block ? `<span class="chip def">Armure ${e.block}</span>` : '', e.burn ? `<span class="chip fire" title="Inflige ${e.burn} dégâts au début de son tour, puis baisse de 1">Brûlure ${e.burn}</span>` : '', e.str ? `<span class="chip atk">Force +${e.str}</span>` : ''].join('');
      return `<button class="foe${tgt ? ' tgt' : ''}${e.alive ? '' : ' dead'}${F.boss ? ' boss' : F.elite ? ' elite' : ''}" id="foe${i}" data-i="${i}" ${e.alive ? '' : 'disabled'} aria-label="Cibler ${esc(d.name)}">
        ${e.alive ? intentHTML(e) : '<span class="intent ko">Vaincu</span>'}
        ${SPRITE[e.k]}<span class="nm">${esc(d.name)}</span>
        <span class="bar"><i style="width:${(100 * e.hp / e.maxHp).toFixed(1)}%"></i><b>${e.hp} / ${e.maxHp}</b></span>
        <span class="st">${st}</span></button>`;
    }).join('');

    const L = GAME.links(S);
    $('board').innerHTML = S.board.map((b, i) => {
      if (b) return cellHTML(b, i, comp[i]);
      const glued = S.glued.includes(i), star = i === GAME.CENTER, ok = sel != null && !glued, RL = relOf(i);
      const lab = (glued ? 'Case collante' : star ? 'Case étoile' : GAME.CORNERS.includes(i) ? 'Case de coin' : 'Case vide') + (RL ? `, relique ${RL.name} : ${RL.txt}` : '');
      const inner = glued ? '<span class="slime">Collante</span>' : RL ? `<span class="rl r-${RL.r}">${ricon(relKey(i))}<small>${esc(RL.name)}</small>${star ? '<b>×1,5</b>' : ''}</span>` : star ? `<span class="sx">${svgIcon(STARICON)}<small>×1,5</small></span>` : '';
      return `<button class="cell${star ? ' star' : ''}${glued ? ' glued' : ''}${ok ? ' ok' : ''}${RL ? ' relic' : ''}" data-cell="${i}" ${glued ? 'aria-disabled="true"' : ''} aria-label="${esc(lab)}">${glued && RL ? relBadge(i, 'rlb') : ''}${inner}</button>`;
    }).join('') + L.map(([a, b]) => {
      const r = Math.floor(a / 3), c = a % 3, h = b === a + 1;
      const edge = k => `calc(var(--p) + (100% - 2 * var(--p) - 2 * var(--g)) * ${k + 1} / 3 + var(--g) * ${k + 0.5})`;
      const mid = k => `calc(var(--p) + (100% - 2 * var(--p) - 2 * var(--g)) * ${k + 0.5} / 3 + var(--g) * ${k})`;
      return `<span class="lk ${h ? 'h' : 'v'}" style="left:${h ? edge(c) : mid(c)};top:${h ? mid(r) : edge(r)}"></span>`;
    }).join('');

    const pips = Array.from({ length: Math.max(S.maxEnergy, S.energy) }, (_, i) => `<i class="${i < S.energy ? 'on' : ''}"></i>`).join('');
    const next = [p.draw ? `+${p.draw} carte${p.draw > 1 ? 's' : ''}` : '', p.energy ? `+${p.energy} énergie` : ''].filter(Boolean).join(', ');
    $('hero').innerHTML = `<div class="hid" title="${esc(heroNow().txt)}">${heroSpr()}<div class="hn">${esc(heroNow().name + ', ' + heroNow().title)}</div></div>
      ${hpBar(p)}
      <div class="st">${S.armor ? `<span class="chip def">Armure ${S.armor}</span>` : ''}${S.thorns ? `<span class="chip atk">Épines ${S.thorns}</span>` : ''}</div>
      <div class="en" aria-label="Énergie ${S.energy}"><span>Énergie</span>${pips}</div>
      <div class="pv">
        <span><b>${p.dmg}</b> dégâts${p.burn ? ` <small>${burnTxt(p.burnBy)}</small>` : ''}</span>
        ${p.thorns ? `<span><b>${p.thorns}</b> épines</span>` : ''}
        ${next ? `<span class="nx">Prochain tour : ${esc(next)}</span>` : ''}
        <span class="inc"><span class="lg">Les ennemis annoncent</span><span class="smo">Ennemis :</span> <b>${inc}</b> dégâts</span>
      </div>
      <button id="end" class="go" ${S.phase !== 'play' || busy ? 'disabled' : ''}>Jouer</button>`;

    $('pDraw').innerHTML = `<span class="stack" aria-hidden="true"></span><span>Pioche</span><b>${S.draw.length}</b>`;
    $('pDisc').innerHTML = `<span class="stack dis" aria-hidden="true"></span><span>Défausse</span><b>${S.discard.length}</b>${S.exile.length ? `<em>+${S.exile.length} exil</em>` : ''}`;

    $('hand').innerHTML = S.hand.map(c => {
      const can = minCost(c.k) <= S.energy && S.phase === 'play';
      return cardHTML(c.k, { tag: 'button', sel: sel === c.id, attrs: `data-id="${c.id}" draggable="${can}" ${can ? '' : 'aria-disabled="true"'}` });
    }).join('') || '<p class="empty">Main vide. Touche Jouer pour finir le tour.</p>';

    $('log').innerHTML = (S.log.length ? S.log : ['Pose des cartes sur la grille, puis touche Jouer.']).map(t => `<li>${esc(t)}</li>`).join('');
    const sc = sel != null && S.hand.find(x => x.id === sel);
    $('hint').textContent = sc ? GAME.CARDS[sc.k].txt : S.board.some(Boolean) ? 'Touche une carte posée pour la reprendre.' : 'Touche une carte, puis une case.';
    $('hint').classList.toggle('on', !!sc);

    renderOver(); renderSheet(); renderTuto();
  }

  function renderOver() {
    const ov = $('over');
    if (S.phase === 'play') { ov.hidden = true; return; }
    ov.hidden = false;
    let h = '';
    if (S.tuto) {
      h = tutoFin();
    } else if (S.phase === 'hero') {
      const H = GAME.HEROES;
      h = `<h2>Qui part en expédition ?</h2>
        <p>Chaque personnage a un petit avantage pour toute l’expédition.</p>
        <div class="heros">${Object.keys(H).map(k => `<button class="herot${hsel === k ? ' sel' : ''}" data-hero="${k}" aria-pressed="${hsel === k}"><span class="hs">${HEROSPR[k]}</span><span><b>${esc(H[k].name)}</b><i>${esc(H[k].title)}</i><small>${esc(H[k].txt)}</small></span></button>`).join('')}</div>
        <div class="acts"><button id="tutoGo">Tutoriel</button><button id="heroGo" class="go sm" ${hsel ? '' : 'disabled'}>Partir</button></div>`;
    } else if (S.phase === 'relic') {
      const first = S.fight === 0 && S.turn <= 1 && !S.reward, last = GAME.FIGHTS[S.fight - 1];
      h = `<h2>${first ? 'Choisis ta première relique' : last && last.elite ? 'Relique d’élite !' : 'Une relique t’attend'}</h2>
        ${first ? '' : pathHTML(S.node + (S.event ? 0 : 1))}
        <p>Une relique se plante sur une case de la grille pour toute l’expédition. Toute carte posée sur cette case profite de son effet.</p>
        <div class="rels">${S.relicOffer.map((k, i) => { const R = GAME.RELICS[k]; return `<button class="relt r-${R.r}${rlsel === i ? ' sel' : ''}" data-relic="${i}" aria-pressed="${rlsel === i}"><span class="ri">${ricon(k)}</span><span><b>${esc(R.name)} ${gem(R.r, 'gem')}</b><small>${esc(R.txt)}</small></span></button>`; }).join('')}</div>
        <p class="sub">${rlsel == null && plsel == null ? '<b>1.</b> Touche une relique, puis <b>2.</b> la case où la planter.' : rlsel != null ? '<b>2.</b> Touche la case où planter ' + esc(GAME.RELICS[S.relicOffer[rlsel]].name) + '.' : 'Touche la relique à planter ' + GAME.CELLN[plsel] + '.'}${S.relics.some(Boolean) ? ' Une case qui a déjà une relique la remplace.' : ''}</p>
        <div class="mini">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const RL = relOf(i); return `<button class="mc${i === GAME.CENTER ? ' star' : ''}${plsel === i ? ' sel' : ''}" data-plant="${i}" aria-pressed="${plsel === i}" aria-label="Case ${GAME.CELLN[i]}${RL ? ', relique ' + esc(RL.name) : ''}">${RL ? ricon(relKey(i)) : i === GAME.CENTER ? svgIcon(STARICON) : ''}</button>`; }).join('')}</div>
        <div class="acts"><button id="relSkip">Passer</button></div>`;
    } else if (S.phase === 'event') {
      const E = GAME.EVENTS[S.event];
      // PV après chaque choix, calculés comme dans la logique (perte, PV max, soin).
      const after = o => { let hp = S.hp, mx = S.maxHp; if (o.hp) hp -= Math.min(o.hp, hp - 1); if (o.maxhp) { mx += o.maxhp; hp += o.maxhp; } if (o.heal) hp = Math.min(mx, hp + o.heal); if (o.healPct) hp = Math.min(mx, hp + Math.round(mx * o.healPct / 100)); return { hp, mx }; };
      const pvTag = o => { const r = after(o); if (r.hp === S.hp && r.mx === S.maxHp) return ''; const cls = r.hp < S.hp ? 'lose' : 'gain'; return `<span class="evpv ${cls}">PV ${S.hp} → <b>${r.hp}</b> / ${r.mx}</span>`; };
      h = `<div class="evi" aria-hidden="true">${svgIcon(EVICON[S.event])}</div><h2>${esc(E.name)}</h2>${pathHTML(S.node)}
        <div class="evhp"><span>Tes PV</span><span class="bar me"><i style="width:${(100 * S.hp / S.maxHp).toFixed(1)}%"></i><b>${S.hp} / ${S.maxHp} PV</b></span></div>
        <p>${esc(E.txt)}</p>
        <div class="evos">${E.opts.map((o, i) => `<button class="evo" data-evo="${i}"><b>${esc(o.n)}</b><small>${esc(o.txt)}</small>${pvTag(o)}</button>`).join('')}</div>
        <p class="sub">Deck de ${S.deck.length} cartes · ensuite : ${nextTxt()}. <button class="chipbtn" data-view="deck">Mon deck</button></p>`;
    } else if (S.phase === 'reward') {
      const last = GAME.FIGHTS[S.fight - 1], kind = S.rewardKind;
      if (kind === 'prune') prune = true;
      if (prune) {
        h = `<h2>Retirer une carte</h2><p>Choisis une carte à enlever de ton deck pour le reste de l’expédition (en anglais : <i>remove a card</i>). Un deck plus petit te fait piocher plus souvent tes meilleures cartes.</p>
          <div class="grid">${sortCards(S.deck).map(c => cardHTML(c.k, { tag: 'button', big: true, sel: psel === c.id, attrs: `data-prune="${c.id}"` })).join('')}</div>
          <div class="acts"><button id="pruneOk" class="go sm" ${psel == null || S.deck.length <= GAME.MIN_DECK ? 'disabled' : ''}>Retirer</button>${kind === 'prune' ? '<button id="skip">Passer</button>' : '<button id="pruneBack">Retour</button>'}</div>
          ${S.deck.length <= GAME.MIN_DECK ? `<p class="warn">Ton deck doit garder au moins ${GAME.MIN_DECK} cartes.</p>` : ''}`;
      } else {
        h = (kind === 'event' ? `<h2>Une trouvaille !</h2>${pathHTML(S.node)}
          <p>Choisis une carte pour ton deck, retire une carte de ton deck, ou passe. ${S.hp} / ${S.maxHp} PV.</p>` : `<h2>${last.elite ? 'Élite vaincue !' : 'Combat gagné !'}</h2>${pathHTML(S.node + 1)}
          <p>Tu reprends ton souffle : ${S.hp} / ${S.maxHp} PV. Prends une carte pour ton deck${last.elite ? ' (la première est au moins Rare)' : ''}, retire une carte de ton deck, ou passe.</p>`) + `
          <div class="grid three">${S.reward.map((k, i) => cardHTML(k, { tag: 'button', big: true, sel: rsel === i, attrs: `data-pick="${i}"` })).join('')}</div>
          <p class="sub tip">Touche une carte pour la voir en grand, retouche-la pour la prendre.</p>
          <div class="acts"><button id="take" class="go sm" ${rsel == null ? 'disabled' : ''}>Prendre</button><button id="pruneGo">Retirer</button><button id="skip">Passer</button></div>
          <p class="sub">Ensuite : ${nextTxt()}. Deck : ${S.deck.length} cartes. <button class="chipbtn" data-view="deck">Mon deck</button></p>`;
      }
    } else if (S.phase === 'won') {
      h = `<h2>Victoire !</h2>${pathHTML(GAME.PATH.length)}<p>Le potager est sauvé au bout des ${GAME.FIGHTS.length} combats, avec ${S.hp} PV restants et un deck de ${S.deck.length} cartes.</p>
        <div class="acts"><button id="retry">Rejouer cette seed</button><button id="again" class="go sm">Nouvelle partie</button><button class="chipbtn" data-view="deck">Mon deck</button></div>`;
    } else {
      h = `<h2>Défaite…</h2>${pathHTML(S.node)}<p>${esc(heroNow().name)} tombe au combat ${S.fight + 1} sur ${GAME.FIGHTS.length} (${esc(GAME.FIGHTS[S.fight].name)}), au tour ${S.turn}. Groupe tes Lames, garde une Garde près d’elles, et retire les cartes faibles de ton deck.</p>
        <div class="acts"><button id="retry">Rejouer cette seed</button><button id="again" class="go sm">Nouvelle partie</button></div>`;
    }
    $('ovb').innerHTML = h;
    $('ovb').classList.toggle('wide', S.phase === 'reward' || S.phase === 'relic' || S.phase === 'hero');
    $('ovb').classList.toggle('relic', S.phase === 'relic');
    $('ovb').classList.toggle('pickhero', S.phase === 'hero');
    $('ovb').classList.toggle('event', S.phase === 'event');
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
    if (!view) { sh.hidden = true; return; }
    sh.hidden = false;
    const planted = (S.relics || []).map((r, i) => (r ? { i, k: r.k, wins: r.wins } : null)).filter(Boolean);
    const list = { deck: S.deck, draw: S.draw, discard: S.discard, exile: S.exile, relics: planted }[view];
    $('shb').innerHTML = `<div class="tabs" role="tablist">${Object.keys(VIEWS).map(k => {
      const n = { deck: S.deck, draw: S.draw, discard: S.discard, exile: S.exile, relics: planted }[k].length;
      return `<button role="tab" aria-selected="${k === view}" data-view="${k}">${VIEWS[k][0]} <b>${n}</b></button>`;
    }).join('')}<button id="shClose" class="x" aria-label="Fermer">✕</button></div>
      <p class="sub">${esc(VIEWS[view][1])}</p>
      ${view === 'relics' ? `<div class="rels">${list.length ? list.map(r => { const R = GAME.RELICS[r.k]; return `<div class="relt r-${R.r}"><span class="ri">${ricon(r.k)}</span><span><b>${esc(R.name)} ${gem(R.r, 'gem')}</b><small>${esc(R.txt)}${R.grow ? ` Actuellement +${R.grow * (r.wins || 0)}.` : ''}</small><em>Plantée ${GAME.CELLN[r.i]}</em></span></div>`; }).join('') : '<p class="empty">Aucune relique pour l’instant.</p>'}</div>`
        : `<div class="grid">${list.length ? sortCards(list).map(c => cardHTML(c.k, { big: true })).join('') : '<p class="empty">Aucune carte ici.</p>'}</div>`}`;
  }

  function float(el, txt, cls) {
    if (!el) return;
    const f = document.createElement('span'); f.className = 'fl ' + cls; f.textContent = txt; el.appendChild(f);
    setTimeout(() => f.remove(), 1000);
  }

