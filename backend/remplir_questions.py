from dotenv import load_dotenv
load_dotenv()

import asyncio
from database import get_db
import models
from qcm_auto import creer_questions_auto

db = next(get_db())

evaluations = db.query(models.Evaluation).all()
for ev in evaluations:
    nb = db.query(models.QuestionEvaluation).filter(
        models.QuestionEvaluation.id_evaluation == ev.id_evaluation
    ).count()

    if nb > 0:
        print(f"[{ev.id_evaluation}] {ev.titre} : {nb} questions, ignorée")
        continue

    try:
        asyncio.run(creer_questions_auto(db, ev))
        nb2 = db.query(models.QuestionEvaluation).filter(
            models.QuestionEvaluation.id_evaluation == ev.id_evaluation
        ).count()
        print(f"[{ev.id_evaluation}] {ev.titre} : {nb2} questions générées")
    except Exception as e:
        print(f"[{ev.id_evaluation}] {ev.titre} : échec ->", e)
        if hasattr(e, "response") and e.response is not None:
            print("   Détail :", e.response.text)