// =====================================
// langues/fr.js
// Rôle : tous les textes affichés par l'interface, en français.
// Exporte : TEXTES
// Pour l'anglais (sprint 3.6), on créera langues/en.js avec les mêmes clés.
// =====================================

export const TEXTES = Object.freeze({

    BOUTON_VALIDER: "Valider",
    BOUTON_VOIR_RESULTAT: "Voir le résultat",
    BOUTON_TABLEAU: "Tableau de bord",
    PRENOM_ENREGISTRE: "Prénom enregistré.",
    CONFIRMER_EFFACER: "Appuie encore pour confirmer",
    PROGRESSION_EFFACEE: "Progression effacée.",
    BONNE_TITRE: "Bonne réponse !",
    BONNE_SOUS_TITRE: "Continue comme ça, tu progresses bien !",
    MAUVAISE_TITRE: "Mauvaise réponse !",
    MAUVAISE_SOUS_TITRE: "Ne t'inquiète pas, l'important c'est d'apprendre.",
    NIVEAU_ACTUEL: "Ton niveau",
    NIVEAU_ATTEINT: "✓",
    barreTableau: (rang, total) => `Niveau ${rang} sur ${total}`,
    PARCOURS: Object.freeze([
        "Premiers pas",
        "Début de l'aventure",
        "Découvre ta culture",
        "Connais ton histoire",
        "Atteins la sagesse"
    ]),
    BOUTON_SUIVANT: "Question suivante",
    BOUTON_REJOUER: "🔄 Rejouer",
    BOUTON_REESSAYER: "🔄 Réessayer",
    BOUTON_CONTINUER: "Continuer l'aventure",

    numeroQuestion: (numero, total) => `Question ${numero} / ${total}`,

    CHOISIR_REPONSE: "⚠️ Choisis une réponse avant de valider.",
    BONNE_REPONSE: "✅ Bonne réponse !",
    MAUVAISE_REPONSE: "❌ Mauvaise réponse.",
    LE_SAVAIS_TU: "💡 Le savais-tu ?",

    NOUVEAU_NIVEAU: "Nouveau niveau !",
    FELICITATIONS: "Félicitations !",

    VICTOIRE_TITRE: "Félicitations !",
    VICTOIRE_TEXTE: "Tu as terminé cette aventure.",
    VICTOIRE_MESSAGE: "Merci d'avoir joué à QuizGN 🇬🇳.",

    DEFAITE_TITRE: "Oups…",
    DEFAITE_TEXTE: "Tu as perdu tous tes cauris.",
    DEFAITE_MESSAGE: "L'aventure s'arrête ici… pour cette fois.",

    CHARGEMENT: "Chargement des questions…",
    ERREUR_CHARGEMENT: "Les questions n'ont pas pu être chargées. Vérifie ta connexion puis recharge la page.",
    BANDEAU_TEST: "Version de test : certaines questions ne sont pas encore validées. Signale toute erreur !",
    SIGNALER: "⚠️ Signaler une erreur",
    SON_ACTIF: "🔊 Son",
    SON_COUPE: "🔇 Son coupé",
    messageSignalement: (q) =>
        "QuizGN – Erreur signalée\n" +
        `Question ${q.id} : ${q.question}\n` +
        `Réponse du jeu : ${q.choix[q.bonneReponse]}\n` +
        "Mon commentaire : ",

    LIBELLE_SCORE: "Score",
    LIBELLE_NIVEAU: "Niveau",
    ALT_CAURI: "Cauri"
});
