// Tests des règles, sans navigateur : node --test (ou npm test).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAME } from '../src/jeu/index.js';
import { jouer } from './partie-au-hasard.js';

const REF = JSON.parse(readFileSync(new URL('./reference-v3.5.json', import.meta.url), 'utf8'));

test('les parties au hasard se jouent exactement comme en v3.5', () => {
  for (const [seed, e] of Object.entries(REF.normales)) assert.equal(jouer(GAME, +seed).empreinte, e, `seed ${seed}`);
});

test('toute l’expédition (PV gonflés) se joue exactement comme en v3.5', () => {
  for (const [seed, e] of Object.entries(REF.pvGonfles)) assert.equal(jouer(GAME, +seed, { pvGonfles: true }).empreinte, e, `seed ${seed}`);
});

test('une même seed donne la même partie', () => {
  assert.deepEqual(GAME.newGame(42), GAME.newGame(42));
  assert.notDeepEqual(GAME.newGame(42).draw, GAME.newGame(43).draw);
});

test('nouvelle partie : personnage, puis relique de départ; deck de 10 cartes', () => {
  const S = GAME.newGame(1);
  assert.equal(S.phase, 'hero');
  assert.equal(S.deck.length, 10);
  assert.ok(GAME.act(S, { t: 'end' }).error, 'on ne joue pas avant de choisir un personnage');
  assert.equal(GAME.act(S, { t: 'hero', k: 'brin' }).state.phase, 'relic');
});

test('le tutoriel est toujours le même petit combat, jamais sauvegardé', () => {
  const T = GAME.newTutorial();
  assert.deepEqual(T, GAME.newTutorial());
  assert.equal(T.tuto, true);
  assert.equal(T.enemies.length, 1);
  assert.equal(T.enemies[0].k, 'guepe');
});

test('une vieille sauvegarde (v3) est reprise au bon endroit du chemin', () => {
  const v3 = { ...GAME.newGame(5), v: 3, fight: 3 };
  const d = GAME.migrate(v3);
  assert.equal(d.v, 4);
  assert.equal(GAME.PATH.slice(0, d.node + 1).filter(x => x === 'F').length, 4);
});
