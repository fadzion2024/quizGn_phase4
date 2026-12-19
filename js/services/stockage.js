// =====================================
// services/stockage.js
// Rôle : garder le profil du joueur sur son téléphone (localStorage).
// Exporte : chargerProfil, enregistrerProfil, effacerProfil
// Si le stockage est bloqué (navigation privée…), le jeu fonctionne quand
// même : le profil vaut alors pour la visite en cours seulement.
// =====================================

import { profilVide } from "../moteur/profil.js";

const CLE = "quizgn.profil";

export function chargerProfil() {
    try {
        const brut = localStorage.getItem(CLE);
        return brut ? { ...profilVide(), ...JSON.parse(brut) } : profilVide();
    } catch {
        return profilVide();
    }
}

export function enregistrerProfil(profil) {
    try {
        localStorage.setItem(CLE, JSON.stringify(profil));
    } catch {
        // Stockage indisponible : on continue sans sauvegarde.
    }
}

export function effacerProfil() {
    try {
        localStorage.removeItem(CLE);
    } catch {
        // Rien à effacer.
    }
}
