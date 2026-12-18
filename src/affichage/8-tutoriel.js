  // ===== Tutoriel : un petit combat guidé contre une guêpe, avec une bulle d'une ligne à la place du titre. =====
  // Le joueur joue lui-même; la bulle dit seulement quoi toucher. L'état du tutoriel (tuto: true) n'est jamais sauvegardé.
  // Accès : la toute première visite (aucune sauvegarde) commence par lui; ensuite, bouton « Tutoriel » au choix du
  // personnage et « Rejouer le tutoriel » dans l'Aide. Ici, que des fonctions : elles servent dès le démarrage.
  function tutoVu() { try { return localStorage.getItem('cac-tuto') === 'vu'; } catch { return true; } }
  function startTuto() {
    sel = null; rsel = null; prune = false; psel = null; rlsel = null; plsel = null; hsel = null; view = null;
    S = GAME.newTutorial(); render();
    $('app').scrollIntoView({ behavior: 'auto' });
  }
  // Fin ou « Passer » : on retrouve la partie sauvegardée, sinon une nouvelle expédition.
  function quitTuto() {
    try { localStorage.setItem('cac-tuto', 'vu'); } catch {}
    sel = null; view = null;
    const local = loadLocal();
    if (local) resume(local.s, local.at, 'là où tu l’avais laissée');
    else reset(GAME.newGame(seed()));
  }
  // Fenêtre de fin : le but du vrai jeu en une phrase.
  function tutoFin() {
    const local = loadLocal(), going = local && !['won', 'lost', 'hero'].includes(local.s.phase);
    return (S.phase === 'won' ? '<h2>Bien joué !</h2>' : '<h2>Presque !</h2><p>Colle tes cartes pour faire des combos.</p>') +
      `<p>Ton but : traverser l’expédition, ${GAME.FIGHTS.length} combats jusqu’à l’Épouvantail en chef. Après chaque victoire, ton deck grandit.</p>
      <div class="acts"><button id="tutoRejoue">Rejouer</button><button id="tutoFin" class="go sm">${going ? 'Reprendre' : 'Partir'}</button></div>`;
  }
  // La bulle de l'étape en cours, et ce qu'il faut toucher, qui pulse. Tout le reste s'assombrit, sauf la grille et la bulle.
  // Tour 1 : poser, combo, armure (Parade), énergie. Tour 2 : relique, soin (Pousse), ordre de jeu. Ensuite : finir la guêpe.
  const TUTO_RELIC = 1;
  function renderTuto() {
    const on = !!(S && S.tuto), b = $('tuto');
    $('app').classList.toggle('en-tuto', on);
    document.querySelectorAll('.tuto-vise').forEach(e => e.classList.remove('tuto-vise'));
    document.querySelectorAll('.tuto-ombre').forEach(e => e.classList.remove('tuto-ombre'));
    if (!on || S.phase !== 'play') { b.hidden = true; return; }
    const all = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    const cells = is => is.map(i => $('board').querySelector(`.cell[data-cell="${i}"]`));
    const empty = i => !S.board[i] && !S.glued.includes(i);
    const placed = all.filter(i => S.board[i]);
    const onBoard = tag => placed.some(i => GAME.CARDS[S.board[i].k].tag === tag);
    const handOf = tag => [...$('hand').querySelectorAll('.card:not([aria-disabled])')].filter(e => { const c = S.hand.find(x => String(x.id) === e.dataset.id); return c && GAME.CARDS[c.k].tag === tag; });
    const anyHand = () => [...$('hand').querySelectorAll('.card:not([aria-disabled])')];
    const selTag = () => { const c = sel != null && S.hand.find(x => x.id === sel); return c ? GAME.CARDS[c.k].tag : null; };
    const near = () => [...new Set(placed.flatMap(GAME.nbrs))].filter(empty);
    // Avec une carte choisie, on montre les cases; sinon les cartes de la main.
    const pick = (cards, where) => sel == null ? cards : cells(where);
    let txt, vise = [];
    if (replaying()) txt = 'Tes cartes jouent, puis la guêpe attaque.';
    else if (S.turn === 1 && !placed.length) {
      if (sel == null) { txt = 'Bats la guêpe ! Touche une carte de ta main.'; vise = anyHand(); }
      else { txt = 'Puis touche une case de la grille.'; vise = cells(all.filter(empty)); }
    } else if (S.turn === 1 && !GAME.links(S).length) {
      if (!S.energy) { txt = 'Plus d’énergie : touche une carte posée pour la reprendre.'; vise = cells(placed); }
      else if (placed.some(i => GAME.nbrs(i).some(j => S.board[j]))) { txt = 'Pas de combo entre ces deux-là. Essaie deux Lames côte à côte.'; vise = handOf('lame').length ? handOf('lame') : anyHand(); }
      else if (sel == null) { txt = 'Ajoute une carte juste à côté : les voisines font des combos.'; vise = anyHand(); }
      else { txt = 'Pose-la sur une case collée à ta 1re carte.'; vise = cells(near()); }
    } else if (S.turn === 1 && S.energy && !onBoard('garde') && handOf('garde').length) {
      txt = 'Combo ! La guêpe va piquer : une Parade te donne de l’armure.';
      vise = sel == null ? [...handOf('garde'), ...$('foes').querySelectorAll('.intent')] : cells(all.filter(empty));
    } else if (S.turn === 1 && !S.energy) { txt = 'Chaque carte coûte 1 énergie, et tu n’en as plus. Touche Jouer.'; vise = [$('hero').querySelector('.en'), $('end')]; }
    else if (S.turn === 1) { txt = 'Combo ! Les numéros donnent l’ordre de jeu. Touche Jouer.'; vise = [$('end')]; }
    else if (S.turn === 2 && S.energy && !S.board[TUTO_RELIC] && empty(TUTO_RELIC)) {
      txt = 'Pose une carte sur la relique : elle y gagne +3.';
      vise = pick([...anyHand(), ...cells([TUTO_RELIC])], [TUTO_RELIC]);
    } else if (S.turn === 2 && S.energy && !onBoard('racine') && handOf('racine').length && S.hp < S.maxHp) {
      txt = 'La Pousse te soigne et donne +2 à ses voisines.';
      vise = selTag() === 'racine' ? cells(near().length ? near() : all.filter(empty)) : sel == null ? [...handOf('racine'), $('hero').querySelector('.hprow')] : cells(all.filter(empty));
    } else if (S.turn === 2) { txt = 'Les numéros donnent l’ordre de jeu. Touche Jouer.'; vise = [$('end')]; }
    else if (!placed.length) { txt = 'En haut, la guêpe annonce son coup. À toi de la finir !'; vise = [...$('foes').querySelectorAll('.intent')]; }
    else { txt = 'Touche Jouer quand tu es prêt.'; vise = [$('end')]; }
    b.innerHTML = `<span>${esc(txt)}</span><button id="tutoPasse" class="tuto-passe">Passer</button>`;
    b.hidden = false;
    vise = vise.filter(Boolean);
    vise.forEach(e => e.classList.add('tuto-vise'));
    // L'ombre : chaque morceau de l'écran (hors grille et bulle) qui ne contient ni une cible ni la carte choisie.
    if (!vise.length) return;
    const keep = e => vise.some(v => e === v || e.contains(v)) || (sel != null && e.dataset && e.dataset.id === String(sel));
    [...$('foes').children, ...$('hero').children, $('pDraw'), $('hint'), $('pDisc'), ...$('hand').children]
      .filter(e => e && !keep(e)).forEach(e => e.classList.add('tuto-ombre'));
  }
