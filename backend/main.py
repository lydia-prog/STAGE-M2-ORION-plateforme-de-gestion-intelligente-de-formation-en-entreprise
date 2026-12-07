from dotenv import load_dotenv
load_dotenv()

import asyncio
import os
import random
import re
import threading
import uuid
from datetime import date, datetime, timedelta
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import func  # NOUVEAU (RH)
from sqlalchemy.orm import Session
from pydantic import BaseModel
import bcrypt

from database import engine, get_db
import models
import schemas
from routers import ai
from qcm_auto import creer_questions_auto
from recommandation import recommander
from banque_questions import questions_par_defaut
from ia_evaluation import generer_evaluation_questions, corriger_reponse_ouverte
from email_service import (
    generer_code,
    envoyer_code,
    envoyer_demande_recue,
    envoyer_inscription_validee,
    envoyer_inscription_refusee,
    envoyer_nouvelle_demande_rh,  # NOUVEAU (RH)
)
from assistant import repondre_assistant

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="SmartTrain - Gestion intelligente de formation")

# --- CONFIGURATION CORS POUR REACT ---
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
extra = os.getenv("CORS_ORIGINS", "")
origins += [o.strip().rstrip("/") for o in extra.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- DOSSIER DES IMAGES (formations) ---
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")
FORMATION_IMG_DIR = os.path.join(UPLOAD_DIR, "formations")
USER_IMG_DIR = os.path.join(UPLOAD_DIR, "users")
os.makedirs(FORMATION_IMG_DIR, exist_ok=True)
os.makedirs(USER_IMG_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

ALLOWED_IMAGE_EXT = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
MAX_IMAGE_SIZE = 2 * 1024 * 1024  # 2 Mo

# NOUVEAU : valeurs acceptées pour le profil apprenant
SERVICES_VALIDES = ["BTP", "Services numériques", "Achats et ventes"]
NIVEAUX_VALIDES = ["Débutant", "Intermédiaire", "Avancé"]


# NOUVEAU : représentation d'un utilisateur renvoyée au frontend (avec les infos du profil)
def user_dict(u):
    return {
        "id": u.id,
        "nom": u.nom,
        "email": u.email,
        "role": u.role,
        "photo": u.photo,
        "service": u.service,
        "telephone": u.telephone,
        "ville": u.ville,
        "niveau": u.niveau,
        "bio": u.bio,
    }


# --- Fonctions de hachage ---
def hash_password(password: str) -> str:
    pwd_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(pwd_bytes, salt)
    return hashed.decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

# --- Vérification par e-mail : génération et envoi du code ---
def generer_otp(user, db: Session):
    """Génère un code à 6 chiffres (valable 10 min) et l'envoie par e-mail."""
    user.verification_code = generer_code()
    user.code_expiration = datetime.now() + timedelta(minutes=10)
    db.commit()
    try:
        envoyer_code(user.email, user.verification_code)
    except Exception as e:
        print(f"[E-mail] échec de l'envoi : {e}")
        raise HTTPException(status_code=500, detail="Impossible d'envoyer l'e-mail de vérification.")

# --- E-mails d'inscription : envoi sans jamais faire échouer la route ---
def envoyer_email_securise(fonction, *args):
    """Appelle une fonction d'envoi d'e-mail. En cas d'échec, l'erreur est
    affichée dans la console et l'opération (inscription, validation...) reste valide."""
    try:
        fonction(*args)
    except Exception as e:
        print(f"[E-mail] échec de l'envoi : {e}")

# --- 1. ROUTE D'INSCRIPTION ---
@app.post("/register", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def register_apprenant(user: schemas.UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.email == user.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Cet email est déjà utilisé.")

    hashed_pwd = hash_password(user.password)

    new_user = models.User(
        nom=user.nom,
        email=user.email,
        hashed_password=hashed_pwd,
        role=user.role if user.role else "apprenant",
        is_verified=0,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    generer_otp(new_user, db)

    return new_user

# --- 2. ROUTE DE CONNEXION ---
@app.post("/login")
def login_apprenant(credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == credentials.email).first()

    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou mot de passe incorrect."
        )

    if not user.is_verified:
        generer_otp(user, db)
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Compte non vérifié. Un nouveau code a été envoyé par e-mail."
        )

    # MODIFIÉ : l'utilisateur renvoyé contient aussi service, téléphone, ville, niveau, bio
    return {
        "message": "Connexion réussie !",
        "user": user_dict(user)
    }

# --- 2bis. VERIFICATION PAR E-MAIL (code à 6 chiffres) ---
@app.post("/verify-otp")
def verify_otp(data: schemas.VerifyOTP, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == data.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")
    if not user.code_expiration or user.code_expiration < datetime.now():
        raise HTTPException(status_code=400, detail="Code expiré.")
    if user.verification_code != data.code:
        raise HTTPException(status_code=400, detail="Code incorrect.")

    user.is_verified = 1
    user.verification_code = None
    user.code_expiration = None
    db.commit()
    return {"message": "Compte vérifié."}


@app.post("/resend-otp")
def resend_otp(data: schemas.ResendOTP, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == data.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")
    generer_otp(user, db)
    return {"message": "Code renvoyé."}

# --- 2ter. MOT DE PASSE OUBLIE (code à 6 chiffres par e-mail) ---
class ForgotPasswordRequest(BaseModel):
    email: str

class ResetPasswordRequest(BaseModel):
    email: str
    code: str
    new_password: str

@app.post("/forgot-password")
def forgot_password(data: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == data.email).first()
    if user:
        user.verification_code = generer_code()
        user.code_expiration = datetime.now() + timedelta(minutes=10)
        db.commit()
        try:
            envoyer_code(
                user.email,
                user.verification_code,
                objet="Réinitialisation du mot de passe - SmartTrain",
                intro="Votre code de réinitialisation du mot de passe SmartTrain est",
            )
        except Exception as e:
            print(f"[E-mail] échec de l'envoi : {e}")
    # Même réponse que l'e-mail existe ou non (ne révèle pas les comptes existants)
    return {"message": "Si cet e-mail existe, un code vient d'être envoyé."}


@app.post("/reset-password")
def reset_password(data: ResetPasswordRequest, db: Session = Depends(get_db)):
    if len(data.new_password) < 6:
        raise HTTPException(status_code=400, detail="Le mot de passe doit contenir au moins 6 caractères.")

    user = db.query(models.User).filter(models.User.email == data.email).first()
    if (
        not user
        or not user.verification_code
        or not user.code_expiration
        or user.code_expiration < datetime.now()
        or user.verification_code != data.code
    ):
        raise HTTPException(status_code=400, detail="Code invalide ou expiré.")

    user.hashed_password = hash_password(data.new_password)
    user.is_verified = 1  # le code reçu par e-mail prouve que l'adresse est bien la sienne
    user.verification_code = None
    user.code_expiration = None
    db.commit()
    return {"message": "Mot de passe modifié. Vous pouvez vous connecter."}

# --- 3. ROUTE ADMIN : LISTER TOUS LES UTILISATEURS ---
# MODIFIÉ : renvoie aussi service, téléphone, ville, niveau, bio
@app.get("/admin/users/")
def get_all_users(db: Session = Depends(get_db)):
    users = db.query(models.User).all()
    return [user_dict(u) for u in users]

# --- 4. ROUTE ADMIN : CREER UN UTILISATEUR (avec mot de passe pour le login) ---
@app.post("/admin/users/", status_code=status.HTTP_201_CREATED)
def create_user_admin(user: schemas.UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.email == user.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Cet email est déjà utilisé.")

    hashed_pwd = hash_password(user.password)

    new_user = models.User(
        nom=user.nom,
        email=user.email,
        hashed_password=hashed_pwd,
        role=user.role if user.role else "employé",
        is_verified=1,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return user_dict(new_user)

# --- 5. ROUTE ADMIN : CHANGER LE ROLE D'UN UTILISATEUR ---
class RoleUpdate(BaseModel):
    role: str

@app.put("/admin/users/{user_id}")
def update_user_role(user_id: int, payload: RoleUpdate, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")

    user.role = payload.role
    db.commit()
    db.refresh(user)

    return user_dict(user)


# --- 5bis. PHOTO DE PROFIL D'UN UTILISATEUR ---
@app.post("/users/{user_id}/photo")
async def upload_user_photo(user_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")

    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_IMAGE_EXT or not (file.content_type or "").startswith("image/"):
        raise HTTPException(status_code=400, detail="Format d'image non autorisé (jpg, png, webp, gif).")

    contenu = await file.read()
    if len(contenu) > MAX_IMAGE_SIZE:
        raise HTTPException(status_code=400, detail="Image trop lourde (2 Mo maximum).")

    nom_fichier = f"{uuid.uuid4().hex}{ext}"
    with open(os.path.join(USER_IMG_DIR, nom_fichier), "wb") as f:
        f.write(contenu)

    _supprimer_fichier_image(user.photo)
    user.photo = f"/uploads/users/{nom_fichier}"
    db.commit()
    db.refresh(user)
    return user_dict(user)


@app.delete("/users/{user_id}/photo")
def delete_user_photo(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")

    _supprimer_fichier_image(user.photo)
    user.photo = None
    db.commit()
    db.refresh(user)
    return user_dict(user)


# --- 5ter. NOUVEAU : PROFIL D'UN UTILISATEUR (lecture + modification) ---

@app.get("/users/{user_id}")
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")
    return user_dict(user)


@app.put("/users/{user_id}/profil")
def update_profil(user_id: int, data: schemas.ProfilUpdate, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")

    telephone = (data.telephone or "").strip()
    ville = (data.ville or "").strip()
    niveau = (data.niveau or "").strip()
    service = (data.service or "").strip()
    bio = (data.bio or "").strip()

    if telephone and not re.fullmatch(r"[0-9+\s().-]{6,20}", telephone):
        raise HTTPException(status_code=400, detail="Numéro de téléphone invalide.")
    if niveau and niveau not in NIVEAUX_VALIDES:
        raise HTTPException(status_code=400, detail="Niveau invalide.")
    if service and service not in SERVICES_VALIDES:
        raise HTTPException(status_code=400, detail="Service invalide.")
    if len(ville) > 100:
        raise HTTPException(status_code=400, detail="Ville trop longue (100 caractères maximum).")
    if len(bio) > 300:
        raise HTTPException(status_code=400, detail="Bio trop longue (300 caractères maximum).")

    user.telephone = telephone or None
    user.ville = ville or None
    user.niveau = niveau or None
    user.service = service or None
    user.bio = bio or None

    db.commit()
    db.refresh(user)
    return user_dict(user)


# --- 6. ROUTES ADMIN : FORMATIONS (catalogue) ---

@app.get("/formations", response_model=list[schemas.FormationResponse])
def get_formations(db: Session = Depends(get_db)):
    return db.query(models.Formation).all()


@app.get("/formations/{id_formation}", response_model=schemas.FormationResponse)
def get_formation(id_formation: int, db: Session = Depends(get_db)):
    formation = db.query(models.Formation).filter(models.Formation.id_formation == id_formation).first()
    if not formation:
        raise HTTPException(status_code=404, detail="Formation introuvable.")
    return formation


@app.post("/formations", response_model=schemas.FormationResponse, status_code=status.HTTP_201_CREATED)
def create_formation(formation: schemas.FormationCreate, db: Session = Depends(get_db)):
    new_formation = models.Formation(**formation.dict())
    db.add(new_formation)
    db.commit()
    db.refresh(new_formation)
    return new_formation


@app.put("/formations/{id_formation}", response_model=schemas.FormationResponse)
def update_formation(id_formation: int, payload: schemas.FormationUpdate, db: Session = Depends(get_db)):
    formation = db.query(models.Formation).filter(models.Formation.id_formation == id_formation).first()
    if not formation:
        raise HTTPException(status_code=404, detail="Formation introuvable.")

    for field, value in payload.dict().items():
        setattr(formation, field, value)

    db.commit()
    db.refresh(formation)
    return formation


@app.delete("/formations/{id_formation}", status_code=status.HTTP_204_NO_CONTENT)
def delete_formation(id_formation: int, db: Session = Depends(get_db)):
    formation = db.query(models.Formation).filter(models.Formation.id_formation == id_formation).first()
    if not formation:
        raise HTTPException(status_code=404, detail="Formation introuvable.")

    _supprimer_fichier_image(formation.image)
    db.delete(formation)
    db.commit()
    return None

def _supprimer_fichier_image(chemin_relatif):
    """Supprime un fichier image uploadé (formation ou utilisateur), s'il existe."""
    if not chemin_relatif:
        return
    relatif = chemin_relatif.replace("/uploads/", "", 1).lstrip("/")
    chemin = os.path.normpath(os.path.join(UPLOAD_DIR, relatif))
    if chemin.startswith(UPLOAD_DIR + os.sep) and os.path.isfile(chemin):
        os.remove(chemin)


@app.post("/formations/{id_formation}/image", response_model=schemas.FormationResponse)
async def upload_formation_image(id_formation: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    formation = db.query(models.Formation).filter(models.Formation.id_formation == id_formation).first()
    if not formation:
        raise HTTPException(status_code=404, detail="Formation introuvable.")

    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_IMAGE_EXT or not (file.content_type or "").startswith("image/"):
        raise HTTPException(status_code=400, detail="Format d'image non autorisé (jpg, png, webp, gif).")

    contenu = await file.read()
    if len(contenu) > MAX_IMAGE_SIZE:
        raise HTTPException(status_code=400, detail="Image trop lourde (2 Mo maximum).")

    nom_fichier = f"{uuid.uuid4().hex}{ext}"
    with open(os.path.join(FORMATION_IMG_DIR, nom_fichier), "wb") as f:
        f.write(contenu)

    _supprimer_fichier_image(formation.image)
    formation.image = f"/uploads/formations/{nom_fichier}"
    db.commit()
    db.refresh(formation)
    return formation


@app.delete("/formations/{id_formation}/image", response_model=schemas.FormationResponse)
def delete_formation_image(id_formation: int, db: Session = Depends(get_db)):
    formation = db.query(models.Formation).filter(models.Formation.id_formation == id_formation).first()
    if not formation:
        raise HTTPException(status_code=404, detail="Formation introuvable.")

    _supprimer_fichier_image(formation.image)
    formation.image = None
    db.commit()
    db.refresh(formation)
    return formation


# --- 6bis. ROUTES APPRENANT : INSCRIPTIONS AUX FORMATIONS ---

def formation_active_de(db: Session, user_id: int):
    """RÈGLE : un apprenant « en formation » ne peut pas s'inscrire à nouveau.
    Renvoie l'inscription qui bloque, ou None si l'apprenant est libre.
    Il est bloqué s'il a :
      - une demande en attente de validation RH, ou
      - une formation en cours qu'il n'a pas encore terminée
        (formation terminée = certification obtenue pour cette formation)."""
    inscriptions = db.query(models.InscriptionFormation).filter(
        models.InscriptionFormation.user_id == user_id,
        models.InscriptionFormation.statut.in_(["en_attente", "en_cours"])
    ).all()

    for ins in inscriptions:
        if ins.statut == "en_attente":
            return ins

        # statut en_cours : terminée seulement si la certification existe
        formation = db.query(models.Formation).filter(
            models.Formation.id_formation == ins.id_formation
        ).first()
        if not formation:
            continue
        certifie = db.query(models.Certification).filter(
            models.Certification.user_id == user_id,
            models.Certification.intitule == formation.titre
        ).first()
        if not certifie:
            return ins

    return None


@app.post("/formations/{id_formation}/inscrire", response_model=schemas.InscriptionFormationResponse, status_code=status.HTTP_201_CREATED)
def inscrire_formation(
    id_formation: int,
    payload: schemas.InscriptionRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    formation = db.query(models.Formation).filter(models.Formation.id_formation == id_formation).first()
    if not formation:
        raise HTTPException(status_code=404, detail="Formation introuvable.")

    if formation.places_prises >= formation.places_totales:
        raise HTTPException(status_code=400, detail="Formation complète.")

    # --- RÈGLE : un apprenant déjà en formation ne peut pas s'inscrire à nouveau ---
    if formation_active_de(db, payload.user_id):
        raise HTTPException(
            status_code=400,
            detail="Vous avez déjà une formation en cours ou une demande en attente. Terminez-la avant de vous inscrire à une nouvelle formation."
        )

    deja_inscrit = db.query(models.InscriptionFormation).filter(
        models.InscriptionFormation.user_id == payload.user_id,
        models.InscriptionFormation.id_formation == id_formation
    ).first()
    if deja_inscrit:
        raise HTTPException(status_code=400, detail="Déjà inscrit à cette formation.")

    new_inscription = models.InscriptionFormation(
        user_id=payload.user_id,
        id_formation=id_formation,
        disponibilite=payload.disponibilite,
        date_debut_souhaitee=payload.date_debut_souhaitee,
        motivation=payload.motivation,
    )
    db.add(new_inscription)
    db.commit()
    db.refresh(new_inscription)

    # --- Notification pour le RH ---
    employe = db.query(models.User).filter(models.User.id == payload.user_id).first()
    notification = models.Notification(
        destinataire_role="rh",
        message=f"{employe.nom} a demandé une inscription à la formation « {formation.titre} »",
        lien="/hr/assignments",
    )
    db.add(notification)
    db.commit()

    # --- E-mail de confirmation pour l'employé (demande reçue) ---
    if employe and employe.email:
        background_tasks.add_task(
            envoyer_email_securise,
            envoyer_demande_recue,
            employe.email,
            employe.nom,
            formation.titre,
        )

    # --- NOUVEAU (RH) : e-mail pour chaque responsable RH (demande à traiter) ---
    responsables = db.query(models.User).filter(func.lower(models.User.role) == "rh").all()
    for rh in responsables:
        if rh.email:
            background_tasks.add_task(
                envoyer_email_securise,
                envoyer_nouvelle_demande_rh,
                rh.email,
                rh.nom,
                employe.nom,
                formation.titre,
            )

    return new_inscription


@app.put("/inscriptions/{id_inscription}/valider", response_model=schemas.InscriptionFormationResponse)
def valider_inscription(
    id_inscription: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    inscription = db.query(models.InscriptionFormation).filter(
        models.InscriptionFormation.id_inscription == id_inscription
    ).first()
    if not inscription:
        raise HTTPException(status_code=404, detail="Demande d'inscription introuvable.")

    if inscription.statut != "en_attente":
        raise HTTPException(status_code=400, detail="Cette demande n'est plus en attente.")

    formation = db.query(models.Formation).filter(
        models.Formation.id_formation == inscription.id_formation
    ).first()
    if formation.places_prises >= formation.places_totales:
        raise HTTPException(status_code=400, detail="Formation complète, impossible de valider.")

    inscription.statut = "en_cours"
    formation.places_prises += 1
    db.commit()
    db.refresh(inscription)

    # --- Notification pour l'employé ---
    notification = models.Notification(
        destinataire_user_id=inscription.user_id,
        message=f"Votre inscription à la formation « {formation.titre} » a été validée.",
        lien="/demandes-inscription",
    )
    db.add(notification)
    db.commit()

    # --- E-mail pour l'employé (inscription validée) ---
    employe = db.query(models.User).filter(models.User.id == inscription.user_id).first()
    if employe and employe.email:
        background_tasks.add_task(
            envoyer_email_securise,
            envoyer_inscription_validee,
            employe.email,
            employe.nom,
            formation.titre,
        )

    return inscription


@app.put("/inscriptions/{id_inscription}/refuser", response_model=schemas.InscriptionFormationResponse)
def refuser_inscription(
    id_inscription: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    inscription = db.query(models.InscriptionFormation).filter(
        models.InscriptionFormation.id_inscription == id_inscription
    ).first()
    if not inscription:
        raise HTTPException(status_code=404, detail="Demande d'inscription introuvable.")

    if inscription.statut != "en_attente":
        raise HTTPException(status_code=400, detail="Cette demande n'est plus en attente.")

    formation = db.query(models.Formation).filter(
        models.Formation.id_formation == inscription.id_formation
    ).first()

    inscription.statut = "refusee"
    db.commit()
    db.refresh(inscription)

    # --- Notification pour l'employé ---
    notification = models.Notification(
        destinataire_user_id=inscription.user_id,
        message=f"Votre inscription à la formation « {formation.titre} » a été refusée.",
        lien="/demandes-inscription",
    )
    db.add(notification)
    db.commit()

    # --- E-mail pour l'employé (inscription refusée) ---
    employe = db.query(models.User).filter(models.User.id == inscription.user_id).first()
    if employe and employe.email:
        background_tasks.add_task(
            envoyer_email_securise,
            envoyer_inscription_refusee,
            employe.email,
            employe.nom,
            formation.titre,
        )

    return inscription


@app.get("/inscriptions/en-attente", response_model=list[schemas.InscriptionFormationResponse])
def get_inscriptions_en_attente(db: Session = Depends(get_db)):
    return db.query(models.InscriptionFormation).filter(
        models.InscriptionFormation.statut == "en_attente"
    ).all()


@app.get("/inscriptions", response_model=list[schemas.InscriptionFormationResponse])
def get_all_inscriptions(db: Session = Depends(get_db)):
    return db.query(models.InscriptionFormation).all()


@app.get("/users/{user_id}/inscriptions", response_model=list[schemas.InscriptionFormationResponse])
def get_user_inscriptions(user_id: int, db: Session = Depends(get_db)):
    return db.query(models.InscriptionFormation).filter(
        models.InscriptionFormation.user_id == user_id
    ).all()


@app.get("/formations/user/{user_id}", response_model=list[schemas.FormationResponse])
def get_formations_user(user_id: int, db: Session = Depends(get_db)):
    return (
        db.query(models.Formation)
        .join(models.InscriptionFormation, models.InscriptionFormation.id_formation == models.Formation.id_formation)
        .filter(models.InscriptionFormation.user_id == user_id)
        .all()
    )


# --- 6quater. QUESTIONS PAR DEFAUT SELON LA FORMATION (page admin des évaluations) ---

def texte_formation(db: Session, id_formation: int):
    """Titre + description de la formation, utilisés pour trouver le thème des questions."""
    formation = db.query(models.Formation).filter(
        models.Formation.id_formation == id_formation
    ).first()
    if not formation:
        return None
    return f"{formation.titre} {formation.description or ''}"


@app.get("/formations/{id_formation}/questions-par-defaut")
def get_questions_par_defaut(id_formation: int, db: Session = Depends(get_db)):
    formation = db.query(models.Formation).filter(
        models.Formation.id_formation == id_formation
    ).first()
    if not formation:
        raise HTTPException(status_code=404, detail="Formation introuvable.")

    texte = f"{formation.titre} {formation.description or ''}"

    # Gemini génère 10 QCM + 5 questions-réponses ; banque_questions en secours
    try:
        return generer_evaluation_questions(formation.titre, formation.description)
    except Exception as e:
        print(f"[Gemini] échec de la génération : {e}")
        return questions_par_defaut(texte)


# --- 6ter. ROUTES APPRENANT : FORMATIONS SELON LE SERVICE + RECOMMANDATION ---

# Formations actives du service de l'apprenant + celles marquées "Tous".
# Si l'apprenant n'a pas encore choisi son service, il ne voit que les formations "Tous".
def formations_du_service(db: Session, user):
    query = db.query(models.Formation).filter(models.Formation.statut == "Active")
    services = ["Tous"]
    if user and user.service:
        services.append(user.service)
    return query.filter(models.Formation.service.in_(services)).all()


# Catalogue de l'apprenant (utilisé par CourseCatalog)
@app.get("/users/{user_id}/catalogue", response_model=list[schemas.FormationResponse])
def get_catalogue_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    return formations_du_service(db, user)


# La recommandation se base sur le service de l'apprenant
@app.get("/users/{user_id}/recommandations")
def get_recommandations(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    formations = formations_du_service(db, user)

    inscriptions = db.query(models.InscriptionFormation.id_formation).filter(
        models.InscriptionFormation.user_id == user_id
    ).all()
    suivies_ids = [i[0] for i in inscriptions]

    recos = recommander(formations, suivies_ids)

    return [
        {
            "id_formation": f.id_formation,
            "titre": f.titre,
            "type": f.type,
            "duree": f.duree,
            "description": f.description,
            "image": f.image,
        }
        for f in recos
    ]


# --- 7. ROUTES ADMIN : EVALUATIONS ---

@app.get("/evaluations", response_model=list[schemas.EvaluationResponse])
def get_evaluations(db: Session = Depends(get_db)):
    return db.query(models.Evaluation).all()


@app.get("/users/{user_id}/evaluations", response_model=list[schemas.EvaluationResponse])
def get_user_evaluations(user_id: int, db: Session = Depends(get_db)):
    return (
        db.query(models.Evaluation)
        .join(models.InscriptionFormation, models.InscriptionFormation.id_formation == models.Evaluation.id_formation)
        .filter(
            models.InscriptionFormation.user_id == user_id,
            models.InscriptionFormation.statut == "en_cours"
        )
        .all()
    )


# Empêche deux requêtes simultanées de générer les questions en double
_verrou_questions = threading.Lock()


def completer_questions(db: Session, evaluation, type_voulu: str):
    """Génère automatiquement les questions manquantes ("qcm" ou "ouverte")
    d'une évaluation, la première fois qu'un apprenant ouvre ce mode."""

    def compter():
        q = db.query(models.QuestionEvaluation).filter(
            models.QuestionEvaluation.id_evaluation == evaluation.id_evaluation
        )
        if type_voulu == "ouverte":
            return q.filter(models.QuestionEvaluation.type_question == "ouverte").count()
        return q.filter(models.QuestionEvaluation.type_question != "ouverte").count()

    if compter() > 0:
        return

    with _verrou_questions:
        # Termine la transaction en cours pour voir les questions
        # qu'une autre requête vient peut-être d'ajouter
        db.commit()
        if compter() > 0:
            return

        texte = None
        if evaluation.id_formation:
            texte = texte_formation(db, evaluation.id_formation)
        if texte is None:
            texte = evaluation.titre

        try:
            liste = generer_evaluation_questions(evaluation.titre, texte)
        except Exception as e:
            print(f"[Gemini] échec de la génération : {e}")
            liste = questions_par_defaut(texte)

        # On ne garde que le type manquant (on ne touche pas aux questions existantes)
        if type_voulu == "ouverte":
            liste = [q for q in liste if q["type_question"] == "ouverte"]
        else:
            liste = [q for q in liste if q["type_question"] != "ouverte"]

        if not liste:
            print(f"[Questions] aucune question '{type_voulu}' générée pour l'évaluation {evaluation.id_evaluation}")
            return

        deja = db.query(models.QuestionEvaluation).filter(
            models.QuestionEvaluation.id_evaluation == evaluation.id_evaluation
        ).count()

        for i, q in enumerate(liste, start=1):
            new_question = models.QuestionEvaluation(
                id_evaluation=evaluation.id_evaluation,
                enonce=q["enonce"],
                type_question=q["type_question"],
                points=q["points"],
                ordre=deja + i,
                reponse_attendue=q.get("reponse_attendue"),
            )
            db.add(new_question)
            db.commit()
            db.refresh(new_question)

            for opt in q.get("options", []):
                db.add(models.OptionQuestion(
                    id_question=new_question.id_question,
                    texte_option=opt["texte_option"],
                    est_correcte=int(opt["est_correcte"]),
                    ordre=opt["ordre"],
                ))
            db.commit()


@app.get("/evaluations/{id_evaluation}", response_model=schemas.EvaluationDetailResponse)
def get_evaluation(id_evaluation: int, melanger: bool = False, type_question: str | None = None, db: Session = Depends(get_db)):
    evaluation = db.query(models.Evaluation).filter(models.Evaluation.id_evaluation == id_evaluation).first()
    if not evaluation:
        raise HTTPException(status_code=404, detail="Évaluation introuvable.")

    # Complète automatiquement les questions manquantes (qcm ou questions-réponses)
    if type_question in ("qcm", "ouverte"):
        completer_questions(db, evaluation, type_question)

    questions = db.query(models.QuestionEvaluation).filter(
        models.QuestionEvaluation.id_evaluation == id_evaluation
    ).all()

    # Filtre selon le choix de l'employé : "qcm" ou "ouverte"
    if type_question == "ouverte":
        questions = [q for q in questions if q.type_question == "ouverte"]
    elif type_question == "qcm":
        questions = [q for q in questions if q.type_question != "ouverte"]

    # Passage par l'apprenant (?melanger=true) : ordre des questions aléatoire
    if melanger:
        random.shuffle(questions)

    def options_de(id_question):
        options = db.query(models.OptionQuestion).filter(
            models.OptionQuestion.id_question == id_question
        ).all()
        if melanger:
            random.shuffle(options)
        return [schemas.OptionQuestionResponse.from_orm(o) for o in options]

    result = schemas.EvaluationDetailResponse.from_orm(evaluation)
    result.questions = [
        schemas.QuestionEvaluationResponse(
            id_question=q.id_question,
            enonce=q.enonce,
            type_question=q.type_question,
            points=q.points,
            ordre=q.ordre,
            options=options_de(q.id_question),
        )
        for q in questions
    ]
    return result


@app.post("/evaluations", response_model=schemas.EvaluationResponse, status_code=status.HTTP_201_CREATED)
def create_evaluation(payload: schemas.EvaluationCreate, db: Session = Depends(get_db)):
    data = payload.dict(exclude={"questions"})
    new_evaluation = models.Evaluation(**data)
    db.add(new_evaluation)
    db.commit()
    db.refresh(new_evaluation)

    for q in payload.questions:
        q_data = q.dict(exclude={"options"})
        new_question = models.QuestionEvaluation(id_evaluation=new_evaluation.id_evaluation, **q_data)
        db.add(new_question)
        db.commit()
        db.refresh(new_question)

        for opt in q.options:
            new_option = models.OptionQuestion(
                id_question=new_question.id_question,
                texte_option=opt.texte_option,
                est_correcte=int(opt.est_correcte),
                ordre=opt.ordre,
            )
            db.add(new_option)
        db.commit()

    # Questions générées automatiquement par Gemini (si aucune question fournie)
    if not payload.questions:
        texte = None
        if new_evaluation.id_formation:
            texte = texte_formation(db, new_evaluation.id_formation)
        if texte is None:
            texte = new_evaluation.titre

        try:
            liste = generer_evaluation_questions(new_evaluation.titre, texte)
        except Exception as e:
            print(f"[Gemini] échec de la génération : {e}")
            liste = questions_par_defaut(texte)

        for q in liste:
            new_question = models.QuestionEvaluation(
                id_evaluation=new_evaluation.id_evaluation,
                enonce=q["enonce"],
                type_question=q["type_question"],
                points=q["points"],
                ordre=q["ordre"],
                reponse_attendue=q.get("reponse_attendue"),
            )
            db.add(new_question)
            db.commit()
            db.refresh(new_question)

            for opt in q["options"]:
                db.add(models.OptionQuestion(
                    id_question=new_question.id_question,
                    texte_option=opt["texte_option"],
                    est_correcte=int(opt["est_correcte"]),
                    ordre=opt["ordre"],
                ))
            db.commit()

    return new_evaluation


@app.put("/evaluations/{id_evaluation}", response_model=schemas.EvaluationResponse)
def update_evaluation(id_evaluation: int, payload: schemas.EvaluationUpdate, db: Session = Depends(get_db)):
    evaluation = db.query(models.Evaluation).filter(models.Evaluation.id_evaluation == id_evaluation).first()
    if not evaluation:
        raise HTTPException(status_code=404, detail="Évaluation introuvable.")

    for field, value in payload.dict().items():
        setattr(evaluation, field, value)

    db.commit()
    db.refresh(evaluation)
    return evaluation


@app.delete("/evaluations/{id_evaluation}", status_code=status.HTTP_204_NO_CONTENT)
def delete_evaluation(id_evaluation: int, db: Session = Depends(get_db)):
    evaluation = db.query(models.Evaluation).filter(models.Evaluation.id_evaluation == id_evaluation).first()
    if not evaluation:
        raise HTTPException(status_code=404, detail="Évaluation introuvable.")

    db.query(models.OptionQuestion).filter(
        models.OptionQuestion.id_question.in_(
            db.query(models.QuestionEvaluation.id_question).filter(
                models.QuestionEvaluation.id_evaluation == id_evaluation
            )
        )
    ).delete(synchronize_session=False)
    db.query(models.QuestionEvaluation).filter(models.QuestionEvaluation.id_evaluation == id_evaluation).delete()
    db.delete(evaluation)
    db.commit()
    return None

@app.post("/evaluations/{id_evaluation}/passer", response_model=schemas.ResultatEvaluationResponse, status_code=status.HTTP_201_CREATED)
def passer_evaluation(id_evaluation: int, payload: schemas.SoumissionEvaluation, db: Session = Depends(get_db)):
    evaluation = db.query(models.Evaluation).filter(models.Evaluation.id_evaluation == id_evaluation).first()
    if not evaluation:
        raise HTTPException(status_code=404, detail="Évaluation introuvable.")

    # Mode choisi par l'employé : "qcm" ou "ouverte"
    mode = payload.mode or "qcm"
    toutes = db.query(models.QuestionEvaluation).filter(
        models.QuestionEvaluation.id_evaluation == id_evaluation
    ).all()
    if mode == "ouverte":
        questions = [q for q in toutes if q.type_question == "ouverte"]
    else:
        questions = [q for q in toutes if q.type_question != "ouverte"]
    total_points = sum(q.points for q in questions) or 1

    points_obtenus = 0
    reponses_a_creer = []

    for rep in payload.reponses:
        question = next((q for q in questions if q.id_question == rep.id_question), None)
        if not question:
            continue

        if mode == "ouverte":
            texte_rep = (rep.reponse_texte or "").strip()
            if not texte_rep:
                continue
            est_correcte = corriger_reponse_ouverte(
                question.enonce, question.reponse_attendue, texte_rep
            )
            if est_correcte:
                points_obtenus += question.points
            reponses_a_creer.append((rep.id_question, None, texte_rep, est_correcte))
        else:
            option = db.query(models.OptionQuestion).filter(
                models.OptionQuestion.id_option == rep.id_option,
                models.OptionQuestion.id_question == rep.id_question
            ).first()
            if not option:
                continue

            est_correcte = bool(option.est_correcte)
            if est_correcte:
                points_obtenus += question.points
            reponses_a_creer.append((rep.id_question, rep.id_option, None, est_correcte))

    # Note sur /20 (jamais au-dessus de 20)
    note = min(round((points_obtenus / total_points) * 20), 20)
    reussite = note >= evaluation.note_min_reussite

    resultat = models.ResultatEvaluation(
        user_id=payload.user_id,
        id_evaluation=id_evaluation,
        note=note,
        reussite=int(reussite),
    )
    db.add(resultat)
    db.commit()
    db.refresh(resultat)

    for id_question, id_option, reponse_texte, est_correcte in reponses_a_creer:
        db.add(models.ReponseApprenant(
            id_resultat=resultat.id_resultat,
            id_question=id_question,
            id_option=id_option,
            reponse_texte=reponse_texte,
            est_correcte=int(est_correcte),
        ))
    db.commit()

    # Certification automatique en cas de réussite (décision : génération auto, pas de création manuelle)
    certification_creee = False
    titre_formation = evaluation.titre
    if reussite and evaluation.id_formation:
        formation = db.query(models.Formation).filter(
            models.Formation.id_formation == evaluation.id_formation
        ).first()
        deja_certifie = db.query(models.Certification).filter(
            models.Certification.user_id == payload.user_id,
            models.Certification.intitule == formation.titre
        ).first()
        if formation and not deja_certifie:
            db.add(models.Certification(
                user_id=payload.user_id,
                intitule=formation.titre,
                date_obtention=date.today(),
            ))
            db.commit()
            certification_creee = True
            titre_formation = formation.titre

    # --- Notifications (apprenant + RH) ---
    apprenant = db.query(models.User).filter(models.User.id == payload.user_id).first()
    nom_apprenant = apprenant.nom if apprenant else f"Utilisateur #{payload.user_id}"

    if reussite:
        message_apprenant = f"Évaluation « {evaluation.titre} » réussie avec {note}/20."
    else:
        message_apprenant = f"Évaluation « {evaluation.titre} » non validée ({note}/20). Vous pouvez la repasser."
    db.add(models.Notification(
        destinataire_user_id=payload.user_id,
        message=message_apprenant,
        lien="/evaluations",
    ))

    if certification_creee:
        db.add(models.Notification(
            destinataire_user_id=payload.user_id,
            message=f"Votre certification « {titre_formation} » est disponible.",
            lien="/certifications",
        ))

    verbe = "a réussi" if reussite else "n'a pas validé"
    db.add(models.Notification(
        destinataire_role="rh",
        message=f"{nom_apprenant} {verbe} l'évaluation « {evaluation.titre} » ({note}/20).",
    ))
    db.commit()

    db.refresh(resultat)
    reponses = db.query(models.ReponseApprenant).filter(
        models.ReponseApprenant.id_resultat == resultat.id_resultat
    ).all()

    result = schemas.ResultatEvaluationResponse.from_orm(resultat)
    result.reponses = [schemas.ReponseApprenantResponse.from_orm(r) for r in reponses]
    return result


@app.get("/users/{user_id}/resultats", response_model=list[schemas.ResultatEvaluationResponse])
def get_user_resultats(user_id: int, db: Session = Depends(get_db)):
    resultats = db.query(models.ResultatEvaluation).filter(
        models.ResultatEvaluation.user_id == user_id
    ).all()
    output = []
    for r in resultats:
        reponses = db.query(models.ReponseApprenant).filter(
            models.ReponseApprenant.id_resultat == r.id_resultat
        ).all()
        item = schemas.ResultatEvaluationResponse.from_orm(r)
        item.reponses = [schemas.ReponseApprenantResponse.from_orm(rep) for rep in reponses]
        output.append(item)
    return output


# --- ROUTE RH : TOUS LES RESULTATS (avec nom du salarié et titre de l'évaluation) ---
@app.get("/resultats")
def get_all_resultats(db: Session = Depends(get_db)):
    lignes = (
        db.query(models.ResultatEvaluation, models.User, models.Evaluation)
        .join(models.User, models.User.id == models.ResultatEvaluation.user_id)
        .join(
            models.Evaluation,
            models.Evaluation.id_evaluation == models.ResultatEvaluation.id_evaluation,
        )
        .order_by(models.ResultatEvaluation.date_passage.desc())
        .all()
    )
    return [
        {
            "id_resultat": r.id_resultat,
            "user_id": r.user_id,
            "nom": u.nom,
            "id_evaluation": e.id_evaluation,
            "titre": e.titre,
            "note": r.note,
            "reussite": r.reussite,
            "date_passage": r.date_passage,
        }
        for r, u, e in lignes
    ]


# --- 8. ROUTES ADMIN : CERTIFICATIONS ---

@app.get("/certifications", response_model=list[schemas.CertificationResponse])
def get_certifications(db: Session = Depends(get_db)):
    return db.query(models.Certification).all()


@app.get("/certifications/{id}", response_model=schemas.CertificationResponse)
def get_certification(id: int, db: Session = Depends(get_db)):
    certification = db.query(models.Certification).filter(models.Certification.id == id).first()
    if not certification:
        raise HTTPException(status_code=404, detail="Certification introuvable.")
    return certification


@app.get("/users/{user_id}/certifications", response_model=list[schemas.CertificationResponse])
def get_user_certifications(user_id: int, db: Session = Depends(get_db)):
    return db.query(models.Certification).filter(models.Certification.user_id == user_id).all()


@app.post("/certifications", response_model=schemas.CertificationResponse, status_code=status.HTTP_201_CREATED)
def create_certification(payload: schemas.CertificationCreate, db: Session = Depends(get_db)):
    new_certification = models.Certification(**payload.dict())
    db.add(new_certification)
    db.commit()
    db.refresh(new_certification)
    return new_certification


@app.put("/certifications/{id}", response_model=schemas.CertificationResponse)
def update_certification(id: int, payload: schemas.CertificationUpdate, db: Session = Depends(get_db)):
    certification = db.query(models.Certification).filter(models.Certification.id == id).first()
    if not certification:
        raise HTTPException(status_code=404, detail="Certification introuvable.")

    for field, value in payload.dict().items():
        setattr(certification, field, value)

    db.commit()
    db.refresh(certification)
    return certification


@app.delete("/certifications/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_certification(id: int, db: Session = Depends(get_db)):
    certification = db.query(models.Certification).filter(models.Certification.id == id).first()
    if not certification:
        raise HTTPException(status_code=404, detail="Certification introuvable.")

    db.delete(certification)
    db.commit()
    return None


# --- 9. ROUTES : NOTIFICATIONS ---

@app.get("/notifications", response_model=list[schemas.NotificationResponse])
def get_notifications(role: str = None, user_id: int = None, db: Session = Depends(get_db)):
    query = db.query(models.Notification)
    if role:
        query = query.filter(models.Notification.destinataire_role == role)
    if user_id:
        query = query.filter(models.Notification.destinataire_user_id == user_id)
    return query.order_by(models.Notification.id_notification.desc()).all()


@app.get("/notifications/non-lues/count")
def count_notifications_non_lues(role: str = None, user_id: int = None, db: Session = Depends(get_db)):
    query = db.query(models.Notification).filter(models.Notification.lu == 0)
    if role:
        query = query.filter(models.Notification.destinataire_role == role)
    if user_id:
        query = query.filter(models.Notification.destinataire_user_id == user_id)
    return {"count": query.count()}


@app.put("/notifications/{id_notification}/lire", response_model=schemas.NotificationResponse)
def marquer_notification_lue(id_notification: int, db: Session = Depends(get_db)):
    notification = db.query(models.Notification).filter(
        models.Notification.id_notification == id_notification
    ).first()
    if not notification:
        raise HTTPException(status_code=404, detail="Notification introuvable.")

    notification.lu = 1
    db.commit()
    db.refresh(notification)
    return notification


@app.put("/notifications/lire-tout")
def marquer_toutes_lues(role: str = None, user_id: int = None, db: Session = Depends(get_db)):
    query = db.query(models.Notification).filter(models.Notification.lu == 0)
    if role:
        query = query.filter(models.Notification.destinataire_role == role)
    if user_id:
        query = query.filter(models.Notification.destinataire_user_id == user_id)
    query.update({"lu": 1})
    db.commit()
    return {"message": "Notifications marquées comme lues."}


# --- 9bis. ROUTES BOÎTE MAIL (copies des e-mails envoyés : apprenant et RH) ---

@app.get("/users/{user_id}/emails", response_model=list[schemas.EmailResponse])
def get_emails_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")
    return (
        db.query(models.EmailEnvoye)
        .filter(models.EmailEnvoye.destinataire == (user.email or "").strip().lower())
        .order_by(models.EmailEnvoye.id_email.desc())
        .all()
    )


@app.get("/users/{user_id}/emails/non-lus/count")
def count_emails_non_lus(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")
    nb = (
        db.query(models.EmailEnvoye)
        .filter(
            models.EmailEnvoye.destinataire == (user.email or "").strip().lower(),
            models.EmailEnvoye.lu == 0,
        )
        .count()
    )
    return {"count": nb}


@app.put("/emails/{id_email}/lire", response_model=schemas.EmailResponse)
def marquer_email_lu(id_email: int, db: Session = Depends(get_db)):
    email = db.query(models.EmailEnvoye).filter(models.EmailEnvoye.id_email == id_email).first()
    if not email:
        raise HTTPException(status_code=404, detail="E-mail introuvable.")
    email.lu = 1
    db.commit()
    db.refresh(email)
    return email


# --- 10. ROUTE RH : STATISTIQUES ET RAPPORTS ---

@app.get("/statistiques")
def get_statistiques(db: Session = Depends(get_db)):
    users = db.query(models.User).all()
    formations = db.query(models.Formation).all()
    inscriptions = db.query(models.InscriptionFormation).all()
    evaluations = db.query(models.Evaluation).all()
    resultats = db.query(models.ResultatEvaluation).all()
    nb_certifications = db.query(models.Certification).count()

    formation_de_evaluation = {e.id_evaluation: e.id_formation for e in evaluations}

    par_formation = []
    for f in formations:
        insc = [i for i in inscriptions if i.id_formation == f.id_formation]
        res = [r for r in resultats if formation_de_evaluation.get(r.id_evaluation) == f.id_formation]
        reussites = sum(1 for r in res if r.reussite)
        par_formation.append({
            "id_formation": f.id_formation,
            "titre": f.titre,
            "inscrits": sum(1 for i in insc if i.statut == "en_cours"),
            "en_attente": sum(1 for i in insc if i.statut == "en_attente"),
            "evaluations_passees": len(res),
            "reussites": reussites,
            "taux_reussite": round(reussites * 100 / len(res)) if res else 0,
        })

    total_passages = len(resultats)
    total_reussites = sum(1 for r in resultats if r.reussite)

    return {
        "total_apprenants": sum(1 for u in users if u.role in ("apprenant", "employé")),
        "total_formations": len(formations),
        "formations_actives": sum(1 for f in formations if f.statut == "Active"),
        "inscriptions": {
            "en_attente": sum(1 for i in inscriptions if i.statut == "en_attente"),
            "en_cours": sum(1 for i in inscriptions if i.statut == "en_cours"),
            "refusees": sum(1 for i in inscriptions if i.statut == "refusee"),
        },
        "evaluations": {
            "total": len(evaluations),
            "passages": total_passages,
            "reussites": total_reussites,
            "taux_reussite": round(total_reussites * 100 / total_passages) if total_passages else 0,
        },
        "certifications": nb_certifications,
        "par_formation": par_formation,
    }


# --- 11. ROUTE : ASSISTANT IA (pour tous les acteurs) ---

class AssistantRequest(BaseModel):
    message: str
    role: str = "apprenant"
    historique: list = []


@app.post("/assistant")
async def assistant_ia(data: AssistantRequest):
    try:
        reponse = await repondre_assistant(data.message, data.role, data.historique)
        return {"reponse": reponse}
    except Exception as e:
        print(f"[Assistant IA] erreur : {e}")
        raise HTTPException(status_code=500, detail="Assistant indisponible.")


# --- ROUTER IA ---
app.include_router(ai.router)