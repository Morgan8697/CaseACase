  // Trois cartes au choix après un combat, tirées selon la rareté. L'élite garantit une première carte Rare ou mieux.
  function rollRelics(S, w) {
    const owned = (S.relics || []).filter(Boolean).map(r => r.k), picks = [];
    for (let n = 0; n < 3; n++) {
      let roll = rnd(S) * 100, r = 'C';
      for (const k of ['L', 'E', 'R', 'C']) { if (roll < w[k]) { r = k; break; } roll -= w[k]; }
      let opts = Object.keys(RELICS).filter(k => RELICS[k].r === r && !picks.includes(k) && !owned.includes(k));
      if (!opts.length) opts = Object.keys(RELICS).filter(k => !picks.includes(k) && !owned.includes(k));
      if (!opts.length) break;
      picks.push(opts[Math.floor(rnd(S) * opts.length)]);
    }
    return picks;
  }

  function rollRewards(S, kind) {
    const elite = !kind && FIGHTS[S.fight - 1] && FIGHTS[S.fight - 1].elite, picks = [];
    for (let n = 0; n < 3; n++) {
      const w = kind ? WEIGHTS[kind] : elite && n === 0 ? WEIGHTS.elite : WEIGHTS.normal;
      let roll = rnd(S) * 100, r = 'C';
      for (const k of ['L', 'E', 'R', 'C']) { if (roll < w[k]) { r = k; break; } roll -= w[k]; }
      let opts = POOL.filter(k => CARDS[k].r === r && !picks.includes(k));
      if (!opts.length) opts = POOL.filter(k => !picks.includes(k));
      picks.push(opts[Math.floor(rnd(S) * opts.length)]);
    }
    return picks;
  }

  function winFight(S, ev) {
    if (S.tuto) { S.phase = 'won'; S.hand = []; S.board = Array(9).fill(null); ev.push({ t: 'note', txt: 'La guêpe est vaincue !' }); return; }
    S.fight++;
    S.hand = []; S.draw = []; S.discard = []; S.exile = []; S.board = Array(9).fill(null); S.glued = [];
    if (S.fight >= FIGHTS.length) { S.phase = 'won'; ev.push({ t: 'note', txt: 'Le potager est sauvé !' }); return; }
    const h = Math.min(HEAL_AFTER, S.maxHp - S.hp); S.hp += h;
    if (h) ev.push({ t: 'heal', v: h, txt: `Tu te reposes : +${h} PV.` });
    for (const r of S.relics || []) if (r) r.wins = (r.wins || 0) + 1;
    S.reward = rollRewards(S); S.phase = 'reward';
    // Une relique après le 2e combat et après l'élite.
    const done = FIGHTS[S.fight - 1];
    if (S.fight === 2 || done.elite) { const o = rollRelics(S, done.elite ? RELIC_W.elite : RELIC_W.mid); if (o.length) { S.relicOffer = o; S.phase = 'relic'; } }
    S.then = 'advance';
  }

  // Étape suivante du chemin : un événement ou le prochain combat.
  function advance(S, ev) {
    S.reward = null; S.relicOffer = null; S.event = null; S.then = 'play';
    S.node = Math.min(S.node + 1, PATH.length - 1);
    if (PATH[S.node] === 'E') {
      const last = PATH.lastIndexOf('E') === S.node;
      let k = 'feu';
      if (!last) { const opts = EVENT_POOL.filter(x => !S.seenEv.includes(x)); k = opts.length ? opts[Math.floor(rnd(S) * opts.length)] : 'puits'; }
      S.seenEv.push(k); S.event = k; S.phase = 'event';
      ev.push({ t: 'note', txt: `En chemin : ${EVENTS[k].name}.` });
    } else startFight(S, ev);
  }
  function heal(S, v, ev) { const h = Math.min(v, S.maxHp - S.hp); S.hp += h; if (h) ev.push({ t: 'heal', v: h, txt: `Tu récupères ${h} PV.` }); }
  function doEvent(S, o, ev) {
    if (o.hp) { const l = Math.min(o.hp, S.hp - 1); S.hp -= l; ev.push({ t: 'lose', v: l, txt: `Tu perds ${l} PV.` }); }
    if (o.maxhp) { S.maxHp += o.maxhp; S.hp += o.maxhp; ev.push({ t: 'heal', v: o.maxhp, txt: `+${o.maxhp} PV max.` }); }
    if (o.heal) heal(S, o.heal, ev);
    if (o.healPct) heal(S, Math.round(S.maxHp * o.healPct / 100), ev);
    if (o.curse) { for (let n = 0; n < o.curse; n++) S.deck.push({ id: S.nextId++, k: 'chiendent' }); ev.push({ t: 'note', txt: 'Un Chiendent rejoint ton deck.' }); }
    S.then = 'advance';
    if (o.cards) { S.reward = rollRewards(S, o.cards); S.phase = 'reward'; S.rewardKind = 'event'; return; }
    if (o.prune) { S.reward = []; S.phase = 'reward'; S.rewardKind = 'prune'; return; }
    if (o.relic) { const o2 = rollRelics(S, { C: 100, R: 0, E: 0, L: 0 }); if (o2.length) { S.relicOffer = o2; S.phase = 'relic'; return; } }
    advance(S, ev);
  }

  // Réducteur : (état, action) -> { state, events, error }. Ne modifie jamais l'état reçu.
  function act(state, a) {
    const S = structuredClone(state), ev = [];
    const fail = error => ({ state, events: [], error });
    if (S.phase === 'hero') {
      if (a.t !== 'hero' || !HEROES[a.k]) return fail('Choisis un personnage.');
      const H = HEROES[a.k]; S.hero = a.k;
      if (H.hp) { S.maxHp += H.hp; S.hp += H.hp; }
      if (H.thorns) S.thorns = H.thorns;
      ev.push({ t: 'note', txt: `${H.name}, ${H.title}, part en expédition.` });
      S.relicOffer = rollRelics(S, RELIC_W.start); S.phase = 'relic';
      S.log = ev.map(e => e.txt).filter(Boolean).slice(-14);
      return { state: S, events: ev };
    }
    if (S.phase === 'relic') {
      if (a.t === 'relic') {
        const k = S.relicOffer && S.relicOffer[a.i]; if (!k) return fail('Relique introuvable.');
        if (!(a.cell >= 0 && a.cell <= 8)) return fail('Choisis une case.');
        const old = S.relics[a.cell];
        if (old) ev.push({ t: 'note', txt: `${RELICS[old.k].name} est remplacée.` });
        S.relics[a.cell] = { k, wins: 0 };
        ev.push({ t: 'note', txt: `${RELICS[k].name} est plantée ${CELLN[a.cell]}.` });
      } else if (a.t !== 'skip') return fail('Choisis une relique et une case, ou passe.');
      S.relicOffer = null;
      if (S.reward) S.phase = 'reward'; else if (S.then === 'advance') advance(S, ev); else S.phase = 'play';
      S.log = ev.map(e => e.txt).filter(Boolean).slice(-14);
      return { state: S, events: ev };
    }
    if (S.phase === 'reward') {
      if (a.t === 'pick') {
        const k = S.reward[a.i]; if (!k) return fail('Carte introuvable.');
        S.deck.push({ id: S.nextId++, k }); ev.push({ t: 'note', txt: `${CARDS[k].name} rejoint ton deck.` });
      } else if (a.t === 'prune') {
        const i = S.deck.findIndex(c => c.id === a.id); if (i < 0) return fail('Carte introuvable.');
        if (S.deck.length <= MIN_DECK) return fail(`Ton deck doit garder au moins ${MIN_DECK} cartes.`);
        ev.push({ t: 'note', txt: `${CARDS[S.deck[i].k].name} quitte ton deck.` }); S.deck.splice(i, 1);
      } else if (a.t !== 'skip') return fail('Prends une carte, retires-en une ou passe.');
      S.rewardKind = null; advance(S, ev); S.log = ev.map(e => e.txt).filter(Boolean).slice(-14);
      return { state: S, events: ev };
    }
    if (S.phase === 'event') {
      const E = EVENTS[S.event], o = E && E.opts[a.o];
      if (a.t !== 'event' || !o) return fail('Choisis une option.');
      ev.push({ t: 'note', txt: `${E.name} : ${o.n}.` });
      doEvent(S, o, ev);
      S.log = ev.map(e => e.txt).filter(Boolean).slice(-14);
      return { state: S, events: ev };
    }
    if (S.phase !== 'play') return fail('La partie est terminée.');
    if (a.t === 'place') {
      const hi = S.hand.findIndex(c => c.id === a.id); if (hi < 0) return fail('Carte introuvable.');
      const d = CARDS[S.hand[hi].k];
      if (a.cell < 0 || a.cell > 8 || S.board[a.cell]) return fail('Case occupée.');
      if (S.glued.includes(a.cell)) return fail('Cette case est collante ce tour-ci.');
      const cost = costAt(S, S.hand[hi].k, a.cell);
      if (cost > S.energy) return fail('Pas assez d’énergie.');
      S.energy -= cost; S.board[a.cell] = S.hand.splice(hi, 1)[0];
    } else if (a.t === 'unplace') {
      const b = S.board[a.cell]; if (!b) return fail('Case vide.');
      S.board[a.cell] = null; S.hand.push(b); S.energy += costAt(S, b.k, a.cell);
    } else if (a.t === 'target') {
      if (!S.enemies[a.i] || !S.enemies[a.i].alive) return fail('Cible invalide.');
      S.target = a.i;
    } else if (a.t === 'end') {
      resolve(S, ev);
      if (allDead(S)) winFight(S, ev);
      else {
        ev.push({ t: 'sep', txt: 'Au tour des ennemis.' });
        enemyTurn(S, ev);
        if (S.hp <= 0) S.phase = 'lost';
        else if (allDead(S)) winFight(S, ev);
        else startTurn(S, ev);
      }
      S.log = ev.map(e => e.txt).filter(Boolean).slice(-14);
    } else return fail('Action inconnue.');
    return { state: S, events: ev };
  }

  // Ancienne sauvegarde (v3) : place le joueur au bon endroit du nouveau chemin.
  function migrate(d) {
    if (d && d.v === 3) {
      const goal = d.reward || d.relicOffer && d.fight > 0 ? d.fight - 1 : d.fight;
      let n = -1, f = -1; while (f < goal && n < PATH.length - 1) { n++; if (PATH[n] === 'F') f++; }
      d.v = 4; d.node = Math.max(0, n); d.event = null; d.seenEv = []; d.then = d.reward ? 'advance' : 'play';
    }
    return d;
  }

  return { PATH, EVENTS, migrate, newTutorial, CENTER, CORNERS, TAGS, RARITY, CARDS, ENEMIES, FIGHTS, COMBOS, POOL, MIN_DECK, RELICS, HEROES, heroOf, CELLN, costAt, relicAt, order, newGame, act, computeBoard, links, preview, intent, incoming, nbrs };
})();
if (typeof module !== 'undefined') module.exports = GAME;
