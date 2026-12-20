from datetime import datetime, timezone
from bson import ObjectId
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.auth import get_current_user
from app.config import settings
from app.database import get_db
from app.services.ai_service import generate_json
from app.services.pdf_service import extract_text_from_upload

router = APIRouter(prefix="/pdf", tags=["pdf"])


@router.post("/upload")
async def upload_pdf(file: UploadFile = File(...), current_user=Depends(get_current_user)):
    content = await file.read()
    max_bytes = settings.MAX_FILE_SIZE_MB * 1024 * 1024
    if not content:
        raise HTTPException(status_code=400, detail="File is empty")
    if len(content) > max_bytes:
        raise HTTPException(status_code=413, detail=f"File exceeds {settings.MAX_FILE_SIZE_MB} MB limit")

    text = extract_text_from_upload(file.filename or "document.pdf", content)
    if not text:
        raise HTTPException(status_code=400, detail="Could not extract text from document")

    prompt = (
        "Analyze the following study material and return JSON with keys: "
        "summary (string), key_points (array of strings), important_questions (array of strings), "
        "topics (array of strings), difficulty (string), estimated_read_time (string).\n\n"
        f"{text[:12000]}"
    )
    analysis = await generate_json(prompt)
    db = get_db()
    doc = {
        "user_id": current_user["id"],
        "filename": file.filename,
        "created_at": datetime.now(timezone.utc).isoformat(),
        **analysis,
    }
    res = await db.pdfs.insert_one(doc)
    return {"id": str(res.inserted_id), "filename": file.filename, **analysis}


@router.get("/history")
async def pdf_history(current_user=Depends(get_current_user)):
    db = get_db()
    items = []
    async for doc in db.pdfs.find({"user_id": current_user["id"]}).sort("created_at", -1).limit(50):
        doc["id"] = str(doc.pop("_id"))
        items.append(doc)
    return {"items": items}


@router.delete("/{item_id}")
async def delete_pdf(item_id: str, current_user=Depends(get_current_user)):
    if not ObjectId.is_valid(item_id):
        raise HTTPException(status_code=400, detail="Invalid ID")
    db = get_db()
    res = await db.pdfs.delete_one({"_id": ObjectId(item_id), "user_id": current_user["id"]})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"status": "deleted"}