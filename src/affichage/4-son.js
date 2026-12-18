  // ===== Son : effets et musique fabriqués dans la page (Web Audio), sans aucun fichier.
  // Purement côté interface : rien n'entre dans la sauvegarde de la partie. Le choix « son coupé » est gardé à part.
  const SND = (() => {
    const AC = window.AudioContext || window.webkitAudioContext;
    let on = true; try { on = localStorage.getItem('cac-v2-sound') !== 'off'; } catch { /* pas de stockage : son actif */ }
    let ctx = null, master, music, sfxBus, noiseBuf, timer = null, mood = 'calm', want = 'calm', step = 0, pass = 0, next = 0;
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    function init() {
      if (ctx || !AC) return !!ctx;
      try { ctx = new AC(); } catch { ctx = null; return false; }
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ctx.destination);
      master = ctx.createGain(); master.gain.value = on ? 0.55 : 0; master.connect(comp);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; lp.connect(master);
      music = ctx.createGain(); music.gain.value = 0.26; music.connect(lp);
      sfxBus = ctx.createGain(); sfxBus.gain.value = 0.7; sfxBus.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (on) ctx.resume(); });
      return true;
    }
    function tone(t, m, dur, type, vol, dest, o = {}) {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = type; osc.frequency.setValueAtTime(o.f || hz(m), t);
      if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
      const a = o.a || 0.005;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a);
      g.gain.setValueAtTime(vol, t + Math.max(a, dur * (o.hold ?? 0.6))); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(dest); osc.start(t); osc.stop(t + dur + 0.02);
    }
    function noise(t, dur, vol, dest, type = 'highpass', f = 6000, q = 0.7) {
      const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noiseBuf; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(fl); fl.connect(g); g.connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
    }
    const kick = (t, v = 0.9) => tone(t, 0, 0.22, 'sine', v, music, { f: 150, to: 42, hold: 0.1 });
    const snare = (t, v = 0.45) => { noise(t, 0.16, v, music, 'bandpass', 1900, 0.8); tone(t, 0, 0.08, 'triangle', v * 0.6, music, { f: 220, to: 140, hold: 0.1 }); };
    const hat = (t, v = 0.18) => noise(t, 0.05, v, music, 'highpass', 7500);

    // ---- Les deux thèmes. Pas = doubles croches; une mesure = 16 pas. Mélodie : [pas, note MIDI, durée en pas]. ----
    const bar = (b, notes) => notes.map(([s, m, l]) => [b * 16 + s, m, l]);
    const THEMES = {
      main: {
        bpm: 116, bars: 8,
        chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]],
        lead: [
          ...bar(0, [[0, 76, 2], [2, 81, 2], [4, 79, 2], [6, 76, 2], [8, 74, 2], [10, 76, 4]]),
          ...bar(1, [[0, 72, 2], [2, 74, 2], [4, 76, 4], [8, 72, 2], [10, 69, 6]]),
          ...bar(2, [[0, 76, 2], [2, 79, 2], [4, 84, 2], [6, 83, 2], [8, 79, 4], [12, 76, 4]]),
          ...bar(3, [[0, 74, 2], [2, 76, 2], [4, 74, 2], [6, 71, 2], [8, 67, 8]]),
          ...bar(4, [[0, 76, 2], [2, 81, 2], [4, 79, 2], [6, 76, 2], [8, 74, 2], [10, 76, 4]]),
          ...bar(5, [[0, 72, 2], [2, 74, 2], [4, 76, 2], [6, 77, 2], [8, 76, 2], [10, 72, 2], [12, 69, 4]]),
          ...bar(6, [[0, 71, 2], [2, 74, 2], [4, 79, 4], [8, 77, 2], [10, 74, 2], [12, 71, 4]]),
          ...bar(7, [[0, 68, 4], [4, 71, 4], [8, 76, 8]]),
        ],
        kick: [0, 8, 11], snare: [4, 12],
      },
      boss: {
        bpm: 138, bars: 4,
        chords: [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]],
        lead: [
          ...bar(0, [[0, 74, 2], [2, 77, 2], [4, 81, 2], [6, 77, 2], [8, 74, 2], [10, 73, 2], [12, 74, 4]]),
          ...bar(1, [[0, 74, 2], [2, 77, 2], [4, 82, 4], [8, 81, 2], [10, 77, 2], [12, 74, 4]]),
          ...bar(2, [[0, 79, 2], [2, 77, 2], [4, 74, 2], [6, 70, 2], [8, 74, 4], [12, 79, 4]]),
          ...bar(3, [[0, 76, 2], [2, 73, 2], [4, 76, 2], [6, 81, 2], [8, 79, 2], [10, 76, 2], [12, 73, 4]]),
        ],
        kick: [0, 4, 8, 12], snare: [4, 12],
      },
    };
    THEMES.calm = THEMES.main;
    function playStep(s, t) {
      const th = THEMES[mood], sp = 60 / th.bpm / 4, b = Math.floor(s / 16), i = s % 16, ch = th.chords[b];
      const calm = mood === 'calm', boss = mood === 'boss';
      // basse : croches, fondamentale et octave
      if (i % 2 === 0) tone(t, ch[0] - 12 + (i % 8 === 4 ? 12 : 0), sp * 1.8, 'triangle', calm ? 0.42 : 0.55, music);
      // arpège qui donne l'élan
      if (!calm || i % 2 === 0) tone(t, ch[[0, 1, 2, 1][i % 4]] + 12 + (boss && i >= 8 ? 12 : 0), sp * 0.9, 'square', calm ? 0.045 : 0.06, music);
      // batterie (pas pendant les écrans calmes)
      if (!calm) {
        if (th.kick.includes(i)) kick(t);
        if (th.snare.includes(i)) snare(t);
        if (i % 2 === 1 || boss) hat(t, i % 4 === 2 ? 0.22 : 0.12);
      } else if (i === 0) kick(t, 0.4);
      // mélodie : absente au premier tour pour laisser monter, puis un tour sur trois pour respirer
      const leadOn = pass > 0 && (boss || pass % 3 !== 0);
      if (leadOn) for (const [ls, m, l] of th.lead) if (ls === s) {
        tone(t, m, sp * l * 0.95, 'square', calm ? 0.07 : 0.11, music, { hold: 0.7 });
        if (!calm) tone(t, m + 12, sp * l * 0.9, 'triangle', 0.035, music);
      }
    }
    function tick() {
      while (next < ctx.currentTime + 0.15) {
        if (want !== mood && (THEMES[want] === THEMES[mood] || step % 16 === 0)) { if (THEMES[want] !== THEMES[mood]) { step = 0; pass = 0; } mood = want; }
        if (mood === 'none') { next = ctx.currentTime + 0.1; return; }
        const th = THEMES[mood], len = th.bars * 16;
        playStep(step, next);
        next += 60 / th.bpm / 4; step++;
        if (step >= len) { step = 0; pass++; }
      }
    }
    function startLoop() { if (!ctx || timer || !on) return; next = ctx.currentTime + 0.08; timer = setInterval(tick, 25); }
    function stopLoop() { clearInterval(timer); timer = null; }

    // ---- Effets ----
    let chain = 0;
    const FX = {
      tap: t => tone(t, 0, 0.05, 'square', 0.12, sfxBus, { f: 900, to: 1300 }),
      place: t => { tone(t, 0, 0.12, 'sine', 0.5, sfxBus, { f: 260, to: 120, hold: 0.1 }); noise(t, 0.06, 0.25, sfxBus, 'lowpass', 1800); },
      unplace: t => tone(t, 0, 0.1, 'triangle', 0.3, sfxBus, { f: 180, to: 320 }),
      coin: t => { tone(t, 88, 0.08, 'square', 0.18, sfxBus); tone(t + 0.07, 95, 0.3, 'square', 0.18, sfxBus, { hold: 0.2 }); },
      chime: t => [76, 81, 88].forEach((m, k) => tone(t + k * 0.07, m, 0.5, 'triangle', 0.3, sfxBus, { hold: 0.1 })),
      whoosh: t => { noise(t, 0.35, 0.35, sfxBus, 'bandpass', 900, 1.2); },
      error: t => { tone(t, 0, 0.12, 'square', 0.15, sfxBus, { f: 160 }); tone(t + 0.13, 0, 0.16, 'square', 0.15, sfxBus, { f: 120 }); },
      // chaque case qui s'active joue la note suivante : la grille devient une petite mélodie
      cell: t => { const sc = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93]; tone(t, sc[Math.min(chain++, sc.length - 1)], 0.22, 'triangle', 0.32, sfxBus, { hold: 0.2 }); },
      hit: (t, v = 6) => { const big = v >= 15; noise(t, big ? 0.28 : 0.16, big ? 0.6 : 0.42, sfxBus, 'lowpass', big ? 2600 : 3800); tone(t, 0, big ? 0.3 : 0.18, 'sine', big ? 0.8 : 0.55, sfxBus, { f: big ? 180 : 240, to: 50, hold: 0.1 }); },
      burn: t => { for (let k = 0; k < 5; k++) noise(t + k * 0.04, 0.05, 0.18, sfxBus, 'bandpass', 2500 + k * 600, 3); },
      tick: t => { noise(t, 0.25, 0.3, sfxBus, 'bandpass', 1400, 2); tone(t, 0, 0.2, 'sawtooth', 0.08, sfxBus, { f: 300, to: 160 }); },
      die: t => [72, 67, 63, 55].forEach((m, k) => tone(t + k * 0.09, m, 0.14, 'square', 0.16, sfxBus)),
      armor: t => { tone(t, 0, 0.35, 'triangle', 0.3, sfxBus, { f: 1250, hold: 0.05 }); tone(t, 0, 0.3, 'sine', 0.2, sfxBus, { f: 1870, hold: 0.05 }); },
      heal: t => [79, 84, 88, 91].forEach((m, k) => tone(t + k * 0.05, m, 0.25, 'sine', 0.22, sfxBus, { hold: 0.2 })),
      phit: (t, v = 6) => { noise(t, 0.2, 0.5, sfxBus, 'lowpass', 1500); tone(t, 0, 0.25, 'sine', v >= 12 ? 0.9 : 0.6, sfxBus, { f: 120, to: 40, hold: 0.1 }); },
      blocked: t => tone(t, 0, 0.18, 'square', 0.14, sfxBus, { f: 700, to: 500 }),
      lunge: t => noise(t, 0.12, 0.2, sfxBus, 'bandpass', 600, 1),
      growl: t => { tone(t, 0, 0.45, 'sawtooth', 0.2, sfxBus, { f: 90, to: 70, hold: 0.7 }); tone(t, 0, 0.45, 'sawtooth', 0.14, sfxBus, { f: 93, to: 72, hold: 0.7 }); },
      debuff: t => tone(t, 0, 0.3, 'sawtooth', 0.14, sfxBus, { f: 420, to: 140 }),
      turn: t => { tone(t, 57, 0.3, 'triangle', 0.3, sfxBus); tone(t + 0.12, 52, 0.4, 'triangle', 0.3, sfxBus); },
      fight: t => { for (let k = 0; k < 6; k++) tone(t + k * 0.05, 0, 0.1, 'sine', 0.3 + k * 0.08, sfxBus, { f: 140, to: 70, hold: 0.1 }); noise(t + 0.3, 0.9, 0.35, sfxBus, 'highpass', 4500); },
      gong: t => { tone(t, 0, 2.2, 'sine', 0.6, sfxBus, { f: 98, to: 92, hold: 0.05, a: 0.01 }); tone(t, 0, 1.6, 'triangle', 0.25, sfxBus, { f: 147, hold: 0.05 }); noise(t, 1.2, 0.3, sfxBus, 'bandpass', 500, 0.6); },
      thunder: t => { noise(t, 1.6, 0.8, sfxBus, 'lowpass', 400, 0.5); noise(t, 0.3, 0.5, sfxBus, 'highpass', 2000); },
      win: t => [[72, 0], [76, 0.15], [79, 0.3], [84, 0.45], [79, 0.7], [84, 0.85]].forEach(([m, d], k) => { tone(t + d, m, k === 5 ? 1.2 : 0.3, 'square', 0.16, sfxBus, { hold: 0.7 }); tone(t + d, m - 24, k === 5 ? 1.2 : 0.3, 'triangle', 0.3, sfxBus); }),
      lose: t => [[69, 0], [68, 0.35], [67, 0.7], [64, 1.05]].forEach(([m, d], k) => tone(t + d, m, k === 3 ? 1.3 : 0.4, 'triangle', 0.3, sfxBus, { hold: 0.6 })),
    };
    return {
      get on() { return on; },
      unlock() { if (!on) return; if (!init()) return; if (ctx.state !== 'running') ctx.resume(); startLoop(); },
      sfx(k, v) { if (!on || !ctx || !FX[k] || ctx.state !== 'running') return; try { FX[k](ctx.currentTime + 0.005, v); } catch { /* un son raté ne doit jamais bloquer le jeu */ } },
      resetChain() { chain = 0; },
      mood(m) { want = m; },
      toggle() {
        on = !on; try { localStorage.setItem('cac-v2-sound', on ? 'on' : 'off'); } catch { /* ignoré */ }
        if (on) { if (init()) { ctx.resume(); master.gain.setTargetAtTime(0.55, ctx.currentTime, 0.05); startLoop(); } }
        else if (ctx) { master.gain.setTargetAtTime(0, ctx.currentTime, 0.03); stopLoop(); }
        return on;
      },
    };
  })();
  const sndIcon = () => `<svg viewBox="0 0 24 24" class="snic" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>${SND.on ? '<path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<path d="M15 9l6 6M21 9l-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'}</svg>`;
  const sndBtn = () => { const b = $('snd'); if (!b) return; b.innerHTML = sndIcon(); b.setAttribute('aria-label', SND.on ? 'Couper le son' : 'Remettre le son'); b.classList.toggle('off', !SND.on); };
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(n => document.addEventListener(n, () => SND.unlock(), { passive: true }));

