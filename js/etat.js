// =====================================
// etat.js
// Rôle : l'état unique de la partie. C'est le seul endroit où vivent
// les données du jeu (questions, score, cauris, niveau…).
// Exporte : creerEtat
// Aucun autre fichier ne déclare de variable de jeu.
// =====================================

/**
 * Crée un état de partie vide.
 * Phases possibles :
 *   "accueil"     écran d'accueil
 *   "question"    le joueur choisit puis valide
 *   "correction"  la réponse est corrigée, on attend « Question suivante »
 *   "fin"         partie terminée (victoire ou défaite)
 */
export function creerEtat() {
    return {
        phase: "accueil",
        questions: [],        // questions de la partie, déjà mélangées
        index: 0,             // position de la question affichée
        reponseChoisie: null, // index d'origine de la réponse choisie
        score: 0,
        cauris: 0,
        niveau: "",
        victoire: null        // true, false, ou null tant que la partie continue
    };
}
