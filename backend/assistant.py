import os
import asyncio
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
MODEL = "gemini-3.8-flash"

NB_ESSAIS = 2
MESSAGE_SURCHARGE = "L'assistant est très sollicité en ce moment. Réessaie dans quelques instants."

BASE = """Tu es « Assistant IA », l'assistant de la plateforme SmartTrain (gestion intelligente de formation en entreprise).
Réponds toujours en français, en 3 phrases maximum, de façon simple et directe.
Si la question n'a aucun rapport avec la plateforme, dis poliment que tu peux seulement aider sur SmartTrain.
N'invente jamais une fonction qui n'existe pas dans la liste ci-dessous."""

GUIDES = {
    "apprenant": """L'utilisateur est un APPRENANT. Fonctions disponibles :
- Catalogue (/catalog) : voir les formations et faire une demande d'inscription (formulaire : disponibilité, date de début, motivation). La demande reste « en attente » jusqu'à la validation par le RH.
- Tableau de bord (/dashboard) : formations en cours, terminées, certifications, formations recommandées.
- Évaluations (/evaluations) : uniquement celles des formations où il est inscrit et en cours. Il choisit le mode QCM ou questions ouvertes. La note est sur 20, réussite à partir de 10.
- Certifications (/certifications) : générées automatiquement après réussite de l'évaluation, téléchargeables en PDF.
- Profil (/profile) : profil de compétences.""",
    "rh": """L'utilisateur est un MANAGER / RESPONSABLE FORMATION RH. Fonctions disponibles (espace /hr) :
- Valider ou refuser les demandes d'inscription en attente (la place est comptée seulement à la validation).
- Suivre la progression des équipes et consulter les tableaux de bord et statistiques.
- Consulter les rapports et les exporter en PDF depuis la page Rapports.
- Recevoir des notifications.""",
    "admin": """L'utilisateur est un ADMINISTRATEUR. Fonctions disponibles (espace /admin) :
- Gérer les utilisateurs et leurs rôles.
- Gérer les formations (créer, modifier, supprimer, avec type et statut). Une formation qui a des évaluations liées ne peut pas être supprimée avant d'avoir supprimé ses évaluations.
- Gérer les évaluations : les questions sont générées automatiquement à la création.
- Consulter les certifications et exporter la liste en PDF.""",
}


def _type_role(role: str) -> str:
    r = (role or "").lower()
    if "admin" in r:
        return "admin"
    if "manager" in r or "rh" in r:
        return "rh"
    return "apprenant"


def _est_surcharge(erreur: Exception) -> bool:
    """Erreurs temporaires de Gemini : surcharge (503) ou limite atteinte (429)."""
    texte = str(erreur).upper()
    return any(m in texte for m in ("503", "UNAVAILABLE", "429", "RESOURCE_EXHAUSTED"))


async def repondre_assistant(message: str, role: str, historique: list, contexte: str = "") -> str:
    instruction = BASE + "\n\n" + GUIDES[_type_role(role)]
    if contexte:
        instruction += "\n\nDonnées de l'utilisateur :\n" + contexte

    contents = []
    for m in historique[-6:]:
        contents.append(
            types.Content(
                role="user" if m.get("role") == "user" else "model",
                parts=[types.Part(text=m.get("text", ""))],
            )
        )
    contents.append(types.Content(role="user", parts=[types.Part(text=message)]))

    config = types.GenerateContentConfig(
        system_instruction=instruction,
        max_output_tokens=300,
    )

    for essai in range(1, NB_ESSAIS + 1):
        try:
            resp = await client.aio.models.generate_content(
                model=MODEL,
                contents=contents,
                config=config,
            )
            return (resp.text or "").strip()
        except Exception as e:
            if _est_surcharge(e):
                print(f"[Assistant IA] essai {essai}/{NB_ESSAIS} : Gemini surchargé")
                if essai < NB_ESSAIS:
                    await asyncio.sleep(1)
                    continue
                return MESSAGE_SURCHARGE
            raise