from datetime import datetime, timezone
from fastapi import APIRouter, Depends

from app.auth import get_current_user
from app.database import get_db
from app.models.schemas import MindMapRequest
from app.services.ai_service import generate_json

router = APIRouter(prefix="/mindmap", tags=["mindmap"])


@router.post("/generate")
async def generate_mindmap(payload: MindMapRequest, current_user=Depends(get_current_user)):
    prompt = (
        f"Create a mind map for '{payload.topic}'. "
        "Return JSON: {\"center\": str, \"branches\": [{\"title\": str, \"color\": \"#6366f1\", \"nodes\": [str, str, str]}]}"
    )
    data = await generate_json(prompt)
    db = get_db()
    await db.mindmaps.insert_one(
        {
            "user_id": current_user["id"],
            "topic": payload.topic,
            "map": data,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    )
    return data


@router.get("/history")
async def mindmap_history(current_user=Depends(get_current_user)):
    db = get_db()
    items = []
    async for doc in db.mindmaps.find({"user_id": current_user["id"]}).sort("created_at", -1).limit(50):
        items.append({"id": str(doc["_id"]), "topic": doc.get("topic"), "created_at": doc.get("created_at")})
    return {"items": items}