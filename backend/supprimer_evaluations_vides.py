from database import engine, get_db
import models

print("Base utilisée :", engine.url.database)

db = next(get_db())

evaluations = db.query(models.Evaluation).all()
supprimees = 0

for ev in evaluations:
    nb = db.query(models.QuestionEvaluation).filter(
        models.QuestionEvaluation.id_evaluation == ev.id_evaluation
    ).count()

    if nb > 0:
        print(f"[{ev.id_evaluation}] {ev.titre} : {nb} questions, gardée")
        continue

    try:
        ids_resultats = [
            r.id_resultat for r in db.query(models.ResultatEvaluation).filter(
                models.ResultatEvaluation.id_evaluation == ev.id_evaluation
            ).all()
        ]
        if ids_resultats:
            db.query(models.ReponseApprenant).filter(
                models.ReponseApprenant.id_resultat.in_(ids_resultats)
            ).delete(synchronize_session=False)
            db.query(models.ResultatEvaluation).filter(
                models.ResultatEvaluation.id_resultat.in_(ids_resultats)
            ).delete(synchronize_session=False)

        db.query(models.Evaluation).filter(
            models.Evaluation.id_evaluation == ev.id_evaluation
        ).delete(synchronize_session=False)
        db.commit()
        supprimees += 1
        print(f"[{ev.id_evaluation}] {ev.titre} : 0 question, SUPPRIMÉE")
    except Exception as e:
        db.rollback()
        print(f"[{ev.id_evaluation}] {ev.titre} : échec ->", e)

print(f"\n{supprimees} évaluation(s) supprimée(s).")
print("Évaluations restantes :")
for ev in db.query(models.Evaluation).all():
    print(f"  - [{ev.id_evaluation}] {ev.titre}")