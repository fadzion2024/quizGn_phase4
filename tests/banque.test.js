// =====================================
// tests/banque.test.js
// Tests de la banque de questions : fichiers JSON, contrôle, tirage.
// Lancer depuis le dossier du projet :  node --test
// =====================================

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { CONFIG } from "../js/config.js";
import {
    verifierQuestion,
    verifierBanque,
    questionsJouables,
    selectionnerQuestions
} from "../js/moteur/banque.js";
import { chargerBanque } from "../js/services/questions.js";

const lire = (fichier) =>
    JSON.parse(readFileSync(`${CONFIG.DOSSIER_QUESTIONS}/${fichier}`, "utf-8"));
const BANQUE = CONFIG.FICHIERS_QUESTIONS.flatMap(lire);

const exemple = () => ({
    id: "T-1", niveau: "curieux", domaine: "guinee", theme: "histoire",
    question: "Question ?", choix: ["a", "b", "c", "d"], bonneReponse: 0,
    commentaire: "c", statut: "a-valider", source: "", valideePar: ""
});

test("les fichiers JSON de la banque n'ont aucun problème", () => {
    assert.deepEqual(verifierBanque(BANQUE), []);
});

test("chaque fichier ne contient que des questions de son niveau", () => {
    CONFIG.FICHIERS_QUESTIONS.forEach((fichier, i) => {
        for (const q of lire(fichier)) {
            assert.equal(q.niveau, CONFIG.ORDRE_NIVEAUX_QUESTIONS[i], q.id);
        }
    });
});

test("le contrôle repère les questions mal formées", () => {
    const q = exemple();
    assert.deepEqual(verifierQuestion(q), []);
    assert.ok(verifierQuestion({ ...q, choix: ["a", "b", "c"] }).length > 0);
    assert.ok(verifierQuestion({ ...q, choix: ["a", "a", "c", "d"] }).length > 0);
    assert.ok(verifierQuestion({ ...q, bonneReponse: 4 }).length > 0);
    assert.ok(verifierQuestion({ ...q, statut: "valider" }).length > 0);
    assert.ok(verifierQuestion({ ...q, question: "Quoi ? ?" }).length > 0);
    assert.ok(verifierBanque([q, { ...q }]).some((m) => m.includes("double")));
});

test("en production, une question validée exige source et relecteur", () => {
    const q = { ...exemple(), statut: "validee" };
    assert.equal(verifierQuestion(q, { production: true }).length, 2);
    assert.deepEqual(verifierQuestion({ ...q, source: "x", valideePar: "MDC" }, { production: true }), []);
});

test("mode test : tout sauf « à corriger » et « rejetée » ; production : « validée » seulement", () => {
    const qs = ["a-valider", "validee", "a-corriger", "rejetee"].map((statut, i) =>
        ({ ...exemple(), id: `T-${i}`, statut }));
    assert.deepEqual(questionsJouables(qs, true).map((q) => q.statut), ["a-valider", "validee"]);
    assert.deepEqual(questionsJouables(qs, false).map((q) => q.statut), ["validee"]);
});

test("le tirage donne le bon nombre de questions, sans doublon, du plus facile au plus dur", () => {
    const tirage = selectionnerQuestions(BANQUE, CONFIG.ORDRE_NIVEAUX_QUESTIONS, CONFIG.QUESTIONS_PAR_PARTIE);
    assert.equal(tirage.length, CONFIG.QUESTIONS_PAR_PARTIE);
    assert.equal(new Set(tirage.map((q) => q.id)).size, tirage.length);
    const rangs = tirage.map((q) => CONFIG.ORDRE_NIVEAUX_QUESTIONS.indexOf(q.niveau));
    assert.deepEqual(rangs, [...rangs].sort((a, b) => a - b));
});

test("deux parties de suite ne proposent pas les mêmes questions", () => {
    const a = selectionnerQuestions(BANQUE, CONFIG.ORDRE_NIVEAUX_QUESTIONS, 20).map((q) => q.id);
    const b = selectionnerQuestions(BANQUE, CONFIG.ORDRE_NIVEAUX_QUESTIONS, 20).map((q) => q.id);
    assert.notDeepEqual(a, b);
});

test("le chargement assemble tous les fichiers et signale un fichier manquant", async () => {
    const fauxFetch = async (chemin) => {
        const fichier = chemin.split("/").pop();
        return { ok: true, json: async () => lire(fichier) };
    };
    assert.equal((await chargerBanque(fauxFetch)).length, BANQUE.length);

    const fetchCasse = async () => ({ ok: false, json: async () => [] });
    await assert.rejects(chargerBanque(fetchCasse), /introuvable/);
});
