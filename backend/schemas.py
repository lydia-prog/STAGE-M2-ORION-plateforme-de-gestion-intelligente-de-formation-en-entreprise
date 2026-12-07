from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime, date as date_type


class UserCreate(BaseModel):
    nom: str
    email: EmailStr
    password: str
    role: Optional[str] = "apprenant"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    nom: str
    email: str
    role: str
    photo: Optional[str] = None
    service: Optional[str] = None
    telephone: Optional[str] = None
    ville: Optional[str] = None
    niveau: Optional[str] = None
    bio: Optional[str] = None

    class Config:
        from_attributes = True


# --- PROFIL APPRENANT (modification des informations personnelles) ---

class ProfilUpdate(BaseModel):
    telephone: Optional[str] = None
    ville: Optional[str] = None
    niveau: Optional[str] = None
    service: Optional[str] = None
    bio: Optional[str] = None


# --- VERIFICATION PAR E-MAIL ---

class VerifyOTP(BaseModel):
    email: str
    code: str


class ResendOTP(BaseModel):
    email: str


class QuizGenerateRequest(BaseModel):
    content: str
    nb_questions: int = 5


class QuizQuestion(BaseModel):
    question: str
    options: list[str]
    correct_index: int


class QuizGenerateResponse(BaseModel):
    id: int
    titre: str
    questions: list[QuizQuestion]

    class Config:
        from_attributes = True


# --- FORMATIONS ---

class FormationBase(BaseModel):
    titre: str
    description: Optional[str] = None
    type: str = "Interne"
    duree: int = 0
    statut: str = "Inactive"
    places_totales: int = 0
    manager_id: Optional[int] = None


class FormationCreate(FormationBase):
    pass


class FormationUpdate(FormationBase):
    pass


class FormationResponse(FormationBase):
    id_formation: int
    places_prises: int
    image: Optional[str] = None
    # Service concerné par la formation
    service: Optional[str] = "Tous"
    date_creation: datetime

    class Config:
        from_attributes = True


# --- INSCRIPTIONS ---

class InscriptionFormationBase(BaseModel):
    user_id: int
    id_formation: int


class InscriptionFormationCreate(InscriptionFormationBase):
    pass


class InscriptionFormationResponse(InscriptionFormationBase):
    id_inscription: int
    date_inscription: datetime
    statut: str
    progression: int
    disponibilite: Optional[str] = None
    date_debut_souhaitee: Optional[date_type] = None
    motivation: Optional[str] = None

    class Config:
        from_attributes = True


class InscriptionRequest(BaseModel):
    user_id: int
    disponibilite: Optional[str] = None
    date_debut_souhaitee: Optional[date_type] = None
    motivation: Optional[str] = None


# --- EVALUATIONS ---

class OptionQuestionBase(BaseModel):
    texte_option: str
    est_correcte: bool = False
    ordre: int = 0


class OptionQuestionCreate(OptionQuestionBase):
    pass


class OptionQuestionResponse(OptionQuestionBase):
    id_option: int

    class Config:
        from_attributes = True


class QuestionEvaluationBase(BaseModel):
    enonce: str
    # "qcm" ou "ouverte"
    type_question: str = "choix_unique"
    points: int = 1
    ordre: int = 0


class QuestionEvaluationCreate(QuestionEvaluationBase):
    # Réponse attendue (questions ouvertes), jamais renvoyée à l'apprenant
    reponse_attendue: Optional[str] = None
    options: list[OptionQuestionCreate] = []


class QuestionEvaluationResponse(QuestionEvaluationBase):
    id_question: int
    options: list[OptionQuestionResponse] = []

    class Config:
        from_attributes = True


class EvaluationBase(BaseModel):
    titre: str
    description: Optional[str] = None
    id_formation: Optional[int] = None
    duree_minutes: Optional[int] = None
    note_min_reussite: int = 50
    statut: str = "brouillon"
    created_by: Optional[int] = None


class EvaluationCreate(EvaluationBase):
    questions: list[QuestionEvaluationCreate] = []


class EvaluationUpdate(EvaluationBase):
    pass


class EvaluationResponse(EvaluationBase):
    id_evaluation: int
    date_creation: datetime

    class Config:
        from_attributes = True


class EvaluationDetailResponse(EvaluationResponse):
    questions: list[QuestionEvaluationResponse] = []


# --- PASSAGE D'EVALUATION ---

class ReponseSoumise(BaseModel):
    id_question: int
    # QCM : l'option choisie
    id_option: Optional[int] = None
    # Questions-réponses : le texte écrit par l'employé
    reponse_texte: Optional[str] = None


class SoumissionEvaluation(BaseModel):
    user_id: int
    # Choix de l'employé : "qcm" ou "ouverte"
    mode: Optional[str] = "qcm"
    reponses: list[ReponseSoumise]


class ReponseApprenantResponse(BaseModel):
    id_question: int
    id_option: Optional[int] = None
    reponse_texte: Optional[str] = None
    est_correcte: bool

    class Config:
        from_attributes = True


class ResultatEvaluationResponse(BaseModel):
    id_resultat: int
    user_id: int
    id_evaluation: int
    note: int
    reussite: bool
    date_passage: datetime
    reponses: list[ReponseApprenantResponse] = []

    class Config:
        from_attributes = True


# --- CERTIFICATIONS ---

class CertificationBase(BaseModel):
    user_id: int
    intitule: str
    date_obtention: Optional[date_type] = None
    fichier_pdf: Optional[str] = None


class CertificationCreate(CertificationBase):
    pass


class CertificationUpdate(CertificationBase):
    pass


class CertificationResponse(CertificationBase):
    id: int

    class Config:
        from_attributes = True


# --- NOTIFICATIONS ---

class NotificationResponse(BaseModel):
    id_notification: int
    destinataire_role: Optional[str] = None
    destinataire_user_id: Optional[int] = None
    message: str
    lien: Optional[str] = None
    lu: int
    date_creation: datetime

    class Config:
        from_attributes = True


# --- BOITE MAIL (copies des e-mails envoyés) ---

class EmailResponse(BaseModel):
    id_email: int
    destinataire: str
    objet: str
    contenu: str
    lu: int
    date_creation: datetime

    class Config:
        from_attributes = True