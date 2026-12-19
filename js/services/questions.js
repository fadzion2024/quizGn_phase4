// =====================================
// services/questions.js
// Rôle : charger la banque de questions depuis les fichiers JSON (data/fr/).
// Exporte : chargerBanque
// Les fichiers sont produits à partir du classeur Excel par
// outils/convertir-banque.py, puis contrôlés par outils/verifier-questions.js.
// =====================================

import { CONFIG } from "../config.js";

/**
 * Charge les questions de tous les niveaux.
 * @param {typeof fetch} charger  remplaçable dans les tests
 * @returns {Promise<object[]>}
 */
export async function chargerBanque(charger = fetch) {
    const lots = await Promise.all(
        CONFIG.FICHIERS_QUESTIONS.map(async (fichier) => {
            const reponse = await charger(`${CONFIG.DOSSIER_QUESTIONS}/${fichier}`);
            if (!reponse.ok) {
                throw new Error(`Fichier de questions introuvable : ${fichier}`);
            }
            return reponse.json();
        })
    );
    return lots.flat();
}
