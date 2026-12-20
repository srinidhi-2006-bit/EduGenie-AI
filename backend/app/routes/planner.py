from datetime import datetime, timezone
from fastapi import APIRouter, Depends

from app.auth import get_current_user
from app.database import get_db
from app.models.schemas import PlannerRequest
from app.services.ai_service import generate_json

router = APIRouter(prefix="/planner", tags=["planner"])


@router.post("/generate")
async def generate_plan(payload: PlannerRequest, current_user=Depends(get_current_user)):
    prompt = (
        f"Create a 7-day study plan for '{payload.subject}' ({payload.current_level}, "
        f"{payload.hours_per_day}h/day, exam_date='{payload.exam_date or ''}'). "
        "Return JSON: {\"dailyPlan\": [{\"day\": 1, \"topic\": str, \"duration\": str, "
        "\"type\": \"learn|revise|practice|test\", \"tasks\": [str]}], "
        "\"weeklyGoals\": [str], \"tips\": [str]}"
    )
    data = await generate_json(prompt)
    db = get_db()
    await db.planners.insert_one(
        {
            "user_id": current_user["id"],
            "subject": payload.subject,
            "plan": data,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    )
    return data


@router.get("/history")
async def planner_history(current_user=Depends(get_current_user)):
    db = get_db()
    items = []
    async for doc in db.planners.find({"user_id": current_user["id"]}).sort("created_at", -1).limit(50):
        items.append({"id": str(doc["_id"]), "subject": doc.get("subject"), "created_at": doc.get("created_at")})
    return {"items": items}