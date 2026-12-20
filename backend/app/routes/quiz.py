from datetime import datetime, timezone
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException

from app.auth import get_current_user
from app.database import get_db
from app.models.schemas import QuizRequest, QuizSubmitRequest
from app.services.ai_service import generate_json

router = APIRouter(prefix="/quiz", tags=["quiz"])


@router.post("/generate")
async def generate_quiz(payload: QuizRequest, current_user=Depends(get_current_user)):
    prompt = (
        f"Create {payload.num_questions} {payload.difficulty} multiple-choice questions on '{payload.topic}'. "
        "Return JSON: {\"questions\": [{\"question\": str, \"options\": [str, str, str, str], "
        "\"correct_index\": int, \"explanation\": str}]}"
    )
    data = await generate_json(prompt)
    questions = (data.get("questions") or [])[: payload.num_questions]
    db = get_db()
    doc = {
        "user_id": current_user["id"],
        "topic": payload.topic,
        "difficulty": payload.difficulty,
        "questions": questions,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    res = await db.quizzes.insert_one(doc)
    public_questions = [
        {"question": q["question"], "options": q["options"]}
        for q in questions
    ]
    return {"quiz_id": str(res.inserted_id), "questions": public_questions}


@router.post("/submit")
async def submit_quiz(payload: QuizSubmitRequest, current_user=Depends(get_current_user)):
    if not ObjectId.is_valid(payload.quiz_id):
        raise HTTPException(status_code=400, detail="Invalid quiz_id")
    db = get_db()
    quiz = await db.quizzes.find_one({"_id": ObjectId(payload.quiz_id), "user_id": current_user["id"]})
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    questions = quiz.get("questions", [])
    correct_answers = [int(q.get("correct_index", 0)) for q in questions]
    explanations = [q.get("explanation", "") for q in questions]
    score = sum(
        1 for i, ans in enumerate(payload.answers)
        if i < len(correct_answers) and ans == correct_answers[i]
    )
    total = len(questions)
    percentage = round((score / total) * 100, 1) if total else 0.0
    return {
        "score": score,
        "total": total,
        "percentage": percentage,
        "correct_answers": correct_answers,
        "explanations": explanations,
    }


@router.get("/history")
async def quiz_history(current_user=Depends(get_current_user)):
    db = get_db()
    items = []
    async for doc in db.quizzes.find({"user_id": current_user["id"]}).sort("created_at", -1).limit(50):
        items.append(
            {
                "id": str(doc["_id"]),
                "topic": doc.get("topic"),
                "difficulty": doc.get("difficulty"),
                "created_at": doc.get("created_at"),
            }
        )
    return {"items": items}