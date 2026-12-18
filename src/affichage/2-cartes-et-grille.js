  // ---------- Raretés ----------
  const GEM = {
    C: '<circle cx="8" cy="8" r="5.5" fill="#d9d2c4"/>',
    R: '<path d="M8 1.5l6 6.5-6 6.5-6-6.5z" fill="#3fb6e8"/>',
    E: '<path d="M8 1.5l5.6 3.25v6.5L8 14.5l-5.6-3.25v-6.5z" fill="#e04f9e"/>',
    L: '<path d="M8 1l2.1 4.4 4.8.6-3.5 3.3.9 4.8L8 11.8 3.7 14.1l.9-4.8L1.1 6l4.8-.6z" fill="#ffc93c"/>',
    M: '<path d="M3 3l10 10M13 3L3 13" stroke="#8a8172" stroke-width="3" stroke-linecap="round"/>',
  };
  const gem = (r, cls = 'gem') => `<svg class="${cls}" viewBox="0 0 16 16" aria-hidden="true" stroke="${K}" stroke-width="1.6" stroke-linejoin="round">${GEM[r]}</svg>`;
  const RORDER = { L: 0, E: 1, R: 2, C: 3, M: 4 };
  const sortCards = list => [...list].sort((a, b) => RORDER[GAME.CARDS[a.k].r] - RORDER[GAME.CARDS[b.k].r] || GAME.CARDS[a.k].name.localeCompare(GAME.CARDS[b.k].name, 'fr'));

  // Une carte, partout la même : main, récompenses, piles, cartothèque.
  function cardHTML(k, o = {}) {
    const d = GAME.CARDS[k], tag = o.tag || 'div';
    const cls = `card t-${d.tag} r-${d.r}${o.big ? ' big' : ''}${o.sel ? ' sel' : ''}${o.cls ? ' ' + o.cls : ''}`;
    const attrs = o.attrs || '';
    return `<${tag} class="${cls}" ${attrs} title="${esc(d.name + ' (' + GAME.RARITY[d.r].n + ') : ' + d.txt)}">
      <span class="cost">${d.cost}</span>${gem(d.r)}<span class="nm">${esc(d.name)}</span>${glyph(d.tag)}
      <span class="tx">${esc(d.txt)}</span><span class="sh">${esc(d.short)}</span>
      <span class="tg">${esc(GAME.TAGS[d.tag].n)}</span>${o.big ? `<span class="rl">${esc(GAME.RARITY[d.r].n)}</span>` : ''}</${tag}>`;
  }

  const LABEL = { lame: 'dégâts', feu: 'dégâts', garde: 'armure', racine: 'soin', echo: '', malus: '' };
  function intentHTML(e) {
    const m = GAME.intent(e);
    const map = {
      atk: [`Attaque ${m.v}${m.h > 1 ? '×' + m.h : ''}`, 'atk'],
      glue: [m.v > 1 ? `Colle ${m.v} cases` : 'Colle 1 case', 'spec'],
      steal: ['Vole 1 énergie', 'spec'],
      block: [`Armure +${m.v}`, 'def'],
      buff: [`Force +${m.v}`, 'spec'],
      curse: [`Sème ${m.v} Chiendent`, 'spec'],
    };
    const [t, c] = map[m.k];
    return `<span class="intent ${c}">${esc(t)}</span>`;
  }

  let view = null, rsel = null, prune = false, psel = null, rlsel = null, plsel = null, hsel = null;
  const relOf = i => (S.relics && S.relics[i] ? GAME.RELICS[S.relics[i].k] : null);
  const relKey = i => (S.relics && S.relics[i] ? S.relics[i].k : null);
  const relBadge = (i, cls) => { const R = relOf(i); return R ? `<span class="${cls} r-${R.r}" aria-hidden="true">${ricon(relKey(i))}</span>` : ''; };
  // Coût le plus bas possible d'une carte ce tour (une Lanterne libre peut le baisser).
  const minCost = k => Math.min(...[0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => !S.board[i] && !S.glued.includes(i)).map(i => GAME.costAt(S, k, i)), GAME.CARDS[k].cost);

  // « +3 brûlure à chacun » quand un effet à tous la répartit, sinon le total que les ennemis recevront.
  function burnTxt(by) {
    const got = by.filter(v => v > 0), tot = got.reduce((s, v) => s + v, 0);
    if (got.length > 1 && got.every(v => v === got[0])) return `+${got[0]} brûlure à chacun`;
    return got.length > 1 ? `+${tot} brûlure en tout` : `+${tot} brûlure`;
  }

  function cellHTML(b, i, c) {
    const d = GAME.CARDS[b.k], tag = d.tag;
    let shown = c.tag, val, lab;
    if (c.junk) { shown = 'malus'; val = '–'; lab = 'ne fait rien'; }
    else if (c.fizzle) { shown = 'echo'; val = '–'; lab = 'rien à copier'; }
    else if (c.multi) { val = '×' + c.multi; lab = 'copies'; }
    else if (c.tag === 'racine' && !c.val && c.gives) { val = '+' + c.gives; lab = 'aux voisines'; }
    else if (c.tag === 'feu' && c.burn && c.burn >= c.val) { val = c.burn; lab = 'brûlure' + (c.aoe ? ' à tous' : ''); }
    else { val = c.val; lab = LABEL[c.tag] + (c.aoe ? ' à tous' : ''); }
    const burnMain = c.tag === 'feu' && c.burn && c.burn >= c.val && !c.junk && !c.fizzle && !c.multi;
    const pills = [...(burnMain && c.val ? ['+' + c.val + ' dégâts'] : []), ...c.combos];
    if (!c.junk && !c.fizzle && !c.multi) {
      if (c.burn && !burnMain) pills.push('Brûl. ' + c.burn);
      if (c.pierce) pills.push('Perçant');
      if (d.keep) pills.push('Durable');
      if (d.eph) pills.push('Éphémère');
    }
    const hits = !c.multi && c.hits > 1 ? `<small>×${c.hits}</small>` : '';
    const what = c.junk ? 'aucun effet' : c.fizzle ? 'aucun effet' : `${val}${hits ? ' × ' + c.hits : ''} ${lab}`;
    const RL = relOf(i), rtxt = RL ? ` Relique : ${RL.name}, ${RL.txt}` : '';
    const dens = pills.length >= 3 ? ' d3' : pills.length === 2 ? ' d2' : pills.length === 1 ? ' d1' : '', nl = d.name.length > 13 ? ' n3' : d.name.length > 9 ? ' n2' : '';
    const rk = GAME.order(S).indexOf(i) + 1;
    return `<button class="cell full t-${tag} r-${d.r}${dens}${nl}" data-cell="${i}" title="${esc(d.name + ' : ' + what + (pills.length ? ' (' + pills.join(', ') + ')' : '') + rtxt)}" aria-label="${esc(d.name + ', ' + what + (pills.length ? ', ' + pills.join(', ') : '') + '.' + rtxt + ' Toucher pour reprendre.')}"><i class="ord" aria-label="Jouée en ${rk}e">${rk}</i>${relBadge(i, 'rlb')}
      <span class="cb">${esc(d.name)}${c.star ? `<span class="stb" aria-hidden="true">${svgIcon(STARICON)}</span>` : ''}${d.r !== 'C' ? gem(d.r, 'gem cg') : ''}</span>
      <span class="vr">${glyph(shown)}<span class="cv">${val}${hits}</span></span>
      <span class="cl">${esc(lab)}</span>
      <span class="cc">${pills.map(x => `<em>${esc(x)}</em>`).join('')}</span></button>`;
  }

  // Le chemin : un rond par combat, un petit rond par événement. done = nombre d'étapes finies.
  const CROWN = '<path d="M5 24l-2-14 7 6 6-10 6 10 7-6-2 14z" fill="#ffc93c" stroke="#1d1a16" stroke-width="2" stroke-linejoin="round"/>';
  function pathHTML(done) {
    let f = -1, e = -1;
    return `<ol class="path" aria-label="Expédition, étape ${Math.min(done + 1, GAME.PATH.length)} sur ${GAME.PATH.length}">${GAME.PATH.map((n, i) => {
      const st = i < done ? 'done' : i === done ? 'now' : '';
      if (n === 'E') { e++; const k = S.seenEv && S.seenEv[e]; return `<li class="ev ${st}" title="${k && i <= done ? esc(GAME.EVENTS[k].name) : 'Événement'}"><span>${k && i <= done ? svgIcon(EVICON[k]) : '?'}</span></li>`; }
      f++; const F = GAME.FIGHTS[f];
      return `<li class="${st}${F.boss ? ' boss' : F.elite ? ' elite' : ''}" title="${esc(F.name)}"><span>${F.boss ? svgIcon(CROWN) : F.elite ? 'É' : f + 1}</span></li>`;
    }).join('')}</ol>`;
  }
  // Ce qui vient après l'étape en cours.
  function nextTxt() {
    if (GAME.PATH[S.node + 1] === 'E') return 'un événement sur le chemin';
    const F = GAME.FIGHTS[S.fight]; return F ? esc(F.name) + (F.boss ? ' (boss)' : F.elite ? ' (élite)' : '') : '';
  }

  // Bouclier d'armure et barre de PV avec aperçu : soin prévu en vert clair, perte prévue hachurée en rouge.
  const SHIELD = `<svg viewBox="0 0 32 36" aria-hidden="true"><path d="M16 2l12 4.5v10.5c0 8-5.6 13.6-12 17-6.4-3.4-12-9-12-17V6.5z" fill="var(--blue)" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/><path d="M16 6.5l8 3v7.5c0 5.4-3.5 9.4-8 12" fill="none" stroke="#fff8" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  const HEART = `<svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 28C7 21.5 2.5 16.5 2.5 10.5 2.5 6 6 2.5 10.2 2.5c2.6 0 4.6 1.3 5.8 3.3 1.2-2 3.2-3.3 5.8-3.3 4.2 0 7.7 3.5 7.7 8 0 6-4.5 11-13.5 17.5z" fill="var(--green)" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
  const shieldHTML = n => `<span class="shield${n ? '' : ' zero'}" aria-label="Armure ${n}">${SHIELD}<b>${n}</b></span>`;
  function setShield(n) { const s = $('hero')?.querySelector('.shield'); if (!s) return; s.classList.toggle('zero', !n); s.querySelector('b').textContent = n; s.setAttribute('aria-label', 'Armure ' + n); restart(s, 'pop'); }
  // Pendant qu'on rejoue un tour, l'écran montre l'état d'avant : pas d'aperçu à ce moment-là.
  const replaying = () => busy && S !== real;
  function projectHp() {
    if (!S || S.phase !== 'play' || replaying()) return null;
    try { const r = GAME.act(S, { t: 'end' }); if (r.error) return null; return r.state.phase === 'lost' ? 0 : r.state.hp; } catch { return null; }
  }
  function hpBar(p) {
    const pct = v => (100 * Math.max(0, Math.min(v, S.maxHp)) / S.maxHp).toFixed(1);
    const top = Math.min(S.maxHp, S.hp + p.heal), proj = projectHp();
    const heal = top > S.hp ? `<u class="hg" style="left:${pct(S.hp)}%;width:${(pct(top) - pct(S.hp)).toFixed(1)}%"></u>` : '';
    const loss = proj != null && proj < top ? `<s class="hl" style="left:${pct(proj)}%;width:${(pct(top) - pct(proj)).toFixed(1)}%"></s>` : '';
    const lab = proj != null && proj !== S.hp ? `${S.hp} → ${proj} / ${S.maxHp} PV` : `${S.hp} / ${S.maxHp} PV`;
    return `<span class="hprow">${shieldHTML(S.armor + (S.phase === 'play' && !replaying() ? p.armor : 0))}<span class="bar me"><i style="width:${pct(S.hp)}%"></i>${heal}${loss}<b>${lab}</b></span>${p.heal ? `<span class="heart" aria-label="Soin ${p.heal}">${HEART}<b>+${p.heal}</b></span>` : ''}</span>`;
  }
