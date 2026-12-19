import httpx
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from app.config import settings
from app.routes.auth import get_current_user  # adjust import if your auth dependency lives elsewhere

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
MAX_AUDIO_BYTES = 25 * 1024 * 1024  # 25 MB


@router.post("/transcribe")
async def transcribe_audio(
    file: UploadFile = File(...),
    _current_user=Depends(get_current_user),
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
        detail = "Transcription failed"
        try:
            err = res.json().get("error", {})
            detail = err.get("message") or detail
        except Exception:
            pass
        raise HTTPException(status_code=res.status_code, detail=detail)

    payload = res.json()
    return {"transcript": (payload.get("text") or "").strip()}