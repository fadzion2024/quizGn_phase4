// =====================================
// main.js
// Rôle : point d'entrée. Charge les questions et le profil, enchaîne les
// écrans (accueil › prénom › tableau de bord › partie) et relie les boutons
// au moteur du jeu.
// Exporte : rien (chargé par index.html avec type="module")
// =====================================

import { CONFIG } from "./config.js";
import { TEXTES } from "./langues/fr.js";
import { creerEtat } from "./etat.js";
import { chargerBanque } from "./services/questions.js";
import { chargerProfil, enregistrerProfil, effacerProfil } from "./services/stockage.js";
import { jouerSon, activerAudio, sonActif, basculerSon } from "./services/son.js";
import { questionsJouables, selectionnerQuestions } from "./moteur/banque.js";
import { nettoyerPrenom, erreurPrenom, mettreAJourRecords, profilVide } from "./moteur/profil.js";
import {
    demarrerPartie,
    choisirReponse,
    validerReponse,
    passerQuestionSuivante,
    questionCourante,
    reponsesMelangees
} from "./moteur/quiz.js";
import {
    elements,
    montrerEcran,
    preparerPartie,
    afficherQuestion,
    bloquerReponses,
    afficherCauris,
    afficherScore,
    afficherNiveau,
    afficherAlerte,
    afficherBoutonValider,
    afficherFin,
    afficherBandeauTest,
    afficherMessageAccueil,
    afficherEtatSon
} from "./interface/ecrans.js";
import { ouvrirCorrection, fermerCorrection } from "./interface/modale.js";
import { afficherTableau, remplirProfil, afficherErreurChamp, afficherConfirmation } from "./interface/tableau.js";
import { afficherChangementNiveau } from "./interface/feedback.js";

const etat = creerEtat();
let banque = [];
let profil = chargerProfil();
let correctionEnAttente = null; // résultat de la dernière validation, pas encore « suivi »

// ---------- démarrage

async function demarrerApplication() {
    afficherBandeauTest(CONFIG.MODE_TEST);
    afficherEtatSon(sonActif());
    montrerEcran("accueil");
    elements.btnCommencer.disabled = true;
    afficherMessageAccueil(TEXTES.CHARGEMENT);

    try {
        banque = questionsJouables(await chargerBanque(), CONFIG.MODE_TEST);
        if (banque.length === 0) throw new Error("Aucune question jouable");
        afficherMessageAccueil("");
        elements.btnCommencer.disabled = false;
    } catch (erreur) {
        console.error(erreur);
        afficherMessageAccueil(TEXTES.ERREUR_CHARGEMENT, true);
    }
}

// ---------- écrans

function allerTableau() {
    fermerCorrection();
    afficherTableau(profil);
    montrerEcran("tableau");
}

function surCommencer() {
    activerAudio();
    if (profil.prenom) {
        allerTableau();
    } else {
        elements.champPrenom.value = "";
        afficherErreurChamp(elements.erreurPrenom, "");
        montrerEcran("prenom");
        elements.champPrenom.focus();
    }
}

function surPrenom(evenement) {
    evenement.preventDefault();
    const erreur = erreurPrenom(elements.champPrenom.value);
    afficherErreurChamp(elements.erreurPrenom, erreur);
    if (erreur) return;
    profil = { ...profil, prenom: nettoyerPrenom(elements.champPrenom.value) };
    enregistrerProfil(profil);
    allerTableau();
}

function allerProfil() {
    remplirProfil(profil);
    reinitialiserBoutonEffacer();
    montrerEcran("profil");
}

function surModifierPrenom(evenement) {
    evenement.preventDefault();
    const erreur = erreurPrenom(elements.champModifierPrenom.value);
    afficherErreurChamp(elements.erreurModifierPrenom, erreur);
    afficherConfirmation("");
    if (erreur) return;
    profil = { ...profil, prenom: nettoyerPrenom(elements.champModifierPrenom.value) };
    enregistrerProfil(profil);
    afficherConfirmation(TEXTES.PRENOM_ENREGISTRE);
}

// Effacement en deux appuis, sans fenêtre « confirm() » du navigateur.
let effacementArme = false;
let minuteurEffacement = null;

function reinitialiserBoutonEffacer() {
    effacementArme = false;
    clearTimeout(minuteurEffacement);
    elements.btnEffacer.textContent = "Effacer ma progression";
}

function surEffacer() {
    if (!effacementArme) {
        effacementArme = true;
        elements.btnEffacer.textContent = TEXTES.CONFIRMER_EFFACER;
        minuteurEffacement = setTimeout(reinitialiserBoutonEffacer, 4000);
        return;
    }
    reinitialiserBoutonEffacer();
    effacerProfil();
    profil = profilVide();
    elements.champPrenom.value = "";
    montrerEcran("prenom");
    elements.champPrenom.focus();
}

