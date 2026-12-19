// =====================================
// moteur/profil.js
// Rôle : règles du profil du joueur (prénom, meilleur résultat, meilleur niveau).
// Exporte : profilVide, nettoyerPrenom, erreurPrenom, initiales,
//           mettreAJourRecords, rangNiveau
// Ne touche jamais à la page (DOM). Le profil sera enrichi au sprint 3.4
// (XP cumulé, badges, jokers).
// =====================================

import { CONFIG } from "../config.js";

export const PRENOM_MIN = 2;
export const PRENOM_MAX = 20;

export function profilVide() {
    return { prenom: "", meilleurScore: 0, meilleurNiveau: CONFIG.NIVEAUX[0].nom, parties: 0 };
}

/** Retire les espaces en trop. */
export function nettoyerPrenom(texte) {
    return String(texte ?? "").replace(/\s+/g, " ").trim();
}

/** Message d'erreur pour un prénom, ou "" s'il est correct. */
export function erreurPrenom(texte) {
    const p = nettoyerPrenom(texte);
    if (p.length < PRENOM_MIN) return "Écris au moins 2 lettres.";
    if (p.length > PRENOM_MAX) return "20 caractères au maximum.";
    if (!/\p{L}/u.test(p)) return "Ton prénom doit contenir des lettres.";
    return "";
}

/** Une ou deux lettres pour l'avatar. */
export function initiales(prenom) {
    const mots = nettoyerPrenom(prenom).split(/[\s-]+/).filter(Boolean);
    if (mots.length === 0) return "?";
    return mots.slice(0, 2).map((m) => m[0].toLocaleUpperCase("fr")).join("");
}

/** Position d'un niveau dans CONFIG.NIVEAUX (0 = Curieux). */
export function rangNiveau(nom) {
    const i = CONFIG.NIVEAUX.findIndex((n) => n.nom === nom);
    return i === -1 ? 0 : i;
}

/**
 * Renvoie un nouveau profil après une partie terminée.
 * @param {object} profil
 * @param {{score:number, niveau:string}} partie
 */
export function mettreAJourRecords(profil, partie) {
    return {
        ...profil,
        parties: (profil.parties || 0) + 1,
        meilleurScore: Math.max(profil.meilleurScore || 0, partie.score),
        meilleurNiveau: rangNiveau(partie.niveau) > rangNiveau(profil.meilleurNiveau)
            ? partie.niveau
            : profil.meilleurNiveau
    };
}
