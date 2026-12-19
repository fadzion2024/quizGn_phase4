// =====================================
// moteur/banque.js
// Rôle : vérifier les questions de la banque et choisir celles d'une partie.
// Exporte : STATUTS, verifierQuestion, verifierBanque, questionsJouables,
//           selectionnerQuestions
// Ne touche jamais à la page (DOM). Utilisé aussi par outils/verifier-questions.js.
// =====================================

import { melanger } from "./melange.js";

export const STATUTS = Object.freeze(["a-valider", "validee", "a-corriger", "rejetee"]);

const CHAMPS_TEXTE = ["id", "niveau", "domaine", "theme", "question", "commentaire"];

/**
 * Renvoie la liste des problèmes d'une question (vide si tout va bien).
 * @param {object} q
 * @param {{production?: boolean}} options  en production, source et validation sont obligatoires
 */
export function verifierQuestion(q, { production = false } = {}) {
    const erreurs = [];
    for (const champ of CHAMPS_TEXTE) {
        if (typeof q[champ] !== "string" || q[champ].trim() === "") {
            erreurs.push(`champ « ${champ} » manquant`);
        }
    }
    if (!Array.isArray(q.choix) || q.choix.length !== 4) {
        erreurs.push("il faut exactement 4 choix");
    } else {
        if (q.choix.some((c) => typeof c !== "string" || c.trim() === "")) {
            erreurs.push("un choix est vide");
        }
        if (new Set(q.choix.map((c) => String(c).trim().toLowerCase())).size !== 4) {
            erreurs.push("deux choix sont identiques");
        }
    }
    if (!Number.isInteger(q.bonneReponse) || q.bonneReponse < 0 || q.bonneReponse > 3) {
        erreurs.push("bonne réponse invalide (0 à 3)");
    }
    if (!STATUTS.includes(q.statut)) {
        erreurs.push(`statut inconnu « ${q.statut} »`);
    }
    if (typeof q.question === "string" && q.question.includes("? ?")) {
        erreurs.push("« ? ? » en double dans la question");
    }
    if (production && q.statut === "validee") {
        if (!q.source) erreurs.push("source manquante");
        if (!q.valideePar) erreurs.push("« validé par » manquant");
    }
    return erreurs;
}

/**
 * Vérifie toute la banque : erreurs par question + identifiants en double.
 * @returns {string[]} messages, vide si tout va bien
 */
export function verifierBanque(questions, options = {}) {
    const messages = [];
    const vus = new Set();
    for (const q of questions) {
        const nom = q && q.id ? q.id : "(sans identifiant)";
        if (q && q.id) {
            if (vus.has(q.id)) messages.push(`${nom} : identifiant en double`);
            vus.add(q.id);
        }
        for (const e of verifierQuestion(q, options)) messages.push(`${nom} : ${e}`);
    }
    return messages;
}

/**
 * Questions autorisées à l'écran.
 * Mode test : tout sauf « rejetée » et « à corriger ». Production : « validée » seulement.
 */
export function questionsJouables(questions, modeTest) {
    return questions.filter((q) =>
        modeTest ? q.statut === "validee" || q.statut === "a-valider" : q.statut === "validee"
    );
}

/**
 * Tire les questions d'une partie, puis les range du niveau le plus facile
 * au plus difficile pour que la partie monte en difficulté.
 * @param {object[]} questions        questions jouables
 * @param {string[]} ordreNiveaux     niveaux du plus facile au plus difficile
 * @param {number} nombre             nombre de questions voulu
 * @param {() => number} aleatoire
 */
export function selectionnerQuestions(questions, ordreNiveaux, nombre, aleatoire = Math.random) {
    const tirage = melanger(questions, aleatoire).slice(0, nombre);
    const rang = (q) => {
        const i = ordreNiveaux.indexOf(q.niveau);
        return i === -1 ? ordreNiveaux.length : i;
    };
    return tirage
        .map((q, ordre) => ({ q, ordre }))
        .sort((a, b) => rang(a.q) - rang(b.q) || a.ordre - b.ordre)
        .map(({ q }) => q);
}
