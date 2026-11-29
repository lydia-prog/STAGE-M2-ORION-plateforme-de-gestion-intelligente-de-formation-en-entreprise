# seed_evaluations.py
# Crée une évaluation par formation, en appelant la vraie route POST /evaluations
# (les questions sont générées automatiquement par l'IA).
# Le backend doit être lancé : uvicorn main:app --reload
# Lancer : python seed_evaluations.py

import json
import time
import urllib.request
import urllib.error

from database import SessionLocal
from models import Formation, User

API = "http://localhost:8000"

DUREE_MINUTES = 20
NOTE_MIN_REUSSITE = 10      # note sur /20
STATUT_EVALUATION = "Active"  # change si ton formulaire utilise un autre statut
PAUSE_SECONDES = 5          # pause entre deux appels pour ne pas saturer l'IA


def appeler(methode, chemin, donnees=None):
    corps = json.dumps(donnees).encode("utf-8") if donnees is not None else None
    requete = urllib.request.Request(
        API + chemin,
        data=corps,
        method=methode,
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(requete, timeout=180) as reponse:
        return json.loads(reponse.read().decode("utf-8"))


def main():
    db = SessionLocal()
    try:
        formations = db.query(Formation).order_by(Formation.id_formation).all()
        admin = (
            db.query(User)
            .filter(User.role.in_(["admin", "Admin", "rh", "RH", "manager"]))
            .first()
        )
        admin_id = admin.id if admin else None
        liste = [(f.id_formation, f.titre, f.description) for f in formations]
    finally:
        db.close()

    # Évaluations déjà existantes (pour ne pas créer de doublons)
    try:
        existantes = appeler("GET", "/evaluations")
        deja = {e.get("id_formation") for e in existantes}
    except Exception as e:
        print("Impossible de lire /evaluations :", e)
        print("Vérifie que le backend est lancé (uvicorn main:app --reload).")
        return

    crees = 0
    for id_formation, titre, description in liste:
        if id_formation in deja:
            print(f"Déjà faite : {titre}")
            continue

        donnees = {
            "titre": f"Évaluation : {titre}",
            "description": f"Évaluation finale de la formation « {titre} ».",
            "id_formation": id_formation,
            "duree_minutes": DUREE_MINUTES,
            "note_min_reussite": NOTE_MIN_REUSSITE,
            "statut": STATUT_EVALUATION,
            "created_by": admin_id,
        }

        try:
            appeler("POST", "/evaluations", donnees)
            crees += 1
            print(f"Créée : {titre}")
        except urllib.error.HTTPError as e:
            print(f"Échec ({titre}) : {e.code} {e.read().decode('utf-8')[:300]}")
        except Exception as e:
            print(f"Échec ({titre}) : {e}")

        time.sleep(PAUSE_SECONDES)

    print(f"Terminé : {crees} évaluation(s) créée(s).")


if __name__ == "__main__":
    main()