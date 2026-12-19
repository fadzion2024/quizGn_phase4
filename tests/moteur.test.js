// =====================================
// tests/moteur.test.js
// Tests du moteur du jeu, sans navigateur.
// Lancer depuis le dossier du projet :  node --test
// =====================================

import { test } from "node:test";
import assert from "node:assert/strict";

import { CONFIG } from "../js/config.js";
import { creerEtat } from "../js/etat.js";
import { melanger } from "../js/moteur/melange.js";
import { niveauPourScore, pourcentageAvancement } from "../js/moteur/progression.js";
import {
    demarrerPartie,
    choisirReponse,
    validerReponse,
    passerQuestionSuivante,
    questionCourante,
    reponsesMelangees
} from "../js/moteur/quiz.js";

// Petite banque de test : la bonne réponse est toujours à l'index 0.
const Q = [1, 2, 3, 4, 5].map((n) => ({
    id: `T-${n}`,
    question: `Question ${n}`,
    choix: ["bonne", "fausse 1", "fausse 2", "fausse 3"],
    bonneReponse: 0,
    commentaire: `Commentaire ${n}`
}));

function partie(questions = Q) {
    const etat = creerEtat();
    demarrerPartie(etat, questions);
    return etat;
}

function repondre(etat, juste) {
    choisirReponse(etat, juste ? 0 : 1);
    return validerReponse(etat);
}

test("le mélange garde tous les éléments et ne modifie pas l'original", () => {
    const original = [1, 2, 3, 4, 5, 6, 7, 8];
    const copie = [...original];
    const melange = melanger(original);
    assert.deepEqual(original, copie);
    assert.deepEqual([...melange].sort((a, b) => a - b), copie);
});

test("le mélange de Fisher-Yates est reproductible avec un tirage fixe", () => {
    // Tirage toujours égal à 0 : chaque élément est échangé avec le premier.
    assert.deepEqual(melanger([1, 2, 3, 4], () => 0), [2, 3, 4, 1]);
});

test("une nouvelle partie remet tout à zéro", () => {
    const etat = partie();
    repondre(etat, true);
    demarrerPartie(etat, Q);
    assert.equal(etat.phase, "question");
    assert.equal(etat.index, 0);
    assert.equal(etat.score, 0);
    assert.equal(etat.cauris, CONFIG.CAURIS_DEPART);
    assert.equal(etat.niveau, "Curieux");
    assert.equal(etat.reponseChoisie, null);
    assert.equal(etat.victoire, null);
    assert.equal(etat.questions.length, Q.length);
});

test("valider sans réponse ne fait pas avancer la partie", () => {
    const etat = partie();
    const r = validerReponse(etat);
    assert.equal(r.resultat, "aucune");
    assert.equal(etat.phase, "question");
    assert.equal(etat.cauris, CONFIG.CAURIS_DEPART);
});

test("une bonne réponse rapporte un point et ne coûte pas de cauri", () => {
    const etat = partie();
    const r = repondre(etat, true);
    assert.equal(r.resultat, "bonne");
    assert.equal(etat.score, CONFIG.POINTS_PAR_BONNE_REPONSE);
    assert.equal(etat.cauris, CONFIG.CAURIS_DEPART);
    assert.equal(etat.phase, "correction");
});

test("une mauvaise réponse coûte un cauri", () => {
    const etat = partie();
    const r = repondre(etat, false);
    assert.equal(r.resultat, "mauvaise");
    assert.equal(etat.cauris, CONFIG.CAURIS_DEPART - 1);
    assert.equal(etat.score, 0);
});

test("perdre le dernier cauri termine la partie tout de suite (défaite)", () => {
    const etat = partie();
    let r;
    for (let i = 0; i < CONFIG.CAURIS_DEPART; i++) {
        r = repondre(etat, false);
        if (r.finPartie) break;
        passerQuestionSuivante(etat);
    }
    assert.equal(r.finPartie, "defaite");
    assert.equal(etat.phase, "fin");
    assert.equal(etat.victoire, false);
    assert.equal(etat.cauris, 0);
});

test("après une défaite, plus rien ne bouge (garde du return)", () => {
    const etat = partie();
    for (let i = 0; i < CONFIG.CAURIS_DEPART; i++) {
        const r = repondre(etat, false);
        if (r.finPartie) break;
        passerQuestionSuivante(etat);
    }
    const index = etat.index;
    assert.equal(passerQuestionSuivante(etat), "ignoree");
    assert.equal(validerReponse(etat).resultat, "ignoree");
    assert.equal(etat.index, index);
});

test("répondre juste à toutes les questions mène à la victoire", () => {
    const etat = partie();
    let fin;
    for (let i = 0; i < Q.length; i++) {
        repondre(etat, true);
        fin = passerQuestionSuivante(etat);
    }
    assert.equal(fin, "victoire");
    assert.equal(etat.victoire, true);
    assert.equal(etat.score, Q.length);
});

test("on ne change pas de réponse une fois la question corrigée", () => {
    const etat = partie();
    repondre(etat, false);
    choisirReponse(etat, 0);
    assert.equal(etat.reponseChoisie, 1);
});

test("les niveaux suivent les seuils de config.js", () => {
    for (const n of CONFIG.NIVEAUX) {
        assert.equal(niveauPourScore(n.seuil), n.nom);
    }
    assert.equal(niveauPourScore(2), "Curieux");
    assert.equal(niveauPourScore(99), "Sage de la Cité");
});

test("le passage de niveau est signalé une seule fois", () => {
    const etat = partie(Q.concat(Q));
    const changements = [];
    for (let i = 0; i < 4; i++) {
        const r = repondre(etat, true);
        if (r.nouveauNiveau !== r.ancienNiveau) changements.push(r.nouveauNiveau);
        passerQuestionSuivante(etat);
    }
    assert.deepEqual(changements, ["Citoyen"]);
});

test("les réponses mélangées gardent leur index d'origine", () => {
    const etat = partie();
    const q = questionCourante(etat);
    const reponses = reponsesMelangees(q);
    const bonne = reponses.find((r) => r.index === q.bonneReponse);
    assert.equal(bonne.texte, q.choix[q.bonneReponse]);
    assert.equal(reponses.length, 4);
});

test("la progression va de la première à la dernière question", () => {
    assert.equal(pourcentageAvancement(0, 4), 25);
    assert.equal(pourcentageAvancement(3, 4), 100);
    assert.equal(pourcentageAvancement(0, 0), 0);
});

test("demarrerPartie(…, null) garde l'ordre reçu", () => {
    const etat = creerEtat();
    demarrerPartie(etat, Q, null);
    assert.deepEqual(etat.questions.map((q) => q.id), Q.map((q) => q.id));
});
