import json
import os
import time

from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

MODELE = "gemini-3.8-flash"
NB_QCM = 10
NB_OUVERTES = 5
POINTS_PAR_QUESTION = 2


def _appel_gemini(prompt: str) -> dict | list:
    """Appelle Gemini (3 essais en cas de 503) et renvoie le JSON."""
    derniere_erreur = None
    for tentative in range(3):
        try:
            r = client.models.generate_content(
                model=MODELE,
                contents=prompt,
                config=types.GenerateContentConfig(response_mime_type="application/json"),
            )
            texte = r.text.strip().replace("```json", "").replace("```", "").strip()
            return json.loads(texte)
        except Exception as e:
            derniere_erreur = e
            time.sleep(2)
    raise derniere_erreur


def generer_evaluation_questions(titre: str, description: str) -> list[dict]:
    """Génère NB_QCM questions QCM + NB_OUVERTES questions-réponses."""
    prompt = f"""Tu es formateur. Crée des questions en français pour évaluer des employés
après la formation suivante.

Titre : {titre}
Description : {description or "non précisée"}

Crée :
- {NB_QCM} questions QCM (4 options, une seule correcte, difficulté progressive)
- {NB_OUVERTES} questions ouvertes (réponse courte), avec la réponse attendue

Réponds UNIQUEMENT avec du JSON, au format :
{{
  "qcm": [
    {{"enonce": "...", "options": [
      {{"texte": "...", "correcte": true}},
      {{"texte": "...", "correcte": false}},
      {{"texte": "...", "correcte": false}},
      {{"texte": "...", "correcte": false}}
    ]}}
  ],
  "ouvertes": [
    {{"enonce": "...", "reponse_attendue": "..."}}
  ]
}}"""

    data = _appel_gemini(prompt)
    resultat = []

    for i, q in enumerate(data["qcm"], start=1):
        assert len(q["options"]) == 4, "Il faut 4 options par question"
        assert sum(1 for o in q["options"] if o["correcte"]) == 1, "Une seule bonne réponse"
        resultat.append({
            "enonce": q["enonce"],
            "type_question": "qcm",
            "points": POINTS_PAR_QUESTION,
            "ordre": i,
            "reponse_attendue": None,
            "options": [
                {"texte_option": o["texte"], "est_correcte": bool(o["correcte"]), "ordre": j}
                for j, o in enumerate(q["options"], start=1)
            ],
        })

    for i, q in enumerate(data["ouvertes"], start=1):
        resultat.append({
            "enonce": q["enonce"],
            "type_question": "ouverte",
            "points": POINTS_PAR_QUESTION,
            "ordre": i,
            "reponse_attendue": q["reponse_attendue"],
            "options": [],
        })

    return resultat


def corriger_reponse_ouverte(enonce: str, reponse_attendue: str | None, reponse_employe: str) -> bool:
    """Gemini compare la réponse de l'employé à la réponse attendue."""
    prompt = f"""Tu corriges une question ouverte d'évaluation.

Question : {enonce}
Réponse attendue : {reponse_attendue or "non précisée, juge selon tes connaissances"}
Réponse de l'employé : {reponse_employe}

La réponse de l'employé est correcte si elle exprime l'idée essentielle de la réponse
attendue (la formulation peut être différente, les petites fautes sont tolérées).
Réponds UNIQUEMENT avec du JSON : {{"correcte": true}} ou {{"correcte": false}}"""

    data = _appel_gemini(prompt)
    return bool(data["correcte"])