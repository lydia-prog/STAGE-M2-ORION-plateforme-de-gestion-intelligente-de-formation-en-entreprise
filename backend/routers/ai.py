from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

import ai_service
import models
from schemas import QuizGenerateRequest, QuizGenerateResponse
from database import get_db  # adapte le nom si ta fonction de session s'appelle autrement

router = APIRouter(prefix="/api/ai", tags=["ai"])


@router.post("/generate-quiz", response_model=QuizGenerateResponse)
async def generate_quiz(req: QuizGenerateRequest, db: Session = Depends(get_db)):
    try:
        questions = await ai_service.generate_quiz(req.content, req.nb_questions)
    except ValueError as e:
        raise HTTPException(status_code=502, detail=str(e))

    quiz = models.Quiz(
        titre=f"Quiz généré ({req.nb_questions} questions)",
        contenu_source=req.content,
        questions=questions
    )
    db.add(quiz)
    db.commit()
    db.refresh(quiz)

    return quiz