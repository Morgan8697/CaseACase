// ===== Affichage : lit l'état, n'en calcule jamais les règles. Toute action passe par GAME.act. =====
// Ici : petits outils du DOM, icônes et personnages dessinés en SVG.
import { GAME } from '../jeu/index.js';
import { ui } from './etat.js';

export const $ = id => document.getElementById(id);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const K = '#1d1a16';
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const GLYPH = {
  lame: '<path d="M4 20l3-3M6.5 14l3.5 3.5M8.3 15.7L19 5V3h-2L6.3 13.7" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 3v2L8.3 15.7 6.3 13.7 17 3z"/>',
  garde: '<path d="M12 2.5l7.5 3v5.5c0 5-3.3 8.4-7.5 10.5-4.2-2.1-7.5-5.5-7.5-10.5V5.5z" stroke-width="2"/><path d="M12 6v12" stroke-width="1.6" fill="none"/>',
  feu: '<path d="M12 2.5c1.2 4 6.5 6 6.5 11.5a6.5 6.5 0 0 1-13 0c0-3.2 2-4.4 2-7.4 2 1 3.2 3.2 3.2 5.2 1.2-2.4 1.6-6 1.3-9.3z" stroke-width="2"/>',
  racine: '<path d="M12 21.5v-9" fill="none" stroke-width="2.2" stroke-linecap="round"/><path d="M12 12.5C12 8 9 5.5 4 5.5c0 4.6 3.2 7 8 7zM12 14.5c0-3.5 3-6 8-6 0 3.6-3.2 6-8 6z" stroke-width="2"/>',
  echo: '<circle cx="12" cy="12" r="9.5" stroke-width="2"/><path d="M12 12a2 2 0 1 1 2 2 4 4 0 1 1 4-4" fill="none" stroke-width="2" stroke-linecap="round"/>',
  malus: '<path d="M12 21.5V10" fill="none" stroke-width="2.2" stroke-linecap="round"/><path d="M12 14L5 8l3 7zM12 11l7-6-2 8zM12 18l-6-2 6-1zM12 17l6-3-2 4z" stroke-width="1.8" stroke-linejoin="round"/>',
};
export const glyph = (tag, cls = 'gl') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="${GAME.TAGS[tag].c}" stroke="${K}">${GLYPH[tag]}</svg>`;
// ---------- Icônes dessinées : reliques, case étoile, événements (remplacent les emoji) ----------
const ICS = `stroke="${K}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const RICON = {
  aiguise: `<path d="M5 21l15-13 7 4-15 13z" fill="#9aa3ad" ${ICS}/><path d="M9 20l11-9" stroke="#d9dee3" stroke-width="2.5" stroke-linecap="round"/><path d="M12 25l15-13" stroke="${K}" stroke-width="2"/><path d="M24 4l1 3M28 7l-3 1M21 5l1 2" stroke="#ffd66b" stroke-width="2" stroke-linecap="round"/>`,
  coquille: `<path d="M16 27L4 13c3-6 8-9 12-9s9 3 12 9z" fill="#ffb3a7" ${ICS}/><path d="M16 27L10 7M16 27V5M16 27l6-20M16 27L6 11M16 27l10-16" stroke="${K}" stroke-width="1.6" fill="none"/><path d="M12 27h8v3h-8z" fill="#ffd2c9" ${ICS}/>`,
  source: `<path d="M16 3c5 8 10 12 10 18a10 10 0 0 1-20 0c0-6 5-10 10-18z" fill="#4fb0ea" ${ICS}/><path d="M11 20c0 3 2 5 4 6" stroke="#c9ecff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  charbon: `<path d="M4 24l4-9 8-3 9 3 3 9-6 4H10z" fill="#3a3330" ${ICS}/><path d="M10 20l4-3 2 4 5-4M14 24l3-2" stroke="#ff8a2a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M16 11c-3-3-1-6 1-8 0 3 4 4 2 8" fill="#ffb238" ${ICS}/>`,
  ronce: `<path d="M5 27C8 16 14 10 26 6" stroke="#3c8a3a" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M5 27C8 16 14 10 26 6" stroke="${K}" stroke-width="1" fill="none"/><path d="M9 18l-4-1M13 13l-2-4M18 10l3 3M22 8l-1-4M11 21l3 2" stroke="${K}" stroke-width="2" stroke-linecap="round"/><circle cx="25" cy="16" r="3.5" fill="#d83a4a" ${ICS}/><circle cx="21" cy="21" r="3" fill="#d83a4a" ${ICS}/>`,
  terreau: `<path d="M3 27c2-7 7-10 13-10s11 3 13 10z" fill="#7a4e2c" ${ICS}/><circle cx="10" cy="24" r="1.3" fill="#c79563"/><circle cx="20" cy="22" r="1.3" fill="#c79563"/><circle cx="24" cy="25" r="1.1" fill="#c79563"/><path d="M16 17V9" stroke="${K}" stroke-width="2"/><path d="M16 12c-1-5-6-6-8-4 1 4 5 5 8 4zM16 10c1-5 6-6 8-4-1 4-5 5-8 4z" fill="#7cc94f" ${ICS}/>`,
  girouette: `<path d="M16 30V10" stroke="${K}" stroke-width="2.5"/><path d="M4 10h20" stroke="${K}" stroke-width="2"/><path d="M24 6l5 4-5 4z" fill="#e2412b" ${ICS}/><path d="M4 6l4 4-4 4h3l4-4-4-4z" fill="#e2412b" ${ICS}/><circle cx="16" cy="10" r="2.5" fill="#ffd66b" ${ICS}/><path d="M7 20h6M19 23h7M9 25h5" stroke="#7fb6ff" stroke-width="2" stroke-linecap="round"/>`,
  sablier: `<path d="M7 3h18M7 29h18" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/><path d="M9 4c0 7 6 9 6 12s-6 5-6 12h14c0-7-6-9-6-12s6-5 6-12z" fill="#fff4dc" ${ICS}/><path d="M12 9h8l-4 5zM11 27c1-4 4-5 5-6 1 1 4 2 5 6z" fill="#e8b54a"/><path d="M16 16v5" stroke="#e8b54a" stroke-width="1.5"/>`,
  lanterne: `<path d="M12 4h8M16 2v2" stroke="${K}" stroke-width="2"/><path d="M9 6h14v3H9zM9 25h14v3H9z" fill="#3a3330" ${ICS}/><ellipse cx="16" cy="17" rx="10" ry="8.5" fill="#e2412b" ${ICS}/><path d="M16 9c-4 3-4 13 0 16M16 9c4 3 4 13 0 16" stroke="${K}" stroke-width="1.4" fill="none"/><ellipse cx="16" cy="17" rx="3" ry="4" fill="#ffd66b"/>`,
  etoile: `<path d="M4 26l9-7M3 20l8-4M8 30l8-8" stroke="#ffd66b" stroke-width="2.5" stroke-linecap="round"/><path d="M21 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" fill="#ffc93c" ${ICS}/>`,
  graine: `<path d="M8 13c0-4 4-7 8-7s8 3 8 7z" fill="#8a5a3b" ${ICS}/><path d="M16 6V3" stroke="${K}" stroke-width="2"/><path d="M9 13c0 9 4 15 7 16 3-1 7-7 7-16z" fill="#ffc93c" ${ICS}/><path d="M12 16c0 5 2 8 3 9" stroke="#fff2b8" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  cloche: `<path d="M16 3v3" stroke="${K}" stroke-width="2"/><path d="M6 24c3-3 2-6 3-11 1-5 4-7 7-7s6 2 7 7c1 5 0 8 3 11z" fill="#ffc93c" ${ICS}/><path d="M11 12c0-3 2-4 3-4" stroke="#fff2b8" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M4 24h24" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/><circle cx="16" cy="27.5" r="2.5" fill="#8a5a3b" ${ICS}/><path d="M2 12q-1 4 1 7M30 12q1 4-1 7" stroke="#ffd66b" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  lievre: `<path d="M11 15C8 9 8 3 10.5 2.5S14 8 14 14M19 14c1-6 3-11 5.5-10.5S24 10 21 15.5" fill="#f2e6d5" ${ICS}/><ellipse cx="16" cy="21" rx="9" ry="8" fill="#f2e6d5" ${ICS}/><circle cx="12.5" cy="20" r="1.4" fill="${K}"/><circle cx="19.5" cy="20" r="1.4" fill="${K}"/><path d="M15 24h2l-1 1.2z" fill="#e88a9a" ${ICS}/><path d="M11.5 9c0 2 .5 4 1 5M22.3 8.5c-.5 2-1 4-1.6 5.5" stroke="#e88a9a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
  escargot: `<path d="M3 26h20c3 0 5-2 5-4l-3-1" fill="#c9e08a" ${ICS}/><circle cx="14" cy="16" r="9" fill="#e0a15a" ${ICS}/><path d="M14 16a2.5 2.5 0 1 1 3-2.4 5 5 0 1 1-6 5.4 7.5 7.5 0 0 1 10-7" fill="none" stroke="${K}" stroke-width="1.8" stroke-linecap="round"/><path d="M25 21l1-6M28 21l1-5" stroke="${K}" stroke-width="1.8" stroke-linecap="round"/><circle cx="26" cy="14.5" r="1.3" fill="${K}"/><circle cx="29.2" cy="15.3" r="1.3" fill="${K}"/>`,
  relais: `<path d="M4 25L20 9l4 4L8 29z" fill="#ffc93c" ${ICS}/><path d="M7 22l3 3M11 18l3 3M15 14l3 3" stroke="${K}" stroke-width="1.6"/><path d="M20 4h8v8M28 4l-6 6" fill="none" stroke="#e2412b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  neige: `<circle cx="16" cy="17" r="11" fill="#eef6ff" ${ICS}/><path d="M16 9v16M9 13l14 8M23 13L9 21" stroke="#7cb3e8" stroke-width="2" stroke-linecap="round"/><path d="M5 9c2-2 4-3 6-3M27 25c-1 2-3 3-5 4" stroke="${K}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
  tresse: `<path d="M12 3c-4 4 8 6 4 10s-8 6-4 10 8 6 4 6" fill="none" stroke="#e6b84a" stroke-width="5" stroke-linecap="round"/><path d="M20 3c4 4-8 6-4 10s8 6 4 10-8 6-4 6" fill="none" stroke="#c97a2a" stroke-width="5" stroke-linecap="round"/><path d="M12 3c-4 4 8 6 4 10s-8 6-4 10 8 6 4 6M20 3c4 4-8 6-4 10s8 6 4 10-8 6-4 6" fill="none" stroke="${K}" stroke-width="1.2" opacity=".6"/>`,
  coq: `<path d="M10 9c0-3 2-5 3-4 0-2 3-3 4-1 1-2 4-1 3 2" fill="#e2412b" ${ICS}/><path d="M8 28c0-6 1-11 4-15 2-3 7-3 9 0 2 3 1 6-1 8l6-2c1 4-2 9-8 9z" fill="#fff4dc" ${ICS}/><path d="M21 14l5 1.5-5 1.5" fill="#ffc93c" ${ICS}/><path d="M19 17c1 2 1 4-1 5" fill="#e2412b" ${ICS}/><circle cx="17" cy="13.5" r="1.3" fill="${K}"/>`,
  miroir: `<path d="M14 21l-6 9" stroke="#8a5a3b" stroke-width="4" stroke-linecap="round"/><path d="M14 21l-6 9" stroke="${K}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/><ellipse cx="19" cy="12" rx="9" ry="10" fill="#c9a24a" ${ICS}/><ellipse cx="19" cy="12" rx="6.5" ry="7.5" fill="#d8eefc" ${ICS}/><path d="M15 9c1-2 3-3 5-3M15.5 13l5-5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`,
  ritournelle: `<path d="M27 16a11 11 0 1 1-4-8.5" fill="none" stroke="#8b5bc4" stroke-width="3" stroke-linecap="round"/><path d="M24 3l-.5 5.5 5.5.5" fill="none" stroke="#8b5bc4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 22V11l7-2v11" fill="none" stroke="${K}" stroke-width="2"/><ellipse cx="12" cy="22" rx="2.8" ry="2.2" fill="${K}"/><ellipse cx="19" cy="20" rx="2.8" ry="2.2" fill="${K}"/>`,
};
export const STARICON = `<path d="M16 3l3.8 8 8.7 1.2-6.3 6 1.5 8.6L16 22.7l-7.7 4.1 1.5-8.6-6.3-6L12.2 11z" fill="#ffc93c" ${ICS}/><path d="M12 13l3-1" stroke="#fff2b8" stroke-width="2" stroke-linecap="round"/>`;
export const EVICON = {
  puits: `<path d="M6 12h20M8 12l8-8 8 8" fill="#c0503a" ${ICS}/><path d="M9 12v9M23 12v9" stroke="#8a5a3b" stroke-width="2.5"/><path d="M16 12v5" stroke="${K}" stroke-width="1.5"/><path d="M14 17h4v3h-4z" fill="#8a5a3b" ${ICS}/><path d="M5 21h22v8H5z" fill="#a9a29a" ${ICS}/><path d="M5 25h22M11 21v4M19 21v4M15 25v4M23 25v4" stroke="${K}" stroke-width="1.4"/>`,
  marchand: `<path d="M8 12c-3 5-4 12 0 16h16c4-4 3-11 0-16z" fill="#d8b87a" ${ICS}/><path d="M9 12c2-2 12-2 14 0l-2-4H11z" fill="#c49a58" ${ICS}/><path d="M11 9c1-3 9-3 10 0" stroke="#e2412b" stroke-width="2" fill="none"/><circle cx="16" cy="20" r="3.5" fill="#7cc94f" ${ICS}/><path d="M16 16.5c1-2 3-2 4-1" stroke="${K}" stroke-width="1.5" fill="none"/>`,
  cabane: `<path d="M4 15L16 5l12 10" fill="#c0503a" ${ICS}/><path d="M7 14v15h18V14" fill="#b98a52" ${ICS}/><path d="M7 19h18M7 24h18" stroke="${K}" stroke-width="1.2"/><path d="M13 29v-9h6v9" fill="#5e3a22" ${ICS}/><circle cx="17.5" cy="24.5" r="1" fill="#ffd66b"/>`,
  orage: `<path d="M8 17a6 6 0 0 1 2-11 8 8 0 0 1 14 2 5 5 0 0 1 1 9z" fill="#8f96a3" ${ICS}/><path d="M17 15l-5 8h5l-3 7 8-10h-5l3-5z" fill="#ffd23a" ${ICS}/><path d="M8 21l-2 4M25 21l-2 4" stroke="#7fb6ff" stroke-width="2" stroke-linecap="round"/>`,
  ruche: `<path d="M16 4c7 0 11 5 11 11 0 8-4 13-11 13S5 23 5 15C5 9 9 4 16 4z" fill="#f0b23a" ${ICS}/><path d="M6.5 10h19M5 16h22M6 22h20" stroke="${K}" stroke-width="1.6"/><path d="M13 28v-4a3 3 0 0 1 6 0v4" fill="#5e3a22" ${ICS}/><ellipse cx="26" cy="6" rx="3" ry="2" fill="#ffd66b" ${ICS}/><path d="M25 4l-1-2M27 4l1-2" stroke="${K}" stroke-width="1.4"/>`,
  feu: `<path d="M5 28l22-5M5 23l22 5" stroke="#8a5a3b" stroke-width="3.5" stroke-linecap="round"/><path d="M16 25c-6 0-8-5-5-10 1 2 2 3 3 3-1-5 2-10 6-13-1 5 5 8 4 14-1 4-4 6-8 6z" fill="#ff8a2a" ${ICS}/><path d="M16 24c-2 0-3-2-2-4 1 1 2 1 2 0 0-2 1-4 3-5 0 3 2 4 1 6 0 2-2 3-4 3z" fill="#ffd23a"/>`,
};
export const svgIcon = (body, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 32 32" aria-hidden="true">${body}</svg>`;
export const ricon = (k, cls) => svgIcon(RICON[k] || STARICON, cls);
const SHADOW = '<ellipse cx="60" cy="94" rx="42" ry="6" fill="#1d1a1633"/>';
export const SPRITE = {
  limace: `<svg viewBox="0 0 120 100" class="spr" aria-hidden="true">${SHADOW}
      <path d="M12 90c-4-22 14-34 36-36 24-3 42 6 56 18 8 7 6 18-4 18z" fill="#9b7fd4" stroke="${K}" stroke-width="3.5"/>
      <path d="M28 70c16-8 38-9 58-1" stroke="#cdb9f2" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M84 60l-8-30M94 66l4-32" stroke="${K}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="75" cy="27" r="9" fill="#fff" stroke="${K}" stroke-width="3"/><circle cx="98" cy="31" r="9" fill="#fff" stroke="${K}" stroke-width="3"/>
      <circle cx="77" cy="28" r="3.5" fill="${K}"/><circle cx="96" cy="32" r="3.5" fill="${K}"/>
      <path d="M92 80q7 5 12-1" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="20" cy="93" r="4" fill="#b8e27a" stroke="${K}" stroke-width="2"/><circle cx="8" cy="91" r="2.5" fill="#b8e27a" stroke="${K}" stroke-width="2"/></svg>`,
  corbeau: `<svg viewBox="0 0 120 100" class="spr" aria-hidden="true">${SHADOW}
      <path d="M48 86l-3 8M60 86l3 8" stroke="#f28a1a" stroke-width="4" stroke-linecap="round"/>
      <path d="M18 62c0-18 14-30 34-30 18 0 28 12 28 28 0 16-12 28-30 28-12 0-24-6-32-26z" fill="#2e2c3d" stroke="${K}" stroke-width="3.5"/>
      <path d="M8 56c10-6 22-6 30 4-4 12-16 16-30 12z" fill="#454158" stroke="${K}" stroke-width="3"/>
      <circle cx="80" cy="38" r="19" fill="#2e2c3d" stroke="${K}" stroke-width="3.5"/>
      <path d="M96 34l20 6-20 8z" fill="#f6b13a" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="84" cy="34" r="7" fill="#fff" stroke="${K}" stroke-width="2.5"/><circle cx="86" cy="35" r="3" fill="${K}"/>
      <path d="M76 25l14 5" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      <path d="M70 20c2-8 8-10 12-8" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="30" cy="80" r="9" fill="#f4d35e" stroke="${K}" stroke-width="3"/><path d="M27 80h6" stroke="${K}" stroke-width="2"/></svg>`,
  bolet: `<svg viewBox="0 0 120 100" class="spr" aria-hidden="true">${SHADOW}
      <path d="M40 52c-4 14-4 30 0 40h40c4-10 4-26 0-40z" fill="#f3e2c0" stroke="${K}" stroke-width="3.5"/>
      <path d="M48 66l10 4M72 66l-10 4" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="52" cy="72" r="3.5" fill="${K}"/><circle cx="68" cy="72" r="3.5" fill="${K}"/>
      <path d="M52 84q8-5 16 0" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M8 54C8 26 32 8 60 8s52 18 52 46c-16 6-34 8-52 8S24 60 8 54z" fill="#d8402f" stroke="${K}" stroke-width="3.5"/>
      <path d="M22 40c4-14 18-24 34-26" stroke="#f17a62" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="40" cy="34" r="7" fill="#fff4dc" stroke="${K}" stroke-width="2.5"/><circle cx="72" cy="24" r="6" fill="#fff4dc" stroke="${K}" stroke-width="2.5"/><circle cx="90" cy="44" r="8" fill="#fff4dc" stroke="${K}" stroke-width="2.5"/><circle cx="58" cy="48" r="4.5" fill="#fff4dc" stroke="${K}" stroke-width="2.5"/></svg>`,
  guepe: `<svg viewBox="0 0 120 100" class="spr" aria-hidden="true">${SHADOW}
      <path d="M52 30c-10-22-30-24-34-12-3 10 14 18 32 18zM60 28c2-22 22-28 28-18 5 9-10 18-26 22z" fill="#dff1ff" stroke="${K}" stroke-width="3"/>
      <path d="M22 64l-14 8 16 2z" fill="#2b2620" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="58" cy="62" rx="38" ry="24" fill="#f6c43a" stroke="${K}" stroke-width="3.5"/>
      <path d="M40 41c-6 12-6 30 0 42M58 38c-5 14-5 34 0 48" stroke="${K}" stroke-width="8" fill="none"/>
      <circle cx="88" cy="56" r="17" fill="#f6c43a" stroke="${K}" stroke-width="3.5"/>
      <path d="M80 47l9 5M100 47l-8 5" stroke="${K}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="86" cy="56" r="3.5" fill="${K}"/><circle cx="96" cy="56" r="3.5" fill="${K}"/>
      <path d="M86 66q5-4 10 0" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M92 40c2-8 8-12 14-10M84 40c-2-8 0-14 4-16" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M48 84l-4 8M66 84l4 8" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  rat: `<svg viewBox="0 0 120 100" class="spr" aria-hidden="true">${SHADOW}
      <path d="M96 84c14 2 20-8 16-18-3-7-10-6-10 0" stroke="#e7a3a0" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M96 84c14 2 20-8 16-18-3-7-10-6-10 0" stroke="${K}" stroke-width="1.5" fill="none"/>
      <path d="M22 88c-6-20 6-40 30-46 26-6 44 8 48 26 3 14-4 22-14 22z" fill="#8f8a84" stroke="${K}" stroke-width="3.5"/>
      <path d="M40 86c0-12 10-20 24-20s22 8 22 20" fill="#c9c3ba" stroke="${K}" stroke-width="3"/>
      <path d="M30 50L8 46c-4 0-6 4-3 7l22 12z" fill="#8f8a84" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="7" cy="50" r="4.5" fill="#e7a3a0" stroke="${K}" stroke-width="2.5"/>
      <path d="M4 44l-6-4M4 54l-6 2M9 42l-3-6" stroke="${K}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="40" cy="26" r="13" fill="#8f8a84" stroke="${K}" stroke-width="3.5"/><circle cx="40" cy="26" r="7" fill="#e7a3a0"/>
      <circle cx="66" cy="28" r="13" fill="#8f8a84" stroke="${K}" stroke-width="3.5"/><circle cx="66" cy="28" r="7" fill="#e7a3a0"/>
      <path d="M22 44l10 4" stroke="${K}" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="47" r="3" fill="#e2412b"/>
      <path d="M16 54l6 6 4-5" fill="#fff" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M58 44l-10 2" stroke="${K}" stroke-width="3" stroke-linecap="round"/>
      <path d="M60 64c6-6 16-6 20 2l-4 6c-4-4-10-4-14-1z" fill="#c7962f" stroke="${K}" stroke-width="2.5"/><circle cx="72" cy="66" r="2" fill="#fff4dc"/></svg>`,
  taupe: `<svg viewBox="0 0 120 100" class="spr" aria-hidden="true">${SHADOW}
      <path d="M6 94c6-16 22-22 54-22s48 6 54 22z" fill="#9a6a3f" stroke="${K}" stroke-width="3.5"/>
      <path d="M22 80c-2-34 14-58 38-58s40 24 38 58z" fill="#5e5566" stroke="${K}" stroke-width="3.5"/>
      <path d="M34 44c6-10 16-14 26-14" stroke="#857b8f" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M44 50l10 3M76 50l-10 3" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M48 58h4M68 58h4" stroke="${K}" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="60" cy="68" rx="9" ry="7" fill="#f29bb1" stroke="${K}" stroke-width="3"/>
      <path d="M52 78q8 5 16 0" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M18 80c-6-2-10 2-8 8l14 2zM102 80c6-2 10 2 8 8l-14 2z" fill="#f2c9a8" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M12 86l-4 4M16 88l-2 5M108 86l4 4M104 88l2 5" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="30" cy="90" r="3" fill="#6b4128"/><circle cx="92" cy="91" r="3.5" fill="#6b4128"/></svg>`,
  epouvantail: `<svg viewBox="0 0 120 100" class="spr" aria-hidden="true">${SHADOW}
      <path d="M60 50v44" stroke="#8a5a3b" stroke-width="7" stroke-linecap="round"/><path d="M60 50v44" stroke="${K}" stroke-width="2" fill="none"/>
      <path d="M10 56h100" stroke="#8a5a3b" stroke-width="7" stroke-linecap="round"/><path d="M10 56h100" stroke="${K}" stroke-width="2" fill="none"/>
      <path d="M30 50h60l6 30H24z" fill="#4f8fc2" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
      <rect x="66" y="62" width="12" height="10" fill="#e2412b" stroke="${K}" stroke-width="2.5"/>
      <path d="M8 52l-6-6M8 58l-7 2M112 52l6-6M112 58l7 2" stroke="#e8c25a" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="60" cy="34" r="17" fill="#e7cf98" stroke="${K}" stroke-width="3.5"/>
      <path d="M50 28l6 5M56 28l-6 5M64 28l6 5M70 28l-6 5" stroke="${K}" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M48 42q12 6 24 0" stroke="${K}" stroke-width="3" fill="none"/><path d="M52 41v5M60 43v5M68 41v5" stroke="${K}" stroke-width="2"/>
      <path d="M30 20h60l-8 2c0-10-8-18-22-18S38 12 38 22z" fill="#c98a3a" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M40 16h40" stroke="#e2412b" stroke-width="4"/></svg>`,
};
const HERO = `<svg viewBox="0 0 120 110" class="spr hero-spr" aria-hidden="true"><ellipse cx="58" cy="104" rx="36" ry="5" fill="#1d1a1633"/>
    <path d="M58 30c-6-12-2-24 10-28 4 12-2 22-10 28z" fill="#7cc94f" stroke="${K}" stroke-width="3"/>
    <path d="M58 30c-2-10-12-16-22-12 4 10 12 14 22 12z" fill="#5aa83a" stroke="${K}" stroke-width="3"/>
    <circle cx="58" cy="66" r="34" fill="#6cbf4f" stroke="${K}" stroke-width="3.5"/>
    <path d="M36 52c6-12 20-18 34-14" stroke="#a6e07c" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="48" cy="64" r="6" fill="#fff" stroke="${K}" stroke-width="2.5"/><circle cx="68" cy="64" r="6" fill="#fff" stroke="${K}" stroke-width="2.5"/>
    <circle cx="49" cy="65" r="2.6" fill="${K}"/><circle cx="69" cy="65" r="2.6" fill="${K}"/>
    <path d="M50 78q8 6 16 0" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M94 34l-6 46" stroke="#b3763f" stroke-width="7" stroke-linecap="round"/><path d="M94 34l-6 46" stroke="${K}" stroke-width="2" fill="none"/>
    <path d="M82 76h14" stroke="${K}" stroke-width="5" stroke-linecap="round"/>
    <path d="M14 60l18-4v20c0 8-6 14-14 16-6-4-8-10-8-16z" fill="#2f7fd1" stroke="${K}" stroke-width="3"/></svg>`;
export const HEROSPR = {
  brin: HERO,
  pique: `<svg viewBox="0 0 120 110" class="spr hero-spr" aria-hidden="true"><ellipse cx="60" cy="104" rx="38" ry="5" fill="#1d1a1633"/>
      <path d="M22 86L12 70l14-2-8-16 16 2-2-18 16 8 4-18 12 14 10-16 4 18 16-8-2 18 16-2-8 16 14 2-10 16z" fill="#7a4a24" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="62" cy="74" rx="34" ry="24" fill="#9a6232" stroke="${K}" stroke-width="3.5"/>
      <path d="M58 60c-10 0-22 8-24 20 6 10 20 14 32 10 8-4 12-12 10-20-2-6-10-10-18-10z" fill="#f3d3a2" stroke="${K}" stroke-width="3"/>
      <circle cx="34" cy="80" r="5" fill="${K}"/>
      <circle cx="52" cy="72" r="5" fill="#fff" stroke="${K}" stroke-width="2.5"/><circle cx="68" cy="72" r="5" fill="#fff" stroke="${K}" stroke-width="2.5"/>
      <circle cx="51" cy="73" r="2.4" fill="${K}"/><circle cx="67" cy="73" r="2.4" fill="${K}"/>
      <path d="M50 84q6 4 12 0" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="44" cy="80" r="3" fill="#f59a9a" opacity=".8"/><circle cx="72" cy="80" r="3" fill="#f59a9a" opacity=".8"/>
      <path d="M90 92l14-30" stroke="#b3763f" stroke-width="6" stroke-linecap="round"/><path d="M100 56l10 4-6 8z" fill="#cfd6dc" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
  lucie: `<svg viewBox="0 0 120 110" class="spr hero-spr" aria-hidden="true"><ellipse cx="60" cy="104" rx="30" ry="5" fill="#1d1a1633"/>
      <circle cx="60" cy="80" r="30" fill="#ffe46b" opacity=".35"/>
      <path d="M58 50C40 24 16 28 18 44c2 12 22 16 38 10z" fill="#dff3ff" stroke="${K}" stroke-width="3" opacity=".95"/>
      <path d="M64 50C82 24 106 28 104 44c-2 12-22 16-38 10z" fill="#dff3ff" stroke="${K}" stroke-width="3" opacity=".95"/>
      <ellipse cx="60" cy="80" rx="16" ry="20" fill="#ffd23a" stroke="${K}" stroke-width="3.5"/>
      <path d="M46 76h28M46 86h28" stroke="#f2a51a" stroke-width="3"/>
      <circle cx="60" cy="48" r="18" fill="#3b3a5c" stroke="${K}" stroke-width="3.5"/>
      <path d="M52 32c-4-10-10-14-16-14M68 32c4-10 10-14 16-14" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="36" cy="18" r="4" fill="#ffd23a" stroke="${K}" stroke-width="2"/><circle cx="84" cy="18" r="4" fill="#ffd23a" stroke="${K}" stroke-width="2"/>
      <circle cx="53" cy="48" r="5" fill="#fff" stroke="${K}" stroke-width="2.5"/><circle cx="67" cy="48" r="5" fill="#fff" stroke="${K}" stroke-width="2.5"/>
      <circle cx="54" cy="49" r="2.4" fill="${K}"/><circle cx="68" cy="49" r="2.4" fill="${K}"/>
      <path d="M54 58q6 4 12 0" stroke="#fff4dc" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`,
  tic: `<svg viewBox="0 0 120 110" class="spr hero-spr" aria-hidden="true"><ellipse cx="58" cy="104" rx="38" ry="5" fill="#1d1a1633"/>
      <path d="M44 34C34 14 20 6 8 8M54 30C52 12 46 2 36 0" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M70 84l22 6 8 12M40 86l-12 16" stroke="${K}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M64 70l30-16 14 40" stroke="#3f9d4a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M64 70l30-16 14 40" stroke="${K}" stroke-width="2" fill="none" stroke-linejoin="round"/>
      <ellipse cx="62" cy="74" rx="30" ry="18" fill="#5aa83a" stroke="${K}" stroke-width="3.5"/>
      <path d="M40 66c14-6 32-6 46 4" stroke="#3f7d2a" stroke-width="3" fill="none"/>
      <circle cx="40" cy="50" r="18" fill="#7cc94f" stroke="${K}" stroke-width="3.5"/>
      <circle cx="34" cy="48" r="5.5" fill="#fff" stroke="${K}" stroke-width="2.5"/><circle cx="48" cy="48" r="5.5" fill="#fff" stroke="${K}" stroke-width="2.5"/>
      <circle cx="35" cy="49" r="2.4" fill="${K}"/><circle cx="49" cy="49" r="2.4" fill="${K}"/>
      <path d="M36 60q5 4 10 0" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M8 74l22-10" stroke="#8a5a1b" stroke-width="3" stroke-linecap="round"/><path d="M14 64c-6 6-4 16 4 16s8-8 4-12z" fill="#c9792e" stroke="${K}" stroke-width="2.5"/></svg>`,
};
export const heroNow = () => GAME.heroOf(ui.S);
export const heroSpr = () => HEROSPR[ui.S.hero] || HERO;
