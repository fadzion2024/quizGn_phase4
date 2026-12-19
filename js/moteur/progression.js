// =====================================
// moteur/progression.js
// Rôle : calculer le niveau du joueur et l'avancement dans la partie.
// Exporte : niveauPourScore, pourcentageAvancement
// Ne touche jamais à la page (DOM).
// =====================================

import { CONFIG } from "../config.js";

/** Renvoie le nom du niveau atteint pour un score donné. */
export function niveauPourScore(score, niveaux = CONFIG.NIVEAUX) {
    let niveau = niveaux[0].nom;
    for (const n of niveaux) {
        if (score >= n.seuil) niveau = n.nom;
    }
    return niveau;
}

/** Pourcentage d'avancement (question affichée incluse), arrondi. */
export function pourcentageAvancement(index, total) {
    if (total === 0) return 0;
    return Math.round(((index + 1) / total) * 100);
}
