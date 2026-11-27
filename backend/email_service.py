import os
import secrets
import smtplib
import ssl

from email.mime.text import MIMEText
from dotenv import load_dotenv

# Chargement du fichier .env situé dans le dossier backend
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

# Configuration Gmail
SMTP_USER = os.getenv("MAIL_USER", "").strip()
SMTP_PASSWORD = os.getenv("MAIL_PASSWORD", "").replace(" ", "")

SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 465


def generer_code() -> str:
    """Génère un code de vérification à 6 chiffres."""
    return f"{secrets.randbelow(1000000):06d}"


def envoyer_email(destinataire: str, objet: str, corps: str):
    """Envoie un e-mail texte par Gmail (fonction de base utilisée par tous les e-mails)."""

    if not SMTP_USER or not SMTP_PASSWORD:
        raise ValueError(
            "Configuration SMTP manquante : "
            "vérifiez MAIL_USER et MAIL_PASSWORD dans le fichier .env"
        )

    if not destinataire:
        raise ValueError("Adresse e-mail du destinataire manquante.")

    msg = MIMEText(corps, "plain", "utf-8")
    msg["Subject"] = objet
    msg["From"] = SMTP_USER
    msg["To"] = destinataire

    try:
        context = ssl.create_default_context()

        with smtplib.SMTP_SSL(
            SMTP_SERVER,
            SMTP_PORT,
            timeout=30,
            context=context
        ) as server:

            server.login(SMTP_USER, SMTP_PASSWORD)
            server.send_message(msg)

        print(f"[E-mail] « {objet} » envoyé avec succès à {destinataire}")

        return True

    except smtplib.SMTPAuthenticationError:
        print("[E-mail] Erreur : authentification Gmail refusée.")
        raise

    except (smtplib.SMTPException, OSError) as e:
        print(f"[E-mail] Erreur SMTP : {e}")
        raise


def envoyer_code(
    destinataire: str,
    code: str,
    objet: str = "Code de vérification - SmartTrain",
    intro: str = "Votre code de vérification SmartTrain est"
):
    """Envoie un code de vérification par Gmail."""

    corps = (
        f"Bonjour,\n\n"
        f"{intro} : {code}\n"
        f"Il est valable 10 minutes.\n\n"
        f"Si vous n'êtes pas à l'origine de cette demande, "
        f"ignorez ce message.\n"
    )
    return envoyer_email(destinataire, objet, corps)


# ---------- E-mails d'inscription aux formations ----------

def envoyer_demande_recue(destinataire: str, nom: str, formation: str):
    """Confirme à l'employé que sa demande d'inscription a bien été reçue."""

    corps = (
        f"Bonjour {nom},\n\n"
        f"Nous avons bien reçu votre demande d'inscription à la formation "
        f"« {formation} ».\n\n"
        f"Votre demande est en attente de validation par le responsable RH. "
        f"Vous recevrez un nouvel e-mail dès qu'une décision sera prise.\n\n"
        f"Cordialement,\n"
        f"L'équipe SmartTrain\n"
    )
    return envoyer_email(
        destinataire,
        "Demande d'inscription reçue - SmartTrain",
        corps,
    )


def envoyer_inscription_validee(destinataire: str, nom: str, formation: str):
    """Prévient l'employé que son inscription a été validée."""

    corps = (
        f"Bonjour {nom},\n\n"
        f"Bonne nouvelle : votre inscription à la formation "
        f"« {formation} » a été validée.\n\n"
        f"Vous pouvez dès maintenant la suivre depuis votre espace SmartTrain.\n\n"
        f"Cordialement,\n"
        f"L'équipe SmartTrain\n"
    )
    return envoyer_email(
        destinataire,
        "Inscription validée - SmartTrain",
        corps,
    )


def envoyer_inscription_refusee(destinataire: str, nom: str, formation: str):
    """Prévient l'employé que son inscription a été refusée."""

    corps = (
        f"Bonjour {nom},\n\n"
        f"Votre demande d'inscription à la formation « {formation} » "
        f"n'a pas été acceptée par le responsable RH.\n\n"
        f"Pour en savoir plus ou pour choisir une autre formation, "
        f"rapprochez-vous du service RH ou consultez le catalogue "
        f"depuis votre espace SmartTrain.\n\n"
        f"Cordialement,\n"
        f"L'équipe SmartTrain\n"
    )
    return envoyer_email(
        destinataire,
        "Inscription refusée - SmartTrain",
        corps,
    )