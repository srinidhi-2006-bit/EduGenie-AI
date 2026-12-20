from datetime import datetime, timezone
from fastapi import APIRouter, Depends

from app.auth import get_current_user
from app.database import get_db
from app.models.schemas import InterviewRequest
from app.services.ai_service import generate_json

router = APIRouter(prefix="/interview", tags=["interview"])


@router.post("/generate")
async def generate_interview(payload: InterviewRequest, current_user=Depends(get_current_user)):
    prompt = (
        f"Generate {payload.num_questions} {payload.category} interview questions for '{payload.role}'. "
        "Return JSON: {\"questions\": [{\"question\": str, \"difficulty\": \"easy|medium|hard\", "
        "\"answer\": str, \"tip\": str}]}"
    )
    data = await generate_json(prompt)
    questions = (data.get("questions") or [])[: payload.num_questions]
    db = get_db()
    await db.interviews.insert_one(
        {
            "user_id": current_user["id"],
            "role": payload.role,
            "category": payload.category,
            "questions": questions,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    )
    return {"questions": questions}


@router.get("/history")
async def interview_history(current_user=Depends(get_current_user)):
    db = get_db()
    items = []
    async for doc in db.interviews.find({"user_id": current_user["id"]}).sort("created_at", -1).limit(50):
        items.append(
            {
                "id": str(doc["_id"]),
                "role": doc.get("role"),
                "category": doc.get("category"),
                "created_at": doc.get("created_at"),
            }
        )
    return {"items": items}