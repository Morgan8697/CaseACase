// Joue une partie entière avec des choix au hasard (hasard fixé par une seed) et résume tout ce qui s'est passé
// par une empreinte SHA-256 : chaque action, chaque état, chaque événement, et l'aperçu de la grille à chaque pas.
// Deux versions des règles qui donnent la même empreinte jouent exactement la même partie.
import { createHash } from 'node:crypto';

function hasard(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0; let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Actions possibles, mélangées : la première qui est acceptée par GAME.act est jouée.
function essais(G, S, r) {
  if (S.phase === 'hero') return Object.keys(G.HEROES).map(k => ({ t: 'hero', k }));
  if (S.phase === 'play') {
    const c = [];
    if (r() < 0.12) c.push({ t: 'unplace', cell: Math.floor(r() * 9) });
    if (r() < 0.15) c.push({ t: 'target', i: Math.floor(r() * 3) });
    if (r() < 0.8) for (const h of S.hand) for (let cell = 0; cell < 9; cell++) c.push({ t: 'place', id: h.id, cell });
    return [...c.sort(() => r() - 0.5), { t: 'end' }];
  }
  const c = [{ t: 'skip' }, { t: 'advance' }];
  for (let i = 0; i < 4; i++) c.push({ t: 'pick', i });
  for (let i = 0; i < 4; i++) for (let cell = 0; cell < 9; cell++) c.push({ t: 'relic', i, cell });
  for (let o = 0; o < 2; o++) c.push({ t: 'event', o });
  for (const d of S.deck) c.push({ t: 'prune', id: d.id });
  return c.sort(() => r() - 0.5);
}

// pvGonfles : 5000 PV, pour que le hasard traverse toute l'expédition (reliques, événements, élites, boss).
export function jouer(G, seed, { pvGonfles = false } = {}) {
  const r = hasard(seed * 7 + 1), h = createHash('sha256');
  let S = G.newGame(seed);
  if (pvGonfles) S.hp = S.maxHp = 5000;
  let actions = 0;
  while (actions < 4000 && S.phase !== 'won' && S.phase !== 'lost') {
    const a = essais(G, S, r).find(x => !G.act(S, x).error);
    if (!a) throw new Error(`Partie ${seed} bloquée en phase ${S.phase}`);
    const res = G.act(S, a); S = res.state; actions++;
    h.update(JSON.stringify([a, res, G.computeBoard(S), G.preview(S), G.incoming(S), G.links(S)]));
  }
  return { empreinte: h.digest('hex').slice(0, 16), fin: S.phase, combat: S.fight, actions };
}
