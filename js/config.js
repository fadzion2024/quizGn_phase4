// =====================================
// config.js
// Rôle : toutes les règles chiffrées du jeu, au même endroit.
// Exporte : CONFIG
// Pour changer une règle (nombre de cauris, seuils des niveaux),
// on modifie ce fichier sans toucher à la logique du jeu.
// =====================================

export const CONFIG = Object.freeze({

    // Mode test : affiche aussi les questions « À valider » et un bandeau
    // « Version de test ». À passer à false pour la mise en ligne publique :
    // seules les questions « Validée » seront alors jouées.
    MODE_TEST: true,

    // Nombre de questions par partie.
    QUESTIONS_PAR_PARTIE: 20,

    // Fichiers de questions, du niveau le plus facile au plus difficile.
    DOSSIER_QUESTIONS: "data/fr",
    FICHIERS_QUESTIONS: Object.freeze([
        "curieux.json",
        "citoyen.json",
        "guide-touristique.json",
        "historien.json",
        "sage-de-la-cite.json"
    ]),
    ORDRE_NIVEAUX_QUESTIONS: Object.freeze([
        "curieux", "citoyen", "guide-touristique", "historien", "sage-de-la-cite"
    ]),

    // Nombre de cauris (vies) au début de chaque partie.
    // Passera à 5 au sprint 3.4, comme prévu dans le cahier des charges.
    CAURIS_DEPART: 3,

    // Points gagnés par bonne réponse.
    // Sera remplacé par l'XP (+15) au sprint 3.4.
    POINTS_PAR_BONNE_REPONSE: 1,

    // Niveaux et score minimum pour les atteindre, du plus bas au plus haut.
    // Seuils actuels conservés à l'identique ; ils seront remplacés
    // par des seuils en XP cumulé au sprint 3.4.
    NIVEAUX: Object.freeze([
        Object.freeze({ nom: "Curieux", seuil: 0 }),
        Object.freeze({ nom: "Citoyen", seuil: 3 }),
        Object.freeze({ nom: "Guide touristique", seuil: 5 }),
        Object.freeze({ nom: "Historien", seuil: 8 }),
        Object.freeze({ nom: "Sage de la Cité", seuil: 10 })
    ])
});
