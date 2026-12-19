"""
outils/convertir-banque.py
Rôle : convertir le classeur Excel de la banque (onglet « Banque ») en
fichiers JSON lus par le jeu : data/fr/curieux.json, citoyen.json, etc.

Utilisation (depuis le dossier du projet) :
    python outils/convertir-banque.py chemin/vers/QuizGN_Banque_Questions.xlsx

Toutes les questions sont exportées avec leur statut. Le jeu choisit
ensuite lesquelles afficher (voir MODE_TEST dans js/config.js) :
  - mode test       : toutes, sauf « Rejetée » et « À corriger » ;
  - mode production : seulement « Validée ».
Nécessite : pip install openpyxl
"""
import json, sys, unicodedata
from pathlib import Path
from openpyxl import load_workbook

NIVEAUX = ["Curieux", "Citoyen", "Guide touristique", "Historien", "Sage de la Cité"]
DOMAINES = {"Guinée": "guinee", "Afrique": "afrique", "Monde": "monde"}

def slug(texte):
    t = unicodedata.normalize("NFD", texte).encode("ascii", "ignore").decode().lower()
    return "-".join(t.replace("’", " ").replace("'", " ").split())

def statut_normalise(valeur):
    v = (valeur or "").strip().lower()
    if v in ("validée", "validee", "valide"): return "validee"
    if v in ("à corriger", "a corriger"): return "a-corriger"
    if v in ("rejetée", "rejetee"): return "rejetee"
    return "a-valider"   # « À valider », « valider », vide…

def main(chemin):
    wb = load_workbook(chemin, data_only=True)
    ws = wb["Banque"] if "Banque" in wb.sheetnames else wb.active
    entetes = [str(c.value).strip() if c.value else "" for c in ws[1]]
    col = {nom: i for i, nom in enumerate(entetes)}
    par_niveau = {n: [] for n in NIVEAUX}
    erreurs = []
    for num, ligne in enumerate(ws.iter_rows(min_row=2, values_only=True), start=2):
        if not ligne[col["ID"]]:
            continue
        g = lambda nom: (str(ligne[col[nom]]).strip() if col.get(nom) is not None and ligne[col[nom]] is not None else "")
        niveau = g("Niveau")
        if niveau not in par_niveau:
            erreurs.append(f"ligne {num} : niveau inconnu « {niveau} »"); continue
        lettre = g("Bonne réponse").upper()
        if lettre not in ("A", "B", "C", "D"):
            erreurs.append(f"ligne {num} : bonne réponse « {lettre} » invalide"); continue
        par_niveau[niveau].append({
            "id": g("ID"),
            "niveau": slug(niveau),
            "domaine": DOMAINES.get(g("Domaine"), slug(g("Domaine"))),
            "theme": slug(g("Thème")),
            "question": g("Question"),
            "choix": [g("Choix A"), g("Choix B"), g("Choix C"), g("Choix D")],
            "bonneReponse": "ABCD".index(lettre),
            "indice": g("Indice (joker)"),
            "commentaire": g("Commentaire"),
            "savaisTu": g("Le savais-tu ?"),
            "source": g("Source suggérée"),
            "statut": statut_normalise(g("Statut")),
            "valideePar": g("Validé par"),
        })
    sortie = Path("data/fr"); sortie.mkdir(parents=True, exist_ok=True)
    for niveau, questions in par_niveau.items():
        fichier = sortie / f"{slug(niveau)}.json"
        fichier.write_text(json.dumps(questions, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{fichier} : {len(questions)} questions")
    for e in erreurs: print("ERREUR", e)
    return 1 if erreurs else 0

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(__doc__); sys.exit(2)
    sys.exit(main(sys.argv[1]))
