// ===== Point d'entrée de la page, chargé par index.html (type="module"). =====
// En important les modules, le navigateur les évalue tous (son.js branche ici son déblocage audio).
// Puis, dans cet ordre : les écouteurs du jeu, le guide, la reprise de la partie (ou une nouvelle partie).
import { brancherEvenements } from './affichage/actions.js';
import { ui } from './affichage/etat.js';
import { remplirGuide } from './affichage/guide.js';
import { start } from './affichage/sauvegarde.js';

brancherEvenements();
remplirGuide();
// Quand la page tourne dans claude.ai, celle-ci peut garder la partie entre deux rechargements; ailleurs, ces deux lignes ne font rien de plus que start({}).
window.claude?.hot?.snapshot?.(() => ({ ...(ui.busy && ui.real ? ui.real : ui.S), _trace: ui.TRACE }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
