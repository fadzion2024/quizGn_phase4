// =====================================
// interface/modale.js
// Rôle : la fenêtre « Bonne réponse ! » / « Mauvaise réponse ! » de la maquette.
// Exporte : ouvrirCorrection, fermerCorrection, correctionOuverte
// =====================================

import { TEXTES } from "../langues/fr.js";

const $ = (selecteur) => document.querySelector(selecteur);

const el = {
    fond: $("#modaleReponse"),
    boite: $("#modaleReponse .modale"),
    fermer: $("#modaleFermer"),
    icone: $("#modaleIcone"),
    titre: $("#modaleTitre"),
    sousTitre: $("#modaleSousTitre"),
    bonneReponse: $("#modaleBonneReponse"),
    lettre: $("#modaleLettre"),
    texteReponse: $("#modaleTexteReponse"),
    commentaire: $("#modaleCommentaire"),
    savais: $("#modaleSavais"),
    points: $("#modalePoints"),
    cauris: $("#modaleCauris"),
    suivant: $("#modaleSuivant"),
    signaler: $("#modaleSignaler")
};

let surSuivant = null;
let surFermer = null;

el.suivant.addEventListener("click", () => {
    const action = surSuivant;
    fermerCorrection();
    if (action) action();
});

el.fermer.addEventListener("click", () => {
    const action = surFermer;
    fermerCorrection();
    if (action) action();
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && correctionOuverte()) el.fermer.click();
});

export function correctionOuverte() {
    return !el.fond.classList.contains("cache");
}

/**
 * Ouvre la fenêtre de correction.
 * @param {object} o
 * @param {boolean} o.bonne
 * @param {object} o.question
 * @param {string} o.lettreBonne   lettre affichée devant la bonne réponse
 * @param {number} o.score
 * @param {number} o.total
 * @param {number} o.cauris
 * @param {string} o.libelleSuivant
 * @param {() => void} o.suivant   appelé par le bouton principal
 * @param {() => void} o.fermer    appelé par la croix (fenêtre fermée, la partie attend)
 */
export function ouvrirCorrection(o) {
    const { question } = o;
    el.boite.className = `modale ${o.bonne ? "bonne" : "mauvaise"}`;
    el.icone.textContent = o.bonne ? "✓" : "✕";
    el.titre.textContent = o.bonne ? TEXTES.BONNE_TITRE : TEXTES.MAUVAISE_TITRE;
    el.sousTitre.textContent = o.bonne ? TEXTES.BONNE_SOUS_TITRE : TEXTES.MAUVAISE_SOUS_TITRE;

    el.bonneReponse.classList.toggle("cache", o.bonne);
    el.lettre.textContent = `${o.lettreBonne}.`;
    el.texteReponse.textContent = question.choix[question.bonneReponse];

    el.commentaire.textContent = question.commentaire || "";
    el.commentaire.classList.toggle("cache", !question.commentaire);
    el.savais.querySelector("span").textContent = question.savaisTu || "";
    el.savais.classList.toggle("cache", !question.savaisTu);

    el.points.textContent = `${o.score} / ${o.total}`;
    el.cauris.textContent = String(o.cauris);

    el.suivant.textContent = o.libelleSuivant;
    el.signaler.href = `https://wa.me/?text=${encodeURIComponent(TEXTES.messageSignalement(question))}`;

    surSuivant = o.suivant;
    surFermer = o.fermer;
    el.fond.classList.remove("cache");
    el.boite.scrollTop = 0;
    el.suivant.focus({ preventScroll: true });
}

export function fermerCorrection() {
    el.fond.classList.add("cache");
    surSuivant = null;
    surFermer = null;
}
