# seed_formations.py
# 1) Supprime les anciennes formations, évaluations, inscriptions et résultats
# 2) Ajoute les vraies formations d'ORION SARL (3 services + formations communes)
# Lancer une seule fois : python seed_formations.py

from sqlalchemy import text
from database import SessionLocal
from models import Formation, User

# Change cette valeur si ton formulaire utilise un autre type
TYPE_PAR_DEFAUT = "En ligne"

# Mets True pour effacer aussi les certifications et les notifications
SUPPRIMER_CERTIFICATIONS_ET_NOTIFICATIONS = False

# Ordre important : d'abord les tables qui dépendent des autres
TABLES_A_VIDER = [
    "reponse_apprenant",
    "resultat_evaluation",
    "option_question",
    "question_evaluation",
    "evaluation",
    "inscription_formation",
    "formation",
]

if SUPPRIMER_CERTIFICATIONS_ET_NOTIFICATIONS:
    TABLES_A_VIDER = ["certifications", "notification"] + TABLES_A_VIDER

FORMATIONS = [
    # ---------- Service BTP ----------
    ("Sécurité sur les chantiers", 12,
     "Règles de sécurité, port des équipements de protection et prévention des accidents sur les chantiers de bâtiment et de travaux publics (BTP)."),
    ("Lecture de plans de bâtiment", 16,
     "Lire et comprendre les plans d'architecture et de structure pour la conception de bâtiments (BTP)."),
    ("Conduite et suivi de chantier", 20,
     "Organiser, planifier et suivre les travaux d'un chantier de construction, gérer les équipes et les délais (BTP)."),
    ("Maintenance routière", 16,
     "Techniques d'entretien et de réhabilitation des routes pour garantir leur sécurité et leur durabilité (BTP, travaux publics)."),
    ("Métré et estimation des coûts BTP", 14,
     "Calculer les quantités de matériaux et estimer le coût d'un projet de construction (BTP)."),
    ("Normes techniques et environnementales du BTP", 10,
     "Respect des normes de construction et de protection de l'environnement dans les travaux publics (BTP)."),

    # ---------- Service Services numériques ----------
    ("Développement web avec React", 30,
     "Créer des sites web et des applications web modernes avec React et Tailwind CSS (services numériques, informatique)."),
    ("Développement d'applications mobiles", 30,
     "Concevoir des applications mobiles pour les clients de l'entreprise (services numériques, informatique)."),
    ("Cyber Sécurité", 20,
     "Protéger les données, les comptes et les systèmes informatiques contre les attaques (services numériques, informatique)."),
    ("Bases de données MySQL", 16,
     "Concevoir et interroger une base de données relationnelle avec SQL (services numériques, informatique)."),
    ("Transformation numérique des entreprises", 12,
     "Accompagner les clients vers l'adoption des technologies modernes et la digitalisation (services numériques)."),
    ("API et backend avec FastAPI", 24,
     "Construire le côté serveur d'une application web avec Python et FastAPI (services numériques, informatique)."),

    # ---------- Service Achats et ventes de produits et matériels ----------
    ("Techniques de vente", 12,
     "Accueillir le client, présenter les produits et conclure une vente de matériels pour particuliers et entreprises (achats et ventes)."),
    ("Gestion des stocks et approvisionnement", 16,
     "Suivre le stock de matériels BTP et informatiques, passer les commandes aux fournisseurs (achats et ventes)."),
    ("Relation client et service après-vente", 10,
     "Écouter les besoins du client, traiter les réclamations et fidéliser la clientèle (achats et ventes)."),
    ("Négociation avec les fournisseurs", 10,
     "Négocier les prix, les délais et la qualité des achats de matériels (achats et ventes)."),
    ("Comptabilité commerciale de base", 14,
     "Tenir les factures, les paiements et le suivi des achats et des ventes (achats et ventes)."),
    ("Logistique et livraison de matériels", 10,
     "Organiser le transport et la livraison des produits vers les chantiers et les clients (achats et ventes)."),

    # ---------- Formations pour tous les services ----------
    ("Communication professionnelle", 8,
     "Bien communiquer à l'écrit et à l'oral avec ses collègues et ses clients (tous les services)."),
    ("Bureautique : Word, Excel, PowerPoint", 12,
     "Utiliser les outils bureautiques pour rédiger, calculer et présenter (tous les services)."),
    ("Gestion du temps et organisation du travail", 6,
     "Planifier ses tâches et respecter les délais (tous les services)."),
]


def vider_tables(db):
    db.execute(text("SET FOREIGN_KEY_CHECKS = 0"))
    for table in TABLES_A_VIDER:
        try:
            db.execute(text(f"TRUNCATE TABLE `{table}`"))
            print(f"Vidée : {table}")
        except Exception as e:
            print(f"Ignorée ({table}) : {e}")
    db.execute(text("SET FOREIGN_KEY_CHECKS = 1"))
    db.commit()


def ajouter_formations(db):
    manager = (
        db.query(User)
        .filter(User.role.in_(["rh", "RH", "admin", "Admin", "manager"]))
        .first()
    )
    manager_id = manager.id if manager else None

    for titre, duree, description in FORMATIONS:
        db.add(Formation(
            titre=titre,
            description=description,
            type=TYPE_PAR_DEFAUT,
            duree=duree,
            statut="Active",
            places_totales=30,
            places_prises=0,
            manager_id=manager_id,
        ))
    db.commit()
    print(f"Terminé : {len(FORMATIONS)} formations ajoutées.")


def main():
    db = SessionLocal()
    try:
        vider_tables(db)
        ajouter_formations(db)
    except Exception as e:
        db.rollback()
        print("Erreur :", e)
    finally:
        db.close()


if __name__ == "__main__":
    main()