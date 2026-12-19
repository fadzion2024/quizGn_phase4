# QuizGN – Sprint 3.3 « Maquette » (version 3.3.0)

Livrée le 13 décembre 2026. Le jeu prend l'apparence de la maquette validée.

## Les nouveaux écrans

1. **Accueil** : logo QuizGN, les trois piliers (Apprends, Progresse, Relève le défi), bouton « Commencer l'aventure », bordures aux motifs textiles rouge, jaune, vert.
2. **Prénom** (première visite seulement) : le joueur écrit son prénom. Il est gardé sur son téléphone.
3. **Tableau de bord** : bandeau aux couleurs du drapeau, carte du joueur (initiales, prénom, meilleur niveau, meilleur résultat sur 20), parcours des 5 niveaux avec cadenas, gros bouton « Jouer au quiz », barre de navigation Accueil / Profil.
4. **Partie** : cauris en haut, réponses avec les lettres A, B, C, D, bouton « Quitter » avec confirmation.
5. **Fenêtre de correction** comme sur la maquette : grand ✓ vert ou ✕ rouge, « Bonne réponse ! » ou « Mauvaise réponse ! », la bonne réponse avec sa lettre, le commentaire et « 💡 Le savais-tu ? », le score et les cauris restants, bouton « Question suivante », lien « Signaler une erreur ».
6. **Fin de partie** : boutons « Rejouer » et « Tableau de bord ».
7. **Profil** : changer de prénom, couper le son, effacer sa progression (deux appuis pour confirmer).

## Améliorations demandées en cours de route

- En cas de défaite, la dernière correction s'affiche maintenant avant l'écran de fin (bouton « Voir le résultat »).
- La fenêtre de passage de niveau s'ouvre après la correction, et non plus par-dessus.
- Sur les petits téléphones, le bouton « Jouer au quiz » reste visible au-dessus de la barre de navigation.

## Ce qui change dans le code

- `index.html` réécrit autour des écrans de la maquette.
- Nouvelle feuille `css/theme.css` (remplace `layout.css`, `component.css` et `style.css`) ; `css/variables.css` reprend les couleurs du drapeau et de la maquette.
- Nouveaux modules : `js/interface/modale.js` (fenêtre de correction), `js/interface/tableau.js` (tableau de bord et profil), `js/moteur/profil.js` (prénom, initiales, meilleurs résultats), `js/services/stockage.js` (sauvegarde sur le téléphone).
- `assets/images/carte.jpg` retiré : image inutilisée, dont les droits n'étaient pas connus.

## Ce qui est sauvegardé sur le téléphone

Le prénom, le meilleur résultat, le meilleur niveau atteint en une partie et le nombre de parties. Rien n'est envoyé sur Internet. Le sprint 3.4 ajoutera l'XP cumulé, les badges et les jokers.

## Vérifications faites

- `node --check` sur tous les fichiers JS : aucune erreur.
- `node --test` : 27 tests sur 27 réussis (dont 4 nouveaux sur le profil).
- Parcours complet dans un navigateur au format téléphone (390 × 844 et 360 × 740) : accueil, prénom vide refusé, tableau de bord, partie de 20 questions avec les 4 passages de niveau, fenêtre fermée par la croix puis reprise, défaite avec « Voir le résultat », Quitter, changement de prénom, rechargement de la page (prénom et record retrouvés), effacement de la progression. Aucune erreur dans la console.

## Toujours prévu

- Sprint 3.4 (14–17 décembre) : 5 cauris, +15 XP par bonne réponse, niveaux sur l'XP cumulé, jokers 50/50 et Indice, badges, révision des questions ratées pour le niveau Sage. Le tableau de bord affichera alors l'XP, comme sur la maquette.
- Illustration de Conakry et avatar dessiné de la maquette : il faut les fichiers sources (point ouvert du cahier des charges).

---

# QuizGN – Sprint 3.2 « Données » (version 3.2.0)

Livrée le 9 décembre 2026. Répond aux premiers retours du groupe de testeurs.

## Ce que les testeurs vont voir

| Retour des testeurs | Réponse dans la 3.2 |
| --- | --- |
| « Les 19 questions se répètent, il en faut davantage » | Les 200 questions de la banque V3 sont jouables. Chaque partie tire 20 questions au hasard, rangées de la plus facile à la plus difficile. Deux parties de suite ne se ressemblent plus. |
| « Les réponses mettent du temps à arriver et tombent à côté » | Sur téléphone, la correction s'affichait sous l'écran : il fallait descendre pour la voir. La page défile maintenant toute seule jusqu'à la correction. La bonne réponse s'affiche en vert sur les boutons, la réponse fausse en rouge. |
| « Il faut travailler le son sur chaque réponse » | Effets sonores africains : calebasse au choix d'une réponse, balafon qui monte (bonne réponse) ou descend (mauvaise), cauris qui tombent, djembé au passage de niveau, djembé et balafon à la victoire, kora à la défaite. Un bouton « 🔊 Son » permet de couper le son ; le réglage est gardé. |

