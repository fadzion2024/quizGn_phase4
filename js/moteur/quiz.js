// =====================================
// moteur/quiz.js
// Rôle : les règles d'une partie (démarrer, choisir, valider, passer à la
// suivante, gagner, perdre). Le moteur calcule ; il ne touche jamais à la page.
// Exporte : demarrerPartie, choisirReponse, validerReponse,
//           passerQuestionSuivante, questionCourante, reponsesMelangees
// =====================================

import { CONFIG } from "../config.js";
import { melanger } from "./melange.js";
import { niveauPourScore } from "./progression.js";

/**
 * Remet l'état à zéro et prépare une nouvelle partie.
 * @param {object[]} questions
 * @param {(() => number) | null} aleatoire  null = garder l'ordre reçu
 */
export function demarrerPartie(etat, questions, aleatoire = Math.random) {
    etat.phase = "question";
    etat.questions = aleatoire === null ? [...questions] : melanger(questions, aleatoire);
    etat.index = 0;
    etat.reponseChoisie = null;
    etat.score = 0;
    etat.cauris = CONFIG.CAURIS_DEPART;
    etat.niveau = CONFIG.NIVEAUX[0].nom;
    etat.victoire = null;
}

/** La question affichée. */
export function questionCourante(etat) {
    return etat.questions[etat.index];
}

/**
 * Les réponses de la question, dans un ordre mélangé.
 * Chaque réponse garde son index d'origine, pour la correction.
 */
export function reponsesMelangees(question, aleatoire = Math.random) {
    const reponses = question.choix.map((texte, index) => ({ texte, index }));
    return melanger(reponses, aleatoire);
}

/** Enregistre la réponse choisie (index d'origine). */
export function choisirReponse(etat, index) {
    if (etat.phase !== "question") return;
    etat.reponseChoisie = index;
}

/**
 * Corrige la réponse choisie.
 * Renvoie ce que l'interface doit afficher :
 *   { resultat: "aucune" }  si aucune réponse n'est choisie
 *   { resultat: "bonne" | "mauvaise", question, ancienNiveau, nouveauNiveau, finPartie }
 */
export function validerReponse(etat) {
    if (etat.phase !== "question") return { resultat: "ignoree" };
    if (etat.reponseChoisie === null) return { resultat: "aucune" };

    const question = questionCourante(etat);
    const ancienNiveau = etat.niveau;
    let resultat;

    if (etat.reponseChoisie === question.bonneReponse) {
        resultat = "bonne";
        etat.score += CONFIG.POINTS_PAR_BONNE_REPONSE;
        etat.niveau = niveauPourScore(etat.score);
    } else {
        resultat = "mauvaise";
        etat.cauris = Math.max(0, etat.cauris - 1);
    }

    // Plus de cauris : la partie s'arrête immédiatement.
    if (etat.cauris === 0) {
        etat.phase = "fin";
        etat.victoire = false;
        return { resultat, question, ancienNiveau, nouveauNiveau: etat.niveau, finPartie: "defaite" };
    }

    etat.phase = "correction";
    return { resultat, question, ancienNiveau, nouveauNiveau: etat.niveau, finPartie: null };
}

/**
 * Passe à la question suivante, ou termine la partie après la dernière.
 * Renvoie "suivante", "victoire" ou "ignoree".
 */
export function passerQuestionSuivante(etat) {
    if (etat.phase !== "correction") return "ignoree";

    if (etat.index < etat.questions.length - 1) {
        etat.index += 1;
        etat.reponseChoisie = null;
        etat.phase = "question";
        return "suivante";
    }

    etat.phase = "fin";
    etat.victoire = true;
    return "victoire";
}
