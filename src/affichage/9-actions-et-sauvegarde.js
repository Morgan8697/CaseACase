  function dispatch(a) {
    const before = S, r = GAME.act(S, a);
    if (r.error) { $('hint').textContent = r.error; SND.sfx('error'); return false; }
    SND.sfx({ place: 'place', unplace: 'unplace', pick: 'coin', relic: 'chime', hero: 'chime', event: 'chime', end: 'whoosh', prune: 'unplace' }[a.t] || 'tap');
    try { if (!S.tuto) trace(a, before, r); } catch (e) { /* la trace ne doit jamais bloquer le jeu */ }
    S = r.state; fresh = false; persist(); show(before, r.state, a, r.events); return true;
  }
  const reset = st => { TRACE = []; S = st; fresh = true; persist(); saveTrace(); hsel = null; sel = null; rsel = null; prune = false; psel = null; view = null; render(); cine('intro'); };

  document.addEventListener('click', ev => {
    const sb = ev.target.closest('#snd'); if (sb) { SND.toggle(); SND.unlock(); sndBtn(); return; }
    if (busy) { skip = true; if (skipWake) skipWake(); return; }
    const t = ev.target.closest('button'); if (!t) return;
    // Tutoriel
    if (t.id === 'tutoPasse' || t.id === 'tutoFin') { quitTuto(); return; }
    if (t.id === 'tutoGo' || t.id === 'tutoRejoue' || t.id === 'tutoAide') { startTuto(); return; }
    if (t.id === 'new' && !fresh && !['won', 'lost'].includes(S.phase) && !t.dataset.arm) {
      t.dataset.arm = '1'; const old = t.innerHTML; t.innerHTML = '<span>Sûr ?</span>'; t.classList.add('arm');
      $('hint').textContent = 'Retouche « Nouvelle partie » pour abandonner l’expédition en cours.';
      setTimeout(() => { if (t.dataset.arm) { delete t.dataset.arm; t.innerHTML = old; t.classList.remove('arm'); } }, 3500); return;
    }
    if (t.id === 'new' || t.id === 'again') { if (t.dataset.arm) delete t.dataset.arm; reset(GAME.newGame(seed())); return; }
    if (t.id === 'retry') { reset(GAME.newGame(S.seed)); return; }
    if (t.id === 'copyTrace') { copyTrace(); return; }
    if (t.id === 'back') { $('app').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
    if (t.id === 'help') { view = null; render(); $('guide').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
    if (t.id === 'shClose') { view = null; render(); return; }
    if (t.dataset.view) { view = t.dataset.view; render(); return; }
    if (t.id === 'pDraw') { view = 'draw'; render(); return; }
    if (t.id === 'pDisc') { view = S.discard.length || !S.exile.length ? 'discard' : 'exile'; render(); return; }
    if (t.id === 'deckBtn') { view = 'deck'; render(); return; }
    // Reliques
    if (t.dataset.hero != null) { hsel = t.dataset.hero; SND.sfx('tap'); render(); return; }
    if (t.id === 'heroGo' && hsel) { const k = hsel; hsel = null; dispatch({ t: 'hero', k }); return; }
    if (t.dataset.relic != null) { rlsel = rlsel === +t.dataset.relic ? null : +t.dataset.relic; if (rlsel != null && plsel != null) { const i = rlsel, cell = plsel; rlsel = plsel = null; dispatch({ t: 'relic', i, cell }); } else { SND.sfx('tap'); render(); } return; }
    if (t.dataset.plant != null) { plsel = plsel === +t.dataset.plant ? null : +t.dataset.plant; if (rlsel != null && plsel != null) { const i = rlsel, cell = plsel; rlsel = plsel = null; dispatch({ t: 'relic', i, cell }); } else { SND.sfx('tap'); render(); } return; }
    if (t.id === 'plantOk' && rlsel != null && plsel != null) { const i = rlsel, cell = plsel; rlsel = plsel = null; dispatch({ t: 'relic', i, cell }); return; }
    if (t.id === 'relSkip') { rlsel = plsel = null; dispatch({ t: 'skip' }); return; }
    // Récompenses
    if (t.dataset.pick != null) { const i = +t.dataset.pick; if (rsel === i) { rsel = null; dispatch({ t: 'pick', i }); return; } rsel = i; SND.sfx('tap'); render(); return; }
    if (t.id === 'take' && rsel != null) { const i = rsel; rsel = null; dispatch({ t: 'pick', i }); return; }
    if (t.id === 'skip') { rsel = null; prune = false; psel = null; dispatch({ t: 'skip' }); return; }
    // Événements
    if (t.dataset.evo != null) { dispatch({ t: 'event', o: +t.dataset.evo }); return; }
    if (t.id === 'pruneGo') { prune = true; psel = null; render(); return; }
    if (t.id === 'pruneBack') { prune = false; psel = null; render(); return; }
    if (t.dataset.prune != null) { psel = psel === +t.dataset.prune ? null : +t.dataset.prune; SND.sfx('tap'); render(); return; }
    if (t.id === 'pruneOk' && psel != null) { const id = psel; prune = false; psel = null; rsel = null; dispatch({ t: 'prune', id }); return; }
    // Combat
    if (t.id === 'end') { sel = null; dispatch({ t: 'end' }); return; }
    if (t.dataset.i != null) { dispatch({ t: 'target', i: +t.dataset.i }); return; }
    if (t.dataset.id != null) {
      const id = +t.dataset.id, c = S.hand.find(x => x.id === id);
      if (c && minCost(c.k) > S.energy) { $('hint').textContent = 'Pas assez d’énergie pour ' + GAME.CARDS[c.k].name + '.'; return; }
      sel = sel === id ? null : id; SND.sfx('tap'); render(); return;
    }
    if (t.dataset.cell != null) {
      const cell = +t.dataset.cell;
      if (S.board[cell] && sel != null) {
        // Une carte choisie sur une case occupée : on échange les deux cartes.
        const id = sel; sel = null;
        const r1 = GAME.act(S, { t: 'unplace', cell }), r2 = r1.error ? r1 : GAME.act(r1.state, { t: 'place', id, cell });
        if (r2.error) { render(); $('hint').textContent = r2.error; return; }
        try { trace({ t: 'swap' }, S, r2); } catch (e) {}
        S = r2.state; fresh = false; persist(); render(); return;
      }
      if (S.board[cell]) { sel = null; dispatch({ t: 'unplace', cell }); return; }
      if (sel != null) { const id = sel; sel = null; if (!dispatch({ t: 'place', id, cell })) render(); }
      else if (relOf(cell)) { const RL = relOf(cell); $('hint').textContent = `${RL.name} : ${RL.txt}`; $('hint').classList.add('on'); }
    }
  });
  document.addEventListener('dragstart', ev => { const c = ev.target.closest('.card[data-id]'); if (c) { sel = +c.dataset.id; ev.dataTransfer.setData('text/plain', c.dataset.id); } });
  document.addEventListener('dragover', ev => { const c = ev.target.closest('.cell'); if (c && !c.classList.contains('full')) ev.preventDefault(); });
  document.addEventListener('drop', ev => {
    const c = ev.target.closest('.cell'); if (!c) return; ev.preventDefault();
    const id = +ev.dataTransfer.getData('text/plain'); sel = null;
    if (!dispatch({ t: 'place', id, cell: +c.dataset.cell })) render();
  });
  document.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape') return;
    if (view) { view = null; render(); } else if (sel != null) { sel = null; render(); }
  });
  $('sheet').addEventListener('click', ev => { if (ev.target.id === 'sheet') { view = null; render(); } });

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

  function seed() { try { return crypto.getRandomValues(new Uint32Array(1))[0]; } catch { return Date.now() >>> 0; } }
  window.claude?.hot?.snapshot?.(() => ({ ...(busy && real ? real : S), _trace: TRACE }));
  // Sauvegarde de la partie en cours : sur cet appareil (localStorage) et, si la page y a accès, dans ton espace privé de la page.
  const SKEY = 'cac-v2-save';
  let fresh = false, savedAt = 0, dbDoc = null, dbBusy = false, dbDirty = false;
  const valid = d => {
    if (d && d.v === 2 && Array.isArray(d.board) && Array.isArray(d.deck)) { d.v = 3; d.relics = Array(9).fill(null); d.relicOffer = null; }
    if (d && d.v === 3) GAME.migrate(d);
    return d && d.v === 4 && Array.isArray(d.board) && Array.isArray(d.deck) && Array.isArray(d.relics) ? d : null;
  };
  function persist() {
    if (S && S.tuto) return; // le tutoriel ne remplace jamais la vraie partie
    savedAt = Date.now();
    try { localStorage.setItem(SKEY, JSON.stringify({ at: savedAt, s: S })); } catch {}
    dbDirty = true; flushDb();
  }
  async function flushDb() {
    if (!dbDoc || dbBusy || !dbDirty || (S && S.tuto)) return;
    dbBusy = true; dbDirty = false;
    try { await dbDoc.set({ at: savedAt, s: JSON.stringify(S) }); } catch { /* la sauvegarde locale suffit */ }
    dbBusy = false; if (dbDirty) setTimeout(flushDb, 400);
  }
  function loadLocal() { try { const d = JSON.parse(localStorage.getItem(SKEY) || 'null'); const st = d && valid(d.s); return st ? { at: d.at || 0, s: st } : null; } catch { return null; } }
  function resume(st, at, how) {
    S = st; savedAt = at; fresh = false; TRACE = loadTrace();
    sel = null; rsel = null; prune = false; psel = null; rlsel = null; plsel = null; view = null; render();
    $('hint').textContent = `Partie reprise ${how} : combat ${S.fight + 1}, tour ${S.turn}.`;
  }
  async function connectDb() {
    try {
      if (!window.claude?.use) return;
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      const doc = db.doc('data/users/' + id + '/save');
      const snap = await doc.get();
      const d = snap.exists ? snap.data() : null;
      let st = null; try { st = d && valid(JSON.parse(d.s)); } catch {}
      if (st && d.at > savedAt && fresh) resume(st, d.at, 'depuis ta sauvegarde');
      dbDoc = doc;
      if (!fresh) { dbDirty = true; flushDb(); }
    } catch { /* pas de sauvegarde en ligne : seule la sauvegarde locale compte */ }
  }
  const start = d => {
    const hot = valid(d), local = hot ? null : loadLocal();
    if (hot) { S = hot; TRACE = Array.isArray(S._trace) ? S._trace : loadTrace(); delete S._trace; render(); persist(); }
    else if (local) resume(local.s, local.at, 'là où tu l’avais laissée');
    else if (!tutoVu()) { S = GAME.newTutorial(); fresh = true; TRACE = []; render(); } // toute première visite : le tutoriel d'abord
    else { S = GAME.newGame(seed()); fresh = true; TRACE = []; render(); cine('intro'); }
    connectDb();
  };
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
