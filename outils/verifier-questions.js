// =====================================
// outils/verifier-questions.js
// Rôle : contrôler les fichiers data/fr/*.json avant une mise en ligne.
// Utilisation (depuis le dossier du projet) :
//     node outils/verifier-questions.js              contrôle de base
//     node outils/verifier-questions.js --production exige aussi source et « validé par »
// Sortie : la liste des problèmes, et un code d'erreur s'il y en a.
// =====================================

import { readFileSync } from "node:fs";
import { CONFIG } from "../js/config.js";
import { verifierBanque, questionsJouables } from "../js/moteur/banque.js";

const production = process.argv.includes("--production");
let toutes = [];

for (const fichier of CONFIG.FICHIERS_QUESTIONS) {
    const chemin = `${CONFIG.DOSSIER_QUESTIONS}/${fichier}`;
    try {
        const questions = JSON.parse(readFileSync(chemin, "utf-8"));
        console.log(`${chemin} : ${questions.length} questions`);
        toutes = toutes.concat(questions);
    } catch (e) {
        console.error(`ERREUR ${chemin} : ${e.message}`);
        process.exitCode = 1;
    }
}

const messages = verifierBanque(toutes, { production });
const parStatut = {};
for (const q of toutes) parStatut[q.statut] = (parStatut[q.statut] || 0) + 1;

console.log(`\nTotal : ${toutes.length} questions`, parStatut);
console.log(`Jouables en mode test : ${questionsJouables(toutes, true).length}`);
console.log(`Jouables en production : ${questionsJouables(toutes, false).length}`);

if (messages.length) {
    console.error(`\n${messages.length} problème(s) :`);
    for (const m of messages) console.error(`  - ${m}`);
    process.exitCode = 1;
} else {
    console.log("\nAucun problème.");
}