function surSon() {
    afficherEtatSon(basculerSon());
}

// ---------- partie

function nouvellePartie() {
    activerAudio();
    fermerCorrection();
    correctionEnAttente = null;
    const questions = selectionnerQuestions(banque, CONFIG.ORDRE_NIVEAUX_QUESTIONS, CONFIG.QUESTIONS_PAR_PARTIE);
    demarrerPartie(etat, questions, null); // déjà rangées du plus facile au plus difficile
    preparerPartie();
    montrerEcran("quiz");
    montrerQuestion();
}

function montrerQuestion() {
    const reponses = reponsesMelangees(questionCourante(etat));
    afficherQuestion(etat, reponses, (index) => {
        choisirReponse(etat, index);
        jouerSon("choix");
    });
}

function surBoutonValider() {
    if (etat.phase === "question") {
        valider();
    } else if (correctionEnAttente) {
        continuer();
    }
}

function valider() {
    const choisi = etat.reponseChoisie;
    const r = validerReponse(etat);

    if (r.resultat === "aucune") {
        afficherAlerte(TEXTES.CHOISIR_REPONSE);
        return;
    }
    if (r.resultat === "ignoree") return;

    const bonne = r.resultat === "bonne";
    const lettreBonne = bloquerReponses(r.question.bonneReponse, choisi);
    jouerSon(bonne ? "bonne" : "mauvaise");
    if (!bonne) jouerSon("cauriPerdu", 0.45);

    afficherScore(etat.score);
    afficherCauris(etat.cauris);
    afficherNiveau(etat.niveau);

    correctionEnAttente = r;
    const derniere = r.finPartie === "defaite" || etat.index === etat.questions.length - 1;
    const libelle = derniere ? TEXTES.BOUTON_VOIR_RESULTAT : TEXTES.BOUTON_SUIVANT;
    afficherBoutonValider(libelle);

    ouvrirCorrection({
        bonne,
        question: r.question,
        lettreBonne,
        score: etat.score,
        total: etat.questions.length,
        cauris: etat.cauris,
        libelleSuivant: libelle,
        suivant: continuer,
        fermer: () => {} // la fenêtre se ferme ; le bouton sous la question permet de continuer
    });
}

/** Après la correction : niveau gagné, question suivante, ou fin de partie. */
function continuer() {
    const r = correctionEnAttente;
    if (!r) return;
    correctionEnAttente = null;
    fermerCorrection();

    if (r.finPartie === "defaite") {
        terminerPartie();
        return;
    }
    if (r.nouveauNiveau !== r.ancienNiveau) {
        jouerSon("niveau");
        afficherChangementNiveau(r.ancienNiveau, r.nouveauNiveau, avancer);
        return;
    }
    avancer();
}

function avancer() {
    const resultat = passerQuestionSuivante(etat);
    if (resultat === "victoire") {
        terminerPartie();
        return;
    }
    if (resultat === "suivante") montrerQuestion();
}

function terminerPartie() {
    jouerSon(etat.victoire ? "victoire" : "defaite");
    profil = mettreAJourRecords(profil, { score: etat.score, niveau: etat.niveau });
    enregistrerProfil(profil);
    afficherFin(etat, nouvellePartie, allerTableau);
}

function surQuitter() {
    elements.confirmationQuitter.classList.remove("cache");
    elements.btnQuitterNon.focus();
}

function surQuitterOui() {
    etat.phase = "accueil";
    correctionEnAttente = null;
    allerTableau();
}

function surQuitterNon() {
    elements.confirmationQuitter.classList.add("cache");
}

// ---------- branchements

elements.btnCommencer.addEventListener("click", surCommencer);
elements.formPrenom.addEventListener("submit", surPrenom);
elements.btnJouer.addEventListener("click", nouvellePartie);
elements.navAccueil.addEventListener("click", allerTableau);
elements.navProfil.addEventListener("click", allerProfil);
elements.formModifierPrenom.addEventListener("submit", surModifierPrenom);
elements.btnSonProfil.addEventListener("click", surSon);
elements.btnSon.addEventListener("click", surSon);
elements.btnEffacer.addEventListener("click", surEffacer);
elements.btnValider.addEventListener("click", surBoutonValider);
elements.btnQuitter.addEventListener("click", surQuitter);
elements.btnQuitterOui.addEventListener("click", surQuitterOui);
elements.btnQuitterNon.addEventListener("click", surQuitterNon);

demarrerApplication();
