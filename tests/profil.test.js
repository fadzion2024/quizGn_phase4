// =====================================
// tests/profil.test.js
// Tests des règles du profil (prénom, records). Lancer : node --test
// =====================================

import { test } from "node:test";
import assert from "node:assert/strict";
import { profilVide, nettoyerPrenom, erreurPrenom, initiales, mettreAJourRecords, rangNiveau } from "../js/moteur/profil.js";

test("le prénom est nettoyé et contrôlé", () => {
    assert.equal(nettoyerPrenom("  Mamadou   Dian  "), "Mamadou Dian");
    assert.equal(erreurPrenom("Fatoumata"), "");
    assert.equal(erreurPrenom("N’Famara"), "");
    assert.notEqual(erreurPrenom(" a "), "");
    assert.notEqual(erreurPrenom("123"), "");
    assert.notEqual(erreurPrenom("x".repeat(21)), "");
});

test("les initiales de l'avatar", () => {
    assert.equal(initiales("Mamadou Dian"), "MD");
    assert.equal(initiales("aïssatou"), "A");
    assert.equal(initiales("Jean-Pierre Camara Diallo"), "JP");
    assert.equal(initiales(""), "?");
});

test("les records ne baissent jamais", () => {
    let p = profilVide();
    p = mettreAJourRecords(p, { score: 12, niveau: "Guide touristique" });
    assert.equal(p.meilleurScore, 12);
    assert.equal(p.meilleurNiveau, "Guide touristique");
    p = mettreAJourRecords(p, { score: 4, niveau: "Citoyen" });
    assert.equal(p.meilleurScore, 12);
    assert.equal(p.meilleurNiveau, "Guide touristique");
    assert.equal(p.parties, 2);
});

test("rang des niveaux", () => {
    assert.equal(rangNiveau("Curieux"), 0);
    assert.equal(rangNiveau("Sage de la Cité"), 4);
    assert.equal(rangNiveau("inconnu"), 0);
});
