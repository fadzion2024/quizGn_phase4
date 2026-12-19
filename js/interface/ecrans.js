// =====================================
// interface/ecrans.js
// Rôle : navigation entre les écrans et affichage de la partie en cours.
// L'interface affiche ; elle ne modifie jamais l'état directement.
// Exporte : elements, montrerEcran, afficherQuestion, bloquerReponses,
//           afficherCauris, afficherScore, afficherNiveau, afficherProgression,
//           afficherAlerte, cacherAlerte, afficherBoutonValider, afficherFin,
//           afficherBandeauTest, afficherMessageAccueil, afficherEtatSon,
//           remonterEnHaut
// =====================================

import { CONFIG } from "../config.js";
import { TEXTES } from "../langues/fr.js";
import { pourcentageAvancement } from "../moteur/progression.js";

const $ = (selecteur) => document.querySelector(selecteur);
export const LETTRES = ["A", "B", "C", "D"];

export const elements = {
    ecrans: {
        accueil: $("#ecranAccueil"),
        prenom: $("#ecranPrenom"),
        tableau: $("#ecranTableau"),
        profil: $("#ecranProfil"),
        quiz: $("#ecranQuiz")
    },
    navigation: $("#navigation"),
    navAccueil: $("#navAccueil"),
    navProfil: $("#navProfil"),
    bandeauTest: $("#bandeauTest"),
    btnCommencer: $("#btnCommencer"),
    messageAccueil: $("#messageAccueil"),
    formPrenom: $("#formPrenom"),
    champPrenom: $("#champPrenom"),
    erreurPrenom: $("#erreurPrenom"),
    btnJouer: $("#btnJouer"),
    formModifierPrenom: $("#formModifierPrenom"),
    champModifierPrenom: $("#champModifierPrenom"),
    erreurModifierPrenom: $("#erreurModifierPrenom"),
    confirmationProfil: $("#confirmationProfil"),
    btnSonProfil: $("#btnSonProfil"),
    btnEffacer: $("#btnEffacer"),
    btnQuitter: $("#btnQuitter"),
    confirmationQuitter: $("#confirmationQuitter"),
    btnQuitterOui: $("#btnQuitterOui"),
    btnQuitterNon: $("#btnQuitterNon"),
    btnSon: $("#btnSon"),
    zoneCauris: $("#zoneCauris"),
    scoreActuel: $("#scoreActuel"),
    niveauActuel: $("#niveauActuel"),
    barreProgression: $("#barreProgression"),
    pourcentageProgression: $("#pourcentageProgression"),
    zoneQuestion: $("#zoneQuestion"),
    numeroQuestion: $("#numeroQuestion"),
    texteQuestion: $("#texteQuestion"),
    listeChoix: $("#listeChoix"),
    alerte: $("#feedback"),
    btnValider: $("#btnValider"),
    ecranFin: $("#ecranFin")
};

const mouvementReduit = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function remonterEnHaut() {
    window.scrollTo({ top: 0, behavior: mouvementReduit() ? "auto" : "smooth" });
}

/**
 * Affiche un seul écran et cache les autres.
 * La barre de navigation n'apparaît que sur le tableau de bord et le profil.
 * @param {"accueil"|"prenom"|"tableau"|"profil"|"quiz"} nom
 */
export function montrerEcran(nom) {
    for (const [cle, ecran] of Object.entries(elements.ecrans)) {
        ecran.classList.toggle("cache", cle !== nom);
    }
    const avecNavigation = nom === "tableau" || nom === "profil";
    elements.navigation.classList.toggle("cache", !avecNavigation);
    elements.navAccueil.classList.toggle("actif", nom === "tableau");
    elements.navProfil.classList.toggle("actif", nom === "profil");
    window.scrollTo(0, 0);
}

export function afficherBandeauTest(visible) {
    elements.bandeauTest.textContent = TEXTES.BANDEAU_TEST;
    elements.bandeauTest.classList.toggle("cache", !visible);
}

export function afficherMessageAccueil(texte, erreur = false) {
    elements.messageAccueil.textContent = texte;
    elements.messageAccueil.classList.toggle("cache", !texte);
    elements.messageAccueil.classList.toggle("message-erreur", erreur);
}

export function afficherEtatSon(actif) {
    elements.btnSon.textContent = actif ? "🔊" : "🔇";
    elements.btnSon.setAttribute("aria-label", actif ? TEXTES.SON_ACTIF : TEXTES.SON_COUPE);
    elements.btnSon.setAttribute("aria-pressed", String(!actif));
    elements.btnSonProfil.textContent = actif ? TEXTES.SON_ACTIF : TEXTES.SON_COUPE;
    elements.btnSonProfil.setAttribute("aria-pressed", String(!actif));
}

/** Prépare l'écran de partie (cache l'écran de fin, montre la question). */
export function preparerPartie() {
    elements.ecranFin.classList.add("cache");
    elements.ecranFin.replaceChildren();
    elements.zoneQuestion.classList.remove("cache");
    elements.confirmationQuitter.classList.add("cache");
}

/**
 * Affiche une question et ses réponses (lettres A à D).
 * @param {object} etat
 * @param {Array<{texte:string,index:number}>} reponses  réponses déjà mélangées
 * @param {(index:number) => void} surChoix
 */