Autres nouveautés visibles :
- Un bandeau « Version de test » rappelle que des questions ne sont pas encore validées.
- Un lien « ⚠️ Signaler une erreur » sous chaque correction ouvre WhatsApp avec un message déjà rempli (identifiant, question, réponse du jeu). Le testeur choisit le groupe et ajoute son commentaire.

## Ce qui change dans le code

- Les questions ne sont plus écrites dans le code : elles sont dans `data/fr/` (un fichier par niveau, 40 questions chacun).
- `outils/convertir-banque.py` transforme le classeur Excel de la banque en fichiers JSON.
- `outils/verifier-questions.js` contrôle les fichiers : identifiants uniques, 4 choix différents, bonne réponse valide, statut connu.
- `js/moteur/banque.js` : contrôle des questions et tirage d'une partie.
- `js/services/questions.js` charge les fichiers ; si un fichier manque, l'accueil affiche un message clair au lieu de rester bloqué.
- `js/services/son.js` : sons fabriqués par le navigateur, sans aucun fichier à télécharger (le jeu reste léger).
- `js/config.js` : nouveaux réglages `MODE_TEST` et `QUESTIONS_PAR_PARTIE`.

## Mode test et mise en ligne publique

`MODE_TEST: true` (réglage actuel) : le jeu propose toutes les questions sauf celles marquées « À corriger » ou « Rejetée », et affiche le bandeau.
Pour la version publique du 25 décembre : passer `MODE_TEST` à `false` dans `js/config.js`. Seules les questions au statut « Validée » seront alors jouées.

## Mettre à jour les questions

1. L'équipe travaille dans le classeur Excel de la banque (statuts : « À valider », « Validée », « À corriger », « Rejetée »).
2. Conversion : `python outils/convertir-banque.py QuizGN_Banque_Questions_V3.xlsx` (ou envoyer le classeur à Claude).
3. Contrôle : `node outils/verifier-questions.js` (ajouter `--production` avant la mise en ligne publique).
4. Envoyer le dossier `data/fr/` sur GitHub.

## Vérifications faites

- `node --check` sur tous les fichiers JS : aucune erreur.
- `node --test` : 23 tests sur 23 réussis (dont 8 nouveaux sur la banque et le tirage).
- `node outils/verifier-questions.js` : 200 questions, aucun problème.
- Dans un navigateur au format téléphone (390 × 760) : partie de 20 questions sans doublon avec les 4 passages de niveau, défaite après 3 erreurs, bouton « Question suivante » visible sans faire défiler, lien WhatsApp correct, son coupé puis rétabli, message d'erreur si un fichier de questions manque. Aucune erreur dans la console.

## Toujours prévu plus tard

- 5 cauris, XP cumulé, jokers, badges, sauvegarde : sprint 3.4.
- Écrans de la maquette (accueil, prénom, tableau de bord, fenêtres de réponse) : sprint 3.3.
- Avec 3 cauris et des questions de plus en plus difficiles, les parties de 20 questions sont exigeantes. Le passage à 5 cauris au sprint 3.4 rééquilibrera.

---

# QuizGN – Version 3.1.1 « Questionnaire de test »

Livrée le 6 décembre 2026, pour le groupe de testeurs.

- Les 7 anciennes questions sont remplacées par les 19 questions du fichier « Bank_de_test.xlsx » (niveau Curieux, banque V3).
- Après chaque réponse, l'anecdote « 💡 Le savais-tu ? » s'affiche sous le commentaire.
- Avec 19 questions, tous les niveaux sont maintenant atteignables dans une partie (Sage de la Cité à 10 bonnes réponses).
- Vérifications : `node --check` sans erreur, 15 tests sur 15, partie complète 19/19 et défaite jouées dans un navigateur, aucune erreur dans la console.

---

# QuizGN – Sprint 3.1 « Fondations »

Version 3.1.0 · livrée le 6 décembre 2026 · base : dépôt `fadzion2024/quizGn` (21 septembre 2026)

Le jeu se joue comme avant. Ce sprint réorganise le code pour que les sprints suivants (questions, maquette, XP, hors ligne) reposent sur une base saine.

## À savoir avant de tester

Le code utilise maintenant les **modules JavaScript**. Un double-clic sur `index.html` ne suffit plus : le navigateur bloque les modules ouverts comme fichiers locaux.

- **En ligne (GitHub Pages)** : rien à faire, cela fonctionne directement.
- **Sur l'ordinateur** : ouvrir le dossier dans VS Code et lancer l'extension « Live Server » (clic droit sur `index.html` › *Open with Live Server*).

