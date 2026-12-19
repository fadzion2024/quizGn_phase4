// =====================================
// interface/tableau.js
// Rôle : le tableau de bord (profil, meilleur résultat, parcours des 5 niveaux)
// et l'écran Profil.
// Exporte : afficherTableau, remplirProfil, afficherErreurChamp, afficherConfirmation
// =====================================

import { CONFIG } from "../config.js";
import { TEXTES } from "../langues/fr.js";
import { initiales, rangNiveau } from "../moteur/profil.js";

const $ = (selecteur) => document.querySelector(selecteur);
const COULEURS = ["#1d6b34", "#009460", "#e0a800", "#ce1126", "#1f1f1f"];

/** Remplit le tableau de bord à partir du profil. */
export function afficherTableau(profil) {
    const rang = rangNiveau(profil.meilleurNiveau);
    const total = CONFIG.NIVEAUX.length;

    $("#tbAvatar").textContent = initiales(profil.prenom);
    $("#tbPrenom").textContent = profil.prenom;
    $("#tbNiveau").textContent = profil.meilleurNiveau;
    $("#tbBarre").style.width = `${Math.round(((rang + 1) / total) * 100)}%`;
    $("#tbBarreTexte").textContent = TEXTES.barreTableau(rang + 1, total);

    const record = $("#tbRecord");
    record.replaceChildren(String(profil.meilleurScore));
    const sur = document.createElement("small");
    sur.textContent = `/${CONFIG.QUESTIONS_PAR_PARTIE}`;
    record.appendChild(sur);
    $("#tbRecordBadge").textContent = String(profil.meilleurScore);

    const liste = $("#tbParcours");
    liste.replaceChildren();
    CONFIG.NIVEAUX.forEach((niveau, i) => {
        const li = document.createElement("li");
        if (i > rang) li.classList.add("verrouille");
        if (i === rang) li.classList.add("actuel");

        const numero = document.createElement("span");
        numero.className = "numero";
        numero.style.background = COULEURS[i] || COULEURS[0];
        numero.textContent = String(i + 1);

        const textes = document.createElement("span");
        const nom = document.createElement("span");
        nom.className = "nom";
        nom.textContent = niveau.nom;
        const sousTitre = document.createElement("span");
        sousTitre.className = "sous-titre";
        sousTitre.textContent = TEXTES.PARCOURS[i] || "";
        textes.append(nom, sousTitre);

        const etat = document.createElement("span");
        etat.className = "etat";
        if (i > rang) {
            etat.textContent = "🔒";
            etat.setAttribute("aria-label", "Niveau à débloquer");
        } else if (i === rang) {
            etat.textContent = TEXTES.NIVEAU_ACTUEL;
        } else {
            etat.textContent = TEXTES.NIVEAU_ATTEINT;
            etat.setAttribute("aria-label", "Niveau atteint");
        }

        li.append(numero, textes, etat);
        liste.appendChild(li);
    });
}

/** Prépare l'écran Profil. */
export function remplirProfil(profil) {
    $("#champModifierPrenom").value = profil.prenom;
    afficherErreurChamp($("#erreurModifierPrenom"), "");
    afficherConfirmation("");
}

export function afficherErreurChamp(element, texte) {
    element.textContent = texte;
    element.classList.toggle("cache", !texte);
}

export function afficherConfirmation(texte) {
    const el = $("#confirmationProfil");
    el.textContent = texte;
    el.classList.toggle("cache", !texte);
}