export function afficherQuestion(etat, reponses, surChoix) {
    const question = etat.questions[etat.index];

    elements.numeroQuestion.textContent = TEXTES.numeroQuestion(etat.index + 1, etat.questions.length);
    elements.texteQuestion.textContent = question.question;
    elements.listeChoix.replaceChildren();

    reponses.forEach((reponse, position) => {
        const bouton = document.createElement("button");
        bouton.type = "button";
        bouton.className = "choix";
        bouton.dataset.index = String(reponse.index);
        bouton.dataset.lettre = LETTRES[position];

        const lettre = document.createElement("span");
        lettre.className = "lettre";
        lettre.textContent = LETTRES[position];
        const texte = document.createElement("span");
        texte.textContent = reponse.texte;
        bouton.append(lettre, texte);

        bouton.addEventListener("click", () => {
            elements.listeChoix.querySelectorAll(".choix").forEach((b) => b.classList.remove("choisi"));
            bouton.classList.add("choisi");
            cacherAlerte();
            surChoix(reponse.index);
        });
        elements.listeChoix.appendChild(bouton);
    });

    cacherAlerte();
    afficherBoutonValider(TEXTES.BOUTON_VALIDER);
    afficherCauris(etat.cauris);
    afficherScore(etat.score);
    afficherNiveau(etat.niveau);
    afficherProgression(etat.index, etat.questions.length);
    remonterEnHaut();
}

/**
 * Bloque les réponses, montre la bonne en vert et la réponse choisie en rouge si elle est fausse.
 * Renvoie la lettre affichée devant la bonne réponse.
 */
export function bloquerReponses(indexBonne, indexChoisi) {
    let lettreBonne = "";
    elements.listeChoix.querySelectorAll(".choix").forEach((b) => {
        b.disabled = true;
        b.classList.remove("choisi");
        const index = Number(b.dataset.index);
        if (index === indexBonne) {
            b.classList.add("correcte");
            lettreBonne = b.dataset.lettre;
        } else if (index === indexChoisi) {
            b.classList.add("fausse");
        }
    });
    return lettreBonne;
}

export function afficherCauris(cauris) {
    elements.zoneCauris.replaceChildren();
    for (let i = 0; i < CONFIG.CAURIS_DEPART; i++) {
        const img = document.createElement("img");
        img.src = "assets/icones/cauris1.png";
        img.alt = "";
        img.className = i >= cauris ? "cauri cauri-perdu" : "cauri";
        elements.zoneCauris.appendChild(img);
    }
    elements.zoneCauris.setAttribute("aria-label", `${cauris} cauris restants`);
}

export function afficherScore(score) {
    elements.scoreActuel.textContent = score;
}

export function afficherNiveau(niveau) {
    elements.niveauActuel.textContent = niveau;
}

export function afficherProgression(index, total) {
    const pourcentage = pourcentageAvancement(index, total);
    elements.barreProgression.style.width = `${pourcentage}%`;
    elements.pourcentageProgression.textContent = `${pourcentage} %`;
}

/** Petit message sous les réponses (ex. « Choisis une réponse »). */
export function afficherAlerte(texte) {
    elements.alerte.textContent = texte;
    elements.alerte.classList.remove("cache");
}

export function cacherAlerte() {
    elements.alerte.textContent = "";
    elements.alerte.classList.add("cache");
}

export function afficherBoutonValider(texte) {
    elements.btnValider.textContent = texte;
    elements.btnValider.classList.remove("cache");
}

/**
 * Affiche l'écran de victoire ou de défaite.
 * @param {object} etat
 * @param {() => void} surRejouer
 * @param {() => void} surTableau
 */
export function afficherFin(etat, surRejouer, surTableau) {
    const victoire = etat.victoire === true;

    elements.zoneQuestion.classList.add("cache");
    elements.listeChoix.replaceChildren();
    afficherCauris(etat.cauris);

    const bloc = document.createElement("div");
    bloc.className = `ecran-fin ${victoire ? "victoire" : "defaite"}`;

    const icone = document.createElement("div");
    icone.className = "icone-fin";
    icone.textContent = victoire ? "🎉" : "😔";

    const titre = document.createElement("h2");
    titre.textContent = victoire ? TEXTES.VICTOIRE_TITRE : TEXTES.DEFAITE_TITRE;

    const texte = document.createElement("p");
    texte.textContent = victoire ? TEXTES.VICTOIRE_TEXTE : TEXTES.DEFAITE_TEXTE;

    const resultat = document.createElement("div");
    resultat.className = "resultat-fin";
    resultat.append(
        caseResultat(TEXTES.LIBELLE_SCORE, `${etat.score} / ${etat.questions.length}`),
        caseResultat(TEXTES.LIBELLE_NIVEAU, etat.niveau)
    );

    const message = document.createElement("p");
    message.className = "message-fin";
    message.textContent = victoire ? TEXTES.VICTOIRE_MESSAGE : TEXTES.DEFAITE_MESSAGE;

    const rejouer = document.createElement("button");
    rejouer.type = "button";
    rejouer.className = "bouton-principal";
    rejouer.textContent = victoire ? TEXTES.BOUTON_REJOUER : TEXTES.BOUTON_REESSAYER;
    rejouer.addEventListener("click", surRejouer);

    const tableau = document.createElement("button");
    tableau.type = "button";
    tableau.className = "bouton-secondaire";
    tableau.textContent = TEXTES.BOUTON_TABLEAU;
    tableau.addEventListener("click", surTableau);

    bloc.append(icone, titre, texte, resultat, message, rejouer, tableau);
    elements.ecranFin.replaceChildren(bloc);
    elements.ecranFin.classList.remove("cache");
    remonterEnHaut();
    rejouer.focus({ preventScroll: true });
}

function caseResultat(libelle, valeur) {
    const p = document.createElement("p");
    const fort = document.createElement("strong");
    fort.textContent = valeur;
    p.append(fort, libelle);
    return p;
}
