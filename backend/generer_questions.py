import json
import os

from dotenv import load_dotenv
from google import genai
from google.genai import types

from database import SessionLocal
import models

NB_QUESTIONS = 10
POINTS_PAR_QUESTION = 2  # 10 x 2 = 20 points -> note sur /20
MODELE = "gemini-3.8-flash"

load_dotenv()
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


def generer_qcm(titre, description):
    prompt = f"""Crée {NB_QUESTIONS} questions à choix multiples (QCM) en français
pour évaluer des employés après la formation suivante.

Titre : {titre}
Description : {description or "non précisée"}

Règles :
- 4 options par question, une seule correcte
- questions claires, de difficulté progressive
- réponds UNIQUEMENT avec du JSON, sans texte autour, au format :
[
  {{"enonce": "...", "options": [
      {{"texte": "...", "correcte": true}},
      {{"texte": "...", "correcte": false}},
      {{"texte": "...", "correcte": false}},
      {{"texte": "...", "correcte": false}}
  ]}}
]"""
    r = client.models.generate_content(
        model=MODELE,
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json"),
    )
    texte = r.text.strip().replace("```json", "").replace("```", "").strip()
    questions = json.loads(texte)

    for q in questions:
        assert len(q["options"]) == 4, "Il faut 4 options par question"
        assert sum(1 for o in q["options"] if o["correcte"]) == 1, "Une seule bonne réponse"
    return questions


def main():
    db = SessionLocal()
    try:
        for ev in db.query(models.Evaluation).all():
            deja = (
                db.query(models.QuestionEvaluation)
                .filter(models.QuestionEvaluation.id_evaluation == ev.id_evaluation)
                .count()
            )
            if deja > 0:
                print(f"[ignorée] {ev.titre} : a déjà {deja} questions")
                continue

            formation = (
                db.query(models.Formation)
                .filter(models.Formation.id_formation == ev.id_formation)
                .first()
            )
            titre = formation.titre if formation else ev.titre
            description = formation.description if formation else ev.description

            try:
                qcm = generer_qcm(titre, description)
            except Exception as e:
                print(f"[erreur] {ev.titre} : {e}")
                continue

            for i, q in enumerate(qcm, start=1):
                question = models.QuestionEvaluation(
                    id_evaluation=ev.id_evaluation,
                    enonce=q["enonce"],
                    type_question="qcm",
                    points=POINTS_PAR_QUESTION,
                    ordre=i,
                )
                db.add(question)
                db.flush()

                for j, o in enumerate(q["options"], start=1):
                    db.add(
                        models.OptionQuestion(
                            id_question=question.id_question,
                            texte_option=o["texte"],
                            est_correcte=1 if o["correcte"] else 0,
                            ordre=j,
                        )
                    )

            db.commit()
            print(f"[ok] {ev.titre} : {len(qcm)} questions créées")
    finally:
        db.close()


if __name__ == "__main__":
    main()