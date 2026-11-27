"""
qcm_auto.py : à mettre dans E:\\SARL\\backend (à côté de main.py)

Réutilise votre fonction generate_quiz (httpx) pour créer automatiquement
10 QCM (2 points chacun = 20 points) à partir de la formation de l'évaluation.
"""
import models
from ai_service import generate_quiz  # <-- remplacez ai_service par le nom réel de votre fichier

NB_QUESTIONS = 10
POINTS_PAR_QUESTION = 2  # 10 x 2 = 20 points -> barème /20


async def creer_questions_auto(db, evaluation):
    # Ne rien faire si l'évaluation a déjà des questions
    deja = (
        db.query(models.QuestionEvaluation)
        .filter(models.QuestionEvaluation.id_evaluation == evaluation.id_evaluation)
        .count()
    )
    if deja > 0:
        return 0

    formation = (
        db.query(models.Formation)
        .filter(models.Formation.id_formation == evaluation.id_formation)
        .first()
    )
    titre = formation.titre if formation else evaluation.titre
    description = formation.description if formation else evaluation.description

    contenu = f"Formation : {titre}\n\nDescription : {description or 'non précisée'}"
    qcm = await generate_quiz(contenu, NB_QUESTIONS)

    for i, q in enumerate(qcm, start=1):
        if len(q["options"]) != 4 or not (0 <= q["correct_index"] < 4):
            raise ValueError(f"Question {i} mal formée")

        question = models.QuestionEvaluation(
            id_evaluation=evaluation.id_evaluation,
            enonce=q["question"],
            type_question="qcm",
            points=POINTS_PAR_QUESTION,
            ordre=i,
        )
        db.add(question)
        db.flush()  # récupère id_question

        for j, texte in enumerate(q["options"], start=1):
            db.add(
                models.OptionQuestion(
                    id_question=question.id_question,
                    texte_option=texte,
                    est_correcte=1 if (j - 1) == q["correct_index"] else 0,
                    ordre=j,
                )
            )

    db.commit()
    return len(qcm)