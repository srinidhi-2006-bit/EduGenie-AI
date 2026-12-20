from datetime import datetime, timezone
import httpx
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.auth import get_current_user
from app.config import settings
from app.database import get_db
from app.models.schemas import VoiceAskRequest
from app.services.ai_service import generate_text

router = APIRouter(prefix="/voice", tags=["voice"])

ALLOWED_AUDIO_TYPES = {
    "audio/webm",
    "audio/ogg",
    "audio/mp4",
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/x-wav",
    "audio/m4a",
}
MAX_AUDIO_BYTES = 25 * 1024 * 1024


@router.post("/ask")
async def voice_ask(payload: VoiceAskRequest, current_user=Depends(get_current_user)):
    reply = await generate_text(payload.transcript)
    db = get_db()
    await db.voice_logs.insert_one(
        {
            "user_id": current_user["id"],
            "transcript": payload.transcript,
            "reply": reply,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    )
    return {"reply": reply}


@router.post("/transcribe")
async def transcribe_audio(
    file: UploadFile = File(...),
    current_user=Depends(get_current_user),
):
    if not settings.GROQ_API_KEY:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY is not configured")

    content_type = (file.content_type or "").split(";")[0].strip().lower()
    if content_type and content_type not in ALLOWED_AUDIO_TYPES:
        raise HTTPException(status_code=400, detail=f"Unsupported audio format: {content_type}")

    audio_bytes = await file.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Empty audio file")
    if len(audio_bytes) > MAX_AUDIO_BYTES:
        raise HTTPException(status_code=413, detail="Audio file exceeds 25 MB limit")

    filename = file.filename or "recording.webm"
    async with httpx.AsyncClient(timeout=60) as client:
        res = await client.post(
            "https://api.groq.com/openai/v1/audio/transcriptions",
            headers={"Authorization": f"Bearer {settings.GROQ_API_KEY}"},
            files={"file": (filename, audio_bytes, content_type or "audio/webm")},
            data={"model": "whisper-large-v3-turbo"},
        )

    if res.status_code >= 400:
        detail = f"Whisper HTTP {res.status_code}"
        try:
            detail = res.json().get("error", {}).get("message") or detail
        except Exception:
            pass
        raise HTTPException(status_code=res.status_code, detail=detail)

    text = (res.json().get("text") or "").strip()
    db = get_db()
    await db.voice_logs.insert_one(
        {
            "user_id": current_user["id"],
            "transcript": text,
            "source": "whisper",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    )
    return {"transcript": text}


@router.get("/history")
async def voice_history(current_user=Depends(get_current_user)):
    db = get_db()
    items = []
    async for doc in db.voice_logs.find({"user_id": current_user["id"]}).sort("created_at", -1).limit(50):
        items.append(
            {
                "id": str(doc["_id"]),
                "transcript": doc.get("transcript"),
                "reply": doc.get("reply"),
                "created_at": doc.get("created_at"),
            }
        )
    return {"items": items}