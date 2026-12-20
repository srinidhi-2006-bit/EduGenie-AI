from datetime import datetime, timezone
from fastapi import APIRouter, Depends

from app.auth import get_current_user
from app.database import get_db
from app.models.schemas import ChatRequest
from app.services.ai_service import generate_text

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/send")
async def send_chat(payload: ChatRequest, current_user=Depends(get_current_user)):
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    user_id = current_user["id"]

    await db.chat_messages.insert_one(
        {"user_id": user_id, "role": "user", "content": payload.message, "created_at": now}
    )

    reply = await generate_text(payload.message)
    await db.chat_messages.insert_one(
        {"user_id": user_id, "role": "assistant", "content": reply, "created_at": now}
    )
    return {"reply": reply}


@router.get("/history")
async def chat_history(current_user=Depends(get_current_user)):
    db = get_db()
    cursor = db.chat_messages.find({"user_id": current_user["id"]}).sort("created_at", 1).limit(100)
    messages = [
        {"role": m["role"], "content": m["content"], "timestamp": m.get("created_at")}
        async for m in cursor
    ]
    return {"messages": messages}


@router.delete("/history")
async def clear_chat_history(current_user=Depends(get_current_user)):
    db = get_db()
    await db.chat_messages.delete_many({"user_id": current_user["id"]})
    return {"status": "cleared"}