// Sauvegarde automatique et reprise de la partie, puis démarrage (start).
import { GAME } from '../jeu/index.js';
import { cine } from './cinematiques.js';
import { $ } from './dessins.js';
import { render } from './ecran.js';
import { ui } from './etat.js';
import { loadTrace } from './trace.js';
import { tutoVu } from './tutoriel.js';

export function seed() { try { return crypto.getRandomValues(new Uint32Array(1))[0]; } catch { return Date.now() >>> 0; } }
// Sauvegarde de la partie en cours : sur cet appareil (localStorage) et, si la page y a accès, dans ton espace privé de la page.
const SKEY = 'cac-v2-save';
let savedAt = 0, dbDoc = null, dbBusy = false, dbDirty = false;
const valid = d => {
  if (d && d.v === 2 && Array.isArray(d.board) && Array.isArray(d.deck)) { d.v = 3; d.relics = Array(9).fill(null); d.relicOffer = null; }
  if (d && d.v === 3) GAME.migrate(d);
  return d && d.v === 4 && Array.isArray(d.board) && Array.isArray(d.deck) && Array.isArray(d.relics) ? d : null;
};
export function persist() {
  if (ui.S && ui.S.tuto) return; // le tutoriel ne remplace jamais la vraie partie
  savedAt = Date.now();
  try { localStorage.setItem(SKEY, JSON.stringify({ at: savedAt, s: ui.S })); } catch {}
  dbDirty = true; flushDb();
}
async function flushDb() {
  if (!dbDoc || dbBusy || !dbDirty || (ui.S && ui.S.tuto)) return;
  dbBusy = true; dbDirty = false;
  try { await dbDoc.set({ at: savedAt, s: JSON.stringify(ui.S) }); } catch { /* la sauvegarde locale suffit */ }
  dbBusy = false; if (dbDirty) setTimeout(flushDb, 400);
}
export function loadLocal() { try { const d = JSON.parse(localStorage.getItem(SKEY) || 'null'); const st = d && valid(d.s); return st ? { at: d.at || 0, s: st } : null; } catch { return null; } }
export function resume(st, at, how) {
  ui.S = st; savedAt = at; ui.fresh = false; ui.TRACE = loadTrace();
  ui.sel = null; ui.rsel = null; ui.prune = false; ui.psel = null; ui.rlsel = null; ui.plsel = null; ui.view = null; render();
  $('hint').textContent = `Partie reprise ${how} : combat ${ui.S.fight + 1}, tour ${ui.S.turn}.`;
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
    if (st && d.at > savedAt && ui.fresh) resume(st, d.at, 'depuis ta sauvegarde');
    dbDoc = doc;
    if (!ui.fresh) { dbDirty = true; flushDb(); }
  } catch { /* pas de sauvegarde en ligne : seule la sauvegarde locale compte */ }
}
export const start = d => {
  const hot = valid(d), local = hot ? null : loadLocal();
  if (hot) { ui.S = hot; ui.TRACE = Array.isArray(ui.S._trace) ? ui.S._trace : loadTrace(); delete ui.S._trace; render(); persist(); }
  else if (local) resume(local.s, local.at, 'là où tu l’avais laissée');
  else if (!tutoVu()) { ui.S = GAME.newTutorial(); ui.fresh = true; ui.TRACE = []; render(); } // toute première visite : le tutoriel d'abord
  else { ui.S = GAME.newGame(seed()); ui.fresh = true; ui.TRACE = []; render(); cine('intro'); }
  connectDb();
};
