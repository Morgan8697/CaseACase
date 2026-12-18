// ===== Règles du jeu : aucun accès au DOM. =====
// L'état d'une partie est du JSON simple, et le hasard vit dans l'état (S.rng) : la même seed rejoue la même partie.
// Ce fichier rassemble l'API publique (GAME) utilisée par l'affichage et par les tests.
import { CARDS, MIN_DECK, POOL, RARITY, TAGS } from './cartes.js';
import { ENEMIES, EVENTS, FIGHTS, PATH } from './ennemis-et-chemin.js';
import { act, migrate } from './expedition.js';
import { CENTER, computeBoard, CORNERS, costAt, incoming, intent, links, nbrs, order, preview, relicAt } from './grille.js';
import { newGame, newTutorial } from './partie.js';
import { CELLN, COMBOS, HEROES, heroOf, RELICS } from './reliques-et-personnages.js';

export const GAME = { PATH, EVENTS, migrate, newTutorial, CENTER, CORNERS, TAGS, RARITY, CARDS, ENEMIES, FIGHTS, COMBOS, POOL, MIN_DECK, RELICS, HEROES, heroOf, CELLN, costAt, relicAt, order, newGame, act, computeBoard, links, preview, intent, incoming, nbrs };
