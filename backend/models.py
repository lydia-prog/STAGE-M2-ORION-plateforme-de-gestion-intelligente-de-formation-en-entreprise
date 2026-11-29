from datetime import date
from sqlalchemy import Column, Integer, String, JSON, DateTime, ForeignKey, Date, text
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    nom = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False, default="apprenant")
    photo = Column(String(255), nullable=True)
    # Vérification par e-mail (code à 6 chiffres)
    is_verified = Column(Integer, nullable=False, default=0)
    verification_code = Column(String(6), nullable=True)
    code_expiration = Column(DateTime, nullable=True)
    # Informations du profil apprenant
    service = Column(String(50), nullable=True)
    telephone = Column(String(20), nullable=True)
    ville = Column(String(100), nullable=True)
    niveau = Column(String(30), nullable=True)
    bio = Column(String(300), nullable=True)


class Quiz(Base):
    __tablename__ = "quizzes"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    titre = Column(String(255), nullable=False)
    contenu_source = Column(String(5000), nullable=True)
    questions = Column(JSON, nullable=False)
    date_creation = Column(DateTime, nullable=False, server_default=text("CURRENT_TIMESTAMP"))


class Formation(Base):
    __tablename__ = "formation"

    id_formation = Column(Integer, primary_key=True, index=True, autoincrement=True)
    titre = Column(String(200), nullable=False)
    description = Column(String(5000), nullable=True)
    type = Column(String(50), nullable=False, default="Interne")
    duree = Column(Integer, nullable=False, default=0)
    statut = Column(String(50), nullable=False, default="Inactive")
    places_totales = Column(Integer, nullable=False, default=0)
    places_prises = Column(Integer, nullable=False, default=0)
    manager_id = Column(Integer, nullable=True)
    image = Column(String(255), nullable=True)
    date_creation = Column(DateTime, nullable=False, server_default=text("CURRENT_TIMESTAMP"))


class InscriptionFormation(Base):
    __tablename__ = "inscription_formation"

    id_inscription = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    id_formation = Column(Integer, ForeignKey("formation.id_formation"), nullable=False)
    date_inscription = Column(DateTime, nullable=False, server_default=text("CURRENT_TIMESTAMP"))
    statut = Column(String(20), nullable=False, default="en_attente")
    progression = Column(Integer, nullable=False, default=0)
    disponibilite = Column(String(20), nullable=True)
    date_debut_souhaitee = Column(Date, nullable=True)
    motivation = Column(String(1000), nullable=True)


class Evaluation(Base):
    __tablename__ = "evaluation"

    id_evaluation = Column(Integer, primary_key=True, index=True, autoincrement=True)
    titre = Column(String(255), nullable=False)
    description = Column(String(5000), nullable=True)
    id_formation = Column(Integer, ForeignKey("formation.id_formation"), nullable=True)
    duree_minutes = Column(Integer, nullable=True)
    # Note minimale de réussite sur 20 (la note de l'apprenant est calculée sur /20)
    note_min_reussite = Column(Integer, nullable=False, default=10)
    statut = Column(String(50), nullable=False, default="brouillon")
    created_by = Column(Integer, nullable=True)
    date_creation = Column(DateTime, nullable=False, server_default=text("CURRENT_TIMESTAMP"))


class QuestionEvaluation(Base):
    __tablename__ = "question_evaluation"

    id_question = Column(Integer, primary_key=True, index=True, autoincrement=True)
    id_evaluation = Column(Integer, ForeignKey("evaluation.id_evaluation"), nullable=False)
    enonce = Column(String(2000), nullable=False)
    # "qcm" ou "ouverte"
    type_question = Column(String(50), nullable=False, default="choix_unique")
    points = Column(Integer, nullable=False, default=1)
    ordre = Column(Integer, nullable=False, default=0)
    # Réponse attendue (utilisée pour les questions ouvertes)
    reponse_attendue = Column(String(2000), nullable=True)


class OptionQuestion(Base):
    __tablename__ = "option_question"

    id_option = Column(Integer, primary_key=True, index=True, autoincrement=True)
    id_question = Column(Integer, ForeignKey("question_evaluation.id_question"), nullable=False)
    texte_option = Column(String(500), nullable=False)
    est_correcte = Column(Integer, nullable=False, default=0)
    ordre = Column(Integer, nullable=False, default=0)


class ResultatEvaluation(Base):
    __tablename__ = "resultat_evaluation"

    id_resultat = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    id_evaluation = Column(Integer, ForeignKey("evaluation.id_evaluation"), nullable=False)
    note = Column(Integer, nullable=False, default=0)
    reussite = Column(Integer, nullable=False, default=0)
    date_passage = Column(DateTime, nullable=False, server_default=text("CURRENT_TIMESTAMP"))


class ReponseApprenant(Base):
    __tablename__ = "reponse_apprenant"

    id_reponse = Column(Integer, primary_key=True, index=True, autoincrement=True)
    id_resultat = Column(Integer, ForeignKey("resultat_evaluation.id_resultat"), nullable=False)
    id_question = Column(Integer, ForeignKey("question_evaluation.id_question"), nullable=False)
    # Vide pour les questions ouvertes
    id_option = Column(Integer, ForeignKey("option_question.id_option"), nullable=True)
    # Réponse écrite pour les questions ouvertes
    reponse_texte = Column(String(2000), nullable=True)
    est_correcte = Column(Integer, nullable=False, default=0)


class Certification(Base):
    __tablename__ = "certifications"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    intitule = Column(String(255), nullable=False)
    date_obtention = Column(Date, nullable=True)
    fichier_pdf = Column(String(500), nullable=True)


class Notification(Base):
    __tablename__ = "notification"

    id_notification = Column(Integer, primary_key=True, index=True, autoincrement=True)
    destinataire_role = Column(String(50), nullable=True)
    destinataire_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    message = Column(String(255), nullable=False)
    lien = Column(String(255), nullable=True)
    lu = Column(Integer, nullable=False, default=0)
    date_creation = Column(DateTime, nullable=False, server_default=text("CURRENT_TIMESTAMP"))