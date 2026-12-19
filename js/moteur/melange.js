// =====================================
// moteur/melange.js
// Rôle : mélanger une liste de façon équitable (algorithme de Fisher-Yates).
// Exporte : melanger
// Ne touche jamais à la page (DOM).
// =====================================

/**
 * Renvoie une copie mélangée du tableau ; l'original n'est pas modifié.
 * @param {Array} tableau
 * @param {() => number} aleatoire  nombre entre 0 et 1 (Math.random par défaut,
 *                                   remplaçable dans les tests)
 */
export function melanger(tableau, aleatoire = Math.random) {
    const copie = [...tableau];
    for (let i = copie.length - 1; i > 0; i--) {
        const j = Math.floor(aleatoire() * (i + 1));
        [copie[i], copie[j]] = [copie[j], copie[i]];
    }
    return copie;
}
