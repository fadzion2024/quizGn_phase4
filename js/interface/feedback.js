// =====================================
// interface/feedback.js
// Rôle : la fenêtre de félicitations au changement de niveau.
// Exporte : afficherChangementNiveau
// =====================================

import { TEXTES } from "../langues/fr.js";

/**
 * Ouvre la fenêtre « Nouveau niveau ! ».
 * @param {string} ancienNiveau
 * @param {string} nouveauNiveau
 * @param {() => void} [surFermer]  appelé quand le joueur continue
 */
export function afficherChangementNiveau(ancienNiveau, nouveauNiveau, surFermer) {
    const boite = document.createElement("div");
    boite.className = "boite-niveau";
    boite.setAttribute("role", "dialog");
    boite.setAttribute("aria-modal", "true");

    const contenu = document.createElement("div");
    contenu.className = "contenu-niveau";

    const icone = document.createElement("div");
    icone.className = "icone-niveau";
    icone.textContent = "🎉";

    const titre = document.createElement("h2");
    titre.textContent = TEXTES.NOUVEAU_NIVEAU;

    const felicitations = document.createElement("p");
    felicitations.textContent = TEXTES.FELICITATIONS;

    const ancien = document.createElement("div");
    ancien.className = "ancien-niveau";
    ancien.textContent = ancienNiveau;

    const fleche = document.createElement("div");
    fleche.className = "fleche-niveau";
    fleche.textContent = "↓";

    const nouveau = document.createElement("div");
    nouveau.className = "nouveau-niveau";
    nouveau.textContent = nouveauNiveau;

    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "bouton-principal";
    bouton.textContent = TEXTES.BOUTON_CONTINUER;
    bouton.addEventListener("click", () => {
        boite.remove();
        if (surFermer) surFermer();
    });

    contenu.append(icone, titre, felicitations, ancien, fleche, nouveau, bouton);
    boite.appendChild(contenu);
    document.body.appendChild(boite);
    bouton.focus();
}
