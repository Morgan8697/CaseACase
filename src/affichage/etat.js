// ===== État partagé de l'interface. =====
// Un module ES ne peut pas réassigner une variable importée : tout ce que plusieurs modules lisent ET modifient vit donc ici.
// ui.S est la partie en cours (l'état du jeu, celui qu'on sauvegarde). Le reste ne sert qu'à l'écran :
// sélections, fenêtre ouverte, animation en cours, trace de débogage.
export const ui = {
  S: null,
  sel: null,
  busy: false,
  view: null,
  rsel: null,
  prune: false,
  psel: null,
  rlsel: null,
  plsel: null,
  hsel: null,
  skip: false,
  skipWake: null,
  real: null,
  TRACE: [],
  fresh: false,
};
