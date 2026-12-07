import os
import secrets
import smtplib
import ssl

import requests
from email.mime.text import MIMEText
from dotenv import load_dotenv

# Chargement du fichier .env situé dans le dossier backend
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

# --- Relais Google Apps Script (HTTPS) : fonctionne sur Railway ---
RELAY_URL = os.getenv("MAIL_RELAY_URL", "").strip()
RELAY_TOKEN = os.getenv("MAIL_RELAY_TOKEN", "").strip()

# --- Gmail SMTP (utilisé seulement en local, sans relais) ---
SMTP_USER = os.getenv("MAIL_USER", "").strip()
SMTP_PASSWORD = os.getenv("MAIL_PASSWORD", "").replace(" ", "")
SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 465


def generer_code() -> str:
    """Génère un code de vérification à 6 chiffres."""
    return f"{secrets.randbelow(1000000):06d}"


def _envoyer_relais(destinataire: str, objet: str, corps: str):
    """Envoie un e-mail texte via le relais Google Apps Script (HTTPS)."""

    try:
        reponse = requests.post(
            RELAY_URL,
            json={
                "token": RELAY_TOKEN,
                "to": destinataire,
                "subject": objet,
                "body": corps,
            },
            timeout=60,
        )
    except requests.RequestException as e:
        print(f"[E-mail] Erreur réseau du relais : {e}")
        raise

    try:
        resultat = reponse.json()
    except ValueError:
        print(f"[E-mail] Réponse inattendue du relais (code {reponse.status_code})")
        raise RuntimeError("Réponse inattendue du relais d'e-mails")

    if not resultat.get("ok"):
        print(f"[E-mail] Le relais a refusé l'envoi : {resultat.get('erreur')}")
        raise RuntimeError("Le relais d'e-mails a refusé l'envoi")

    print(f"[E-mail] « {objet} » envoyé avec succès à {destinataire} (relais)")
    return True


def _envoyer_gmail(destinataire: str, objet: str, corps: str):
    """Envoie un e-mail texte par Gmail (SMTP), pour le développement local."""

    if not SMTP_USER or not SMTP_PASSWORD:
        raise ValueError(
            "Configuration e-mail manquante : définissez MAIL_RELAY_URL et "
            "MAIL_RELAY_TOKEN (en ligne) ou MAIL_USER et MAIL_PASSWORD (en local)."
        )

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

        print(f"[E-mail] « {objet} » envoyé avec succès à {destinataire} (Gmail)")
        return True

    except smtplib.SMTPAuthenticationError:
        print("[E-mail] Erreur : authentification Gmail refusée.")
        raise

    except (smtplib.SMTPException, OSError) as e:
        print(f"[E-mail] Erreur SMTP : {e}")
        raise


def envoyer_email(destinataire: str, objet: str, corps: str):
    """Envoie un e-mail texte (fonction de base utilisée par tous les e-mails).

    Utilise le relais HTTPS si MAIL_RELAY_URL est défini, sinon Gmail (SMTP).
    """

    if not destinataire:
        raise ValueError("Adresse e-mail du destinataire manquante.")

    if RELAY_URL and RELAY_TOKEN:
        return _envoyer_relais(destinataire, objet, corps)
    return _envoyer_gmail(destinataire, objet, corps)


# Copie de l'e-mail dans la boîte mail de l'application
def _archiver(destinataire: str, objet: str, corps: str):
    """Garde une copie de l'e-mail dans la table email_envoye.
    Ne fait jamais échouer l'envoi : en cas d'erreur, elle est seulement affichée."""

    gen = None
    try:
        from database import get_db
        import models

        gen = get_db()
        db = next(gen)
        db.add(models.EmailEnvoye(
            destinataire=(destinataire or "").strip().lower(),
            objet=objet,
            contenu=corps,
        ))
        db.commit()
    except Exception as e:
        print(f"[Boîte mail] copie non enregistrée : {e}")
    finally:
        if gen is not None:
            gen.close()


def envoyer_code(
    destinataire: str,
    code: str,
    objet: str = "Code de vérification - SmartTrain",
    intro: str = "Votre code de vérification SmartTrain est"
):
    """Envoie un code de vérification par e-mail (jamais copié dans la boîte mail)."""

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

    objet = "Demande d'inscription reçue - SmartTrain"
    corps = (
        f"Bonjour {nom},\n\n"
        f"Nous avons bien reçu votre demande d'inscription à la formation "
        f"« {formation} ».\n\n"
        f"Votre demande est en attente de validation par le responsable RH. "
        f"Vous recevrez un nouvel e-mail dès qu'une décision sera prise.\n\n"
        f"Cordialement,\n"
        f"L'équipe SmartTrain\n"
    )
    _archiver(destinataire, objet, corps)
    return envoyer_email(destinataire, objet, corps)


def envoyer_inscription_validee(destinataire: str, nom: str, formation: str):
    """Prévient l'employé que son inscription a été validée."""

    objet = "Inscription validée - SmartTrain"
    corps = (
        f"Bonjour {nom},\n\n"
        f"Bonne nouvelle : votre inscription à la formation "
        f"« {formation} » a été validée.\n\n"
        f"Vous pouvez dès maintenant la suivre depuis votre espace SmartTrain.\n\n"
        f"Cordialement,\n"
        f"L'équipe SmartTrain\n"
    )
    _archiver(destinataire, objet, corps)
    return envoyer_email(destinataire, objet, corps)


def envoyer_inscription_refusee(destinataire: str, nom: str, formation: str):
    """Prévient l'employé que son inscription a été refusée."""

    objet = "Inscription refusée - SmartTrain"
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
    _archiver(destinataire, objet, corps)
    return envoyer_email(destinataire, objet, corps)


# ---------- NOUVEAU : e-mail pour le responsable RH ----------

def envoyer_nouvelle_demande_rh(destinataire: str, nom_rh: str, apprenant: str, formation: str):
    """Prévient le responsable RH qu'une demande d'inscription attend sa décision."""

    objet = "Nouvelle demande d'inscription à valider - SmartTrain"
    corps = (
        f"Bonjour {nom_rh},\n\n"
        f"{apprenant} a demandé à s'inscrire à la formation « {formation} ».\n\n"
        f"Cette demande attend votre décision. Vous pouvez la valider ou la "
        f"refuser depuis la page « Affectations » de votre espace SmartTrain.\n\n"
        f"Cordialement,\n"
        f"L'équipe SmartTrain\n"
    )
    _archiver(destinataire, objet, corps)
    return envoyer_email(destinataire, objet, corps)