## Ce qui change dans le code

| Avant | Maintenant |
| --- | --- |
| 7 fichiers JS chargés à la suite, qui partagent des variables globales (`score`, `cauris`, `niveau`…) | Modules ES : chaque fichier importe ce dont il a besoin ; aucune variable globale |
| L'état du jeu est dispersé dans plusieurs fichiers | Un seul état, créé dans `js/etat.js` |
| Les règles chiffrées sont écrites en dur (3 cauris à deux endroits, seuils dans `progression.js`) | Toutes les règles sont dans `js/config.js` |
| Les textes sont mêlés au code | Tous les textes sont dans `js/langues/fr.js` (prêt pour l'anglais) |
| Le calcul et l'affichage sont mélangés | `js/moteur/` calcule, `js/interface/` affiche |
| Mélange avec `sort(() => Math.random() - 0.5)`, biaisé | Mélange de Fisher-Yates, équitable |
| Aucun test | 15 tests automatiques du moteur (`node --test`) |

## Nouvelle organisation des fichiers

```text
index.html
package.json              commande de test
CHANGEMENTS.md            cette note
css/                      reset, variables, layout, component, style
js/
├── main.js               point d'entrée : relie les boutons au moteur
├── config.js             règles chiffrées (cauris, points, niveaux)
├── etat.js               état unique de la partie
├── langues/fr.js         textes de l'interface
├── moteur/               quiz.js, progression.js, melange.js (aucun accès à la page)
├── interface/            ecrans.js, feedback.js (affichage seulement)
└── services/questions.js les questions
tests/moteur.test.js      tests du moteur
assets/                   logo, carte, icônes de cauris
```

Fichiers supprimés : `js/app.js`, `js/cauris.js`, `js/score.js`, `js/progression.js`, `js/feedback.js`, `js/quiz.js`, `js/questions.js` (leur contenu est repris dans les nouveaux fichiers), et `script.js` (ancien prototype à base de `prompt()`, plus utilisé).

## Corrections

**Contenu**
- Question sur la monnaie : la bonne réponse était « Guinée Nouveau Franc », ce qui est faux. Elle est maintenant « Le franc guinéen » (code GNF). Le « ? ? » en double est retiré.
- Fautes corrigées : « composéec », « antartique », « tchad », « Sage de la cité ».
- Chaque question a maintenant un identifiant qui correspond à la banque V3 (`QGN-0001`…).

**Jeu**
- Après la perte du dernier cauri, le jeu s'arrête net et ne met plus à jour l'écran de question (garde `return` rétablie).
- Après validation, les réponses sont bloquées : on ne peut plus changer de choix.
- « Rejouer » et « Commencer » utilisent la même remise à zéro (le code était en double).
- Le message « choisis une réponse » est plus clair.

**Page**
- La page est déclarée en français (`lang="fr"`).
- Ordre des feuilles de style corrigé : `reset.css` en premier.
- La classe `.cache` masque maintenant à coup sûr, même les éléments stylés par identifiant.
- L'écran de fin a sa propre zone (`#ecranFin`) au lieu de remplacer le texte de la question.
- Les textes venant des questions sont insérés en texte simple, jamais comme du HTML.

**Poids**
- Retrait de `assets/icones/cauris.png` et de « ChatGPT Image 13 juil. 2026, 01_42_25.png » : 3 Mo d'images inutilisées. Le site passe d'environ 3,4 Mo à 0,3 Mo.

## Ce qui ne change pas encore (prévu plus tard)

- 3 cauris par partie et seuils de niveaux par partie : passage à 5 cauris et à l'XP cumulé au sprint 3.4.
- Le niveau Historien reste impossible à atteindre avec 7 questions : réglé au sprint 3.4.
- En cas de défaite, la dernière correction n'est pas visible avant l'écran de fin (comme avant) : à revoir avec les écrans de la maquette au sprint 3.3.
- 7 questions seulement : la banque V3 validée arrive au sprint 3.2.

## Vérifications faites

- `node --check` sur tous les fichiers JS : aucune erreur.
- `node --test` : 15 tests sur 15 réussis.
- Parties complètes jouées dans un navigateur (Chromium, écran de téléphone 400 px) : victoire 7/7 avec passages Curieux › Citoyen › Guide touristique, défaite après 3 erreurs, Rejouer et Réessayer. Aucune erreur dans la console.

## Mettre en ligne

1. Dans le dépôt GitHub, supprimer les anciens fichiers listés plus haut.
2. Envoyer tout le contenu de ce dossier (Add file › Upload files).
3. Attendre une minute, puis ouvrir https://fadzion2024.github.io/quizGn/ et jouer une partie.